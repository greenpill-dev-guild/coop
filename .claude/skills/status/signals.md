# Evidence for each briefing section

[Back to the status skill](SKILL.md)

## Section 1: Architecture Snapshot

Quick structural overview, not a deep analysis (that's `/architecture`).

### Gather

1. Read `packages/*/package.json`, extract name, version, key dependency versions
2. Count shared modules: `ls packages/shared/src/modules/`
3. Count extension views: `ls packages/extension/src/views/`
4. Count skills: `ls packages/extension/src/skills/`
5. Check `@coop/shared` barrel: count exports in `packages/shared/src/index.ts`

### Output

```
## Architecture Snapshot

| Package | Version | Key Deps |
|---------|---------|----------|
| @coop/shared | x.x.x | viem, yjs, dexie, zod |
| @coop/app | x.x.x | react, vite |
| @coop/extension | x.x.x | wxt, react, webllm |
| @coop/api | x.x.x | hono, bun |

Shared modules: N  |  Extension views: N  |  Agent skills: N
Shared barrel exports: ~N
```

---

## Section 2: Feature Pipeline

The heart of the briefing. Read all feature packs and present where everything stands.

### Gather

1. Read every `.plans/features/*/status.json` that exists
2. For features without `status.json`, read the `spec.md` header to infer stage
3. Check for any `.plans/*.todo.md` flat files (legacy)
4. Read `.plans/features/*/lanes/*.todo.md` frontmatter for lane-level status

### Classification

Group features by lifecycle stage:

| Stage | Criteria |
|-------|----------|
| **Shipped** | All lanes `done`, merged to develop |
| **In Progress** | At least one lane `in_progress` or `done` with others remaining |
| **Ready** | All lanes `todo` or `ready`, no blockers |
| **Planned** | Has spec but lanes not started |
| **Blocked** | Has explicit blockers or unresolved dependencies |
| **Dormant** | No `status.json`, `updated_at` > 14 days old |

### Output

```
## Feature Pipeline

### In Progress
- **autoresearch**, Self-optimizing agent skills
  Lanes: eval ✓ | state ✓ | runtime ✓ | ui ✓ | qa1 ✓ | qa2 ✓
  Updated: today

### Planned
- **agent-knowledge-sandbox**, Curated sources + graph memory
  Lanes: eval → | state → | runtime → | ui →
  Updated: yesterday

### Dormant
- **media-compression-sharing**, 12d ago ⚠ stale
- **receiver-design-polish**, 12d ago ⚠ stale

Total: N features (N shipped, N in progress, N planned, N dormant)
```

Use lane indicators: `✓` done, `◐` in progress, `→` ready/todo, `✗` blocked, `-` n/a

---

## Section 3: Production Health

Quick signals, not a full monitor run (that's `/monitor`).

### Gather

1. Run `bun run validate typecheck`, pass/fail
2. Run `bun run lint`, pass/fail + warning count
3. Run `bun run test`, test count, pass/fail summary
4. Look for a successful build receipt on the current revision. Output folders or a commit message alone cannot prove success.
5. Use an already available, non-secret readiness summary to identify mock or live mode. Report unknown when absent. Do not open environment files.

### Output

```
## Production Health

| Check | Status | Detail |
|-------|--------|--------|
| Types | PASS | 0 errors |
| Lint | PASS | 2 warnings |
| Tests | PASS | 47/47 |
| Build | STALE | Last build: 2 days ago |

Environment: sepolia / mock onchain / mock archive
```

Statuses: `PASS`, `WARN` (non-blocking issues), `FAIL` (blocking), `STALE` (not recently verified), `UNKNOWN`

---

## Section 4: User Journey Map

Which product flows are wired and operational vs stubbed or incomplete.

### Gather

For each journey, read the **sentinel file(s)** listed below. A journey is `● Operational` if the sentinel contains real logic (function bodies, API calls, crypto, protocol handling). It is `◐ Partial` only if the sentinel exists but contains TODOs, empty stubs, or placeholder returns. It is `○ Mock` only if the implementation is a mock/fake that returns hardcoded data. It is `✗ Broken` if the file is missing or has import/compile errors. **Do not infer status from config mode toggles**, a real implementation behind a mock-mode flag is still `● Operational`.

| # | Journey | Sentinel file(s) | Look for |
|---|---------|-------------------|----------|
| 1 | Capture (tabs) | `extension/src/background/handlers/capture.ts` | `extractPageSnapshot`, `savePageExtract` |
| 2 | Capture (media) | `app/src/views/Receiver/CaptureView.tsx` | `getUserMedia`, `MediaRecorder`, `onPickFile` |
| 3 | Refine (agent) | `extension/src/runtime/agent/index.ts`, `extension/src/runtime/skills/runner.ts` | `handleRunAgentCycle`, skill registry, WebLLM bridge |
| 4 | Review | `extension/src/views/Sidepanel/tabs/ChickensTab.tsx` | Draft cards, approve/reject, `useDraftEditor` |
| 5 | Share (local sync) | `shared/src/modules/storage/index.ts`, grep for `y-webrtc` or `connectReceiverSyncProviders` | Yjs doc creation, provider wiring, peer transport |
| 6 | Share (archive) | `shared/src/modules/archive/index.ts` | `uploadArchiveBundle`, `createStorachaArchiveClient`, UCAN delegation |
| 7 | Auth (passkey) | `shared/src/modules/auth/index.ts` | `createWebAuthnCredential`, `restorePasskeyAccount` |
| 8 | Auth (Safe) | `shared/src/modules/onchain/index.ts` | `createSmartAccountClient`, Safe v1.4.1, ERC-7579 |
| 9 | Sync (signaling) | `api/src/ws/` or `api/src/index.ts` | WebSocket upgrade, room management, awareness protocol |

All sentinel paths are relative to `packages/`. In standard mode, read the first 50 lines of each sentinel. In `--full` mode, the Explore subagent does deeper analysis.

### Output

```
## User Journeys

| Journey | Status | Notes |
|---------|--------|-------|
| Capture (tabs) | [indicator] | [evidence from sentinel read] |
| Capture (media) | [indicator] | [evidence from sentinel read] |
| ... | ... | ... |
```

Indicators: `●` operational, `◐` partial/WIP, `○` mock/stubbed, `✗` broken/missing

**Never copy example statuses from this skill definition.** Every status must come from reading the actual sentinel files.

---

## Section 5: Git Activity Pulse

Recent activity context to understand momentum and open work.

### Gather

1. `git log --oneline -20`, recent commits
2. `git branch -a --sort=-committerdate | head -15`, active branches
3. `git status`, uncommitted work
4. `git stash list`, stashed work
5. `git log --since='7 days ago' --format='%an' | sort | uniq -c | sort -rn`, contributor activity

### Output

```
## Git Pulse

Last 7 days: N commits across N branches
Active branches: feature/xxx, fix/yyy, ...
Uncommitted changes: N files modified, N untracked

Recent commits:
  bdb2c88 docs(agent): define avenger stack and Coop OS architecture
  d5b5155 chore(claude): add orchestration plan
  ...
```

---

## Section 6: Agent & Skill Ecosystem

The agent pipeline is the product. This section surfaces whether the AI layer is healthy.

### Gather

1. **Skill inventory**: `ls packages/extension/src/skills/`, count skill directories, note any with missing `SKILL.md` or `skill.json` or empty `eval/` dirs
2. **Eval fixture health**: `find packages/extension/src/skills/*/eval -name '*.json' | wc -l`, how many eval fixtures exist
3. **Agent runtime**: Read `packages/extension/src/runtime/agent/index.ts` header, check for exported entry points, note any TODO/FIXME markers
4. **Autoresearch state**: Read `.plans/features/autoresearch/status.json`, are experiments running, what's the latest variant status
5. **Skill schema contracts**: Check `packages/shared/src/contracts/schema-agent.ts` for skill-related schemas, count how many are defined
6. **Inference cascade**: Check `packages/extension/src/runtime/agent/experiment-loop.ts`, is the loop wired and exported
7. **WebLLM readiness**: Grep for WebLLM imports/model references to confirm model availability

### Output

```
## Agent & Skill Ecosystem

| Metric | Value |
|--------|-------|
| Skills registered | N |
| Skills with eval fixtures | N / N |
| Agent schemas defined | N |
| Experiment loop | wired / not wired |
| Autoresearch | active / dormant / not started |

### Skill Detail
| Skill | Has skill files | Has eval | Eval fixtures |
|-------|:------------:|:--------:|:-------------:|
| capital-formation-brief | ● | ● | 2 |
| memory-insight-synthesizer | ● | ● | 2 |
| review-dig | ● | ○ | 0 |
| ... | ... | ... | ... |

### Agent Pipeline
- Inference cascade: [wired/partial/missing]
- Variant generation: [active/dormant]
- Last experiment: [date or "none"]
```

Indicators: `●` present, `○` missing

---

## Section 7: Daily Focus

Synthesize sections 1-6 into actionable recommendations for the work session.

### Logic

1. **Blocked features** → Unblock first (highest leverage)
2. **In-progress features with ready lanes** → Continue momentum
3. **Failing health checks** → Fix before new work
4. **Skills missing eval fixtures** → Strengthen the agent pipeline
5. **Stale builds** → Rebuild to establish baseline
6. **Dormant features** → Decide: continue, defer, or archive
7. **Ready features** → Pick one to start if nothing else is pressing

### Output

```
## Daily Focus

### Priority
1. **[Action]**, [reason, context]
2. **[Action]**, [reason, context]
3. **[Action]**, [reason, context]

### Consider
- [Lower-priority suggestion]
- [Lower-priority suggestion]

### Parking Lot
- [Dormant items that need a decision but aren't urgent]
```

Keep to 3 priority items max. Be specific about what to do, not vague.
