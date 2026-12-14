# Principles and verification criteria

[Back to the principles skill](SKILL.md)

## Audit Packages (Priority Order)

1. `packages/shared/src/`, domain modules (highest surface area)
2. `packages/extension/src/`, MV3 browser extension
3. `packages/app/src/`, PWA shell
4. `packages/api/src/`, Hono API server

---

## Part 0: Previous Findings Verification

Check `.plans/audits/*-principles.md` for prior reports. Re-verify all Critical and High findings. Apply the same escalation rules as `/audit` (3+ cycles = escalate one level, 5+ cycles = flag as chronic in Executive Summary).

---

## Part 1: SOLID Principles

### S, Single Responsibility Principle

For each module in `packages/shared/src/modules/`:
- Does each module/class/function have exactly one reason to change?
- Identify god-modules that mix domain logic with I/O, UI concerns, or transport, focus on *mixed concerns*, not raw line count (LOC thresholds are covered by `/audit` Part 4)
- Check if React components in extension/app mix data fetching, business logic, and presentation
- A 200-line file mixing I/O + domain logic is a worse SRP violation than a 400-line file with one clear responsibility

### O, Open/Closed Principle

- Are modules extensible without modification?
- Look for switch/if-else chains on type discriminators that would need editing to add a new variant
- Check if the agent skill pipeline, flow board, and sync layer use plugin/strategy patterns or hardcoded branches
- Flag enum-driven dispatch that requires source modification to add new cases

### L, Liskov Substitution Principle

- Where interfaces or abstract types are used, can every implementation be substituted without breaking callers?
- Check mock vs. live mode implementations (onchain, archive, session) for behavioral parity
- Verify that `VITE_COOP_ONCHAIN_MODE=mock` and `VITE_COOP_ONCHAIN_MODE=live` are truly interchangeable at runtime

### I, Interface Segregation Principle

- Are consumers forced to depend on interfaces larger than what they use?
- Check `@coop/shared` barrel exports, do downstream packages import large surfaces when they only need a few symbols?
- Look for "fat" type definitions that force consumers to implement or handle fields they never use

### D, Dependency Inversion Principle

- Do high-level modules depend on abstractions or on concrete implementations?
- Check if extension/app directly instantiate shared internals or go through factory/provider patterns
- Verify that onchain, archive, and sync layers depend on abstractions, not concrete providers

---

## Part 2: Code Quality Principles

### DRY, Don't Repeat Yourself

- Search for duplicated logic across packages (especially shared <-> extension, shared <-> app)
- Check for repeated patterns in: error handling, state machine transitions, Yjs document access, Safe/onchain call construction, Dexie queries
- Flag copy-pasted utility functions that should be consolidated
- Note: some duplication across package boundaries is acceptable if it avoids tight coupling, call these out but classify as INFO, not violation

### KISS, Keep It Simple, Stupid

- Identify over-engineered abstractions: wrapper classes that add no value, deeply nested generics, unnecessary indirection layers
- Flag premature optimization (memoization without profiling evidence, complex caching where simple fetch-on-demand works)
- Check for overly complex type gymnastics in TypeScript that could be simplified
- Look for functions with cyclomatic complexity > 10

### YAGNI, You Ain't Gonna Need It

> **Dead code detection** (unused exports, files, deps) is handled by `/audit` Part 3 via `knip`. Do not duplicate that work here. Focus on *design-level* speculation.

- Find speculative abstractions: interfaces with exactly one implementation that don't serve a mock/test boundary
- Check for config options or parameters that are never varied in practice
- Flag any "future-proofing" scaffolding that has no current consumer
- Identify over-parameterized functions where most callers pass the same values

### SOC, Separation of Concerns

> **Layer violations** (business logic in app/extension instead of shared, package .env files) are detected by `/audit` Part 4. Do not re-run those greps here. Focus on *concern leakage patterns* and cross-cutting concern design.

- **Vertical**: Does each shared module own its domain without leaking into adjacent modules? Check for circular dependencies between modules
- **Horizontal**: Are concerns cleanly separated within components? Look for hooks that mix data fetching, transformation, and side effects in a single function
- **Cross-cutting**: How are logging, error handling, and auth threaded through? Are they scattered or channeled through a consistent pattern?

---

## Part 3: Architectural Principles

### EDA, Event-Driven Architecture

- Map the current event/message flow: background worker <-> popup <-> sidepanel <-> content scripts
- Check for tight coupling via direct function calls where events would be more appropriate
- Evaluate Yjs awareness and CRDT update propagation, are observers properly cleaned up? Are there race conditions in event ordering?
- Review the WebSocket/WebRTC signaling layer: is the event contract well-defined or ad-hoc?
- Check for event handler leaks (addEventListener without removeEventListener, Yjs observers without cleanup)

### ADR, Architecture Decision Records

- Check if significant architectural decisions are documented (in `docs/`, `.plans/`, or inline)
- Identify undocumented decisions that should have ADRs:
  - Choice of Yjs over other CRDTs
  - Safe multisig as coop primitive
  - Passkey-first auth over wallet-extension-first
  - The agent skill pipeline design
  - Mock/live mode split
  - Browser extension as primary surface (vs. standalone app)
  - Local-first with explicit publish (vs. auto-sync)
- For each gap, note what the decision was (as inferred from code) and why an ADR would help

### C4 Model, Architectural Clarity

- **Context (L1)**: Is the system boundary clear? Can a new developer understand what Coop interacts with externally (blockchain, Filecoin, signaling server, TURN, browser APIs)?
- **Containers (L2)**: Are the four packages (shared, extension, app, api) well-defined containers with clear responsibilities, or do boundaries blur?
- **Components (L3)**: Within each container, are the major components identifiable and their interactions documented?
- **Code (L4)**: At the code level, are module boundaries enforced (barrel exports, no deep imports)?

---

## Part 4: Data Principles

### ACID (where applicable)

- **Atomicity**: Are multi-step Dexie/IndexedDB writes wrapped in transactions? Can a crash mid-write leave the local DB in an inconsistent state?
- **Consistency**: Are Yjs compound CRDT operations atomic (transact blocks)? Are there partial updates that could violate invariants?
- **Isolation**: Can concurrent tab/worker operations interfere with each other's data?
- **Durability**: Is persisted data resilient to crash recovery? Check Dexie transaction boundaries and Yjs persistence provider configuration.

### BASE, Basically Available, Soft state, Eventually consistent

- Review the Yjs sync model: how does the system handle conflicting edits across peers?
- Check if the UI correctly reflects soft state (optimistic updates with rollback on conflict)
- Identify any places where the code assumes strong consistency but the underlying system provides eventual consistency
- Verify that the offline-first model gracefully handles stale reads and delayed writes

### CAP Theorem Positioning

Document where the system sits on the CAP spectrum for each data path:

| Data Path | Expected Position | Verify |
|-----------|------------------|--------|
| Local Dexie store | CP (consistent + partition-tolerant, single node) | No distributed conflict possible |
| Yjs peer sync | AP (available + partition-tolerant, eventually consistent) | Check merge semantics |
| Onchain state (Safe) | CP (consistent on-chain, unavailable during partitions) | Check how UI handles chain unavailability |
| API/signaling layer | ? | Determine actual tradeoff |

Flag any mismatch where code assumes a CAP property that the underlying system doesn't guarantee.

---

## Part 5: Self-Validation (REQUIRED before report)

Before generating the final report, re-verify EVERY finding:

1. **Re-read** the flagged file at the cited line number
2. **Confirm** the code matches what you described in the finding
3. **Check context**, read 10 lines above/below for guards, comments, or patterns that invalidate the finding
4. **Assign confidence**: `HIGH` (verified in code) / `MEDIUM` (likely but context unclear)
5. **Drop findings below HIGH confidence**, only include verified findings
