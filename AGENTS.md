# AGENTS.md

Repository instructions for AI coding agents. Tool-specific config lives in `.claude/` (Claude Code) and `.codex/` (Codex). This file is the shared source of truth.

For command modes and on-demand references see the [coding skill index](.claude/skills/index.md).

## Commands

```bash
bun install                  # Install dependencies
bun run dev                  # Start full repo-native local environment
bun run dev:stop             # Stop repo-tracked local targets
bun run dev:app              # Start app only
bun run dev:extension        # Start extension only (WXT dev + Chromium)
bun run dev:api              # Start API server (signaling + routes)
cd packages/app && bun run build        # Build app only
cd packages/extension && bun run build  # Build extension only
bun format && bun lint       # Format (Biome) and lint workspace
bun run test                 # Run all unit tests (vitest)
bun run test:e2e             # Run all Playwright E2E tests
bun run build                # Build everything (shared -> app -> extension)
bun run validate smoke       # Quick confidence run
bun run validate core-loop   # Main extension workflow validation
bun run validate full        # Full local pass before demos or bigger merges
bun run validate list        # List all available validation suites
bun run validate:store-readiness        # Chrome Web Store readiness gate
bun run validate:production-readiness   # Mock-first release readiness gate
bun run validate:production-live-readiness # Opt-in live rails gate
bun run check:design-md       # Lint DesignMD guidance files
bun run check:design-tokens   # Enforce Coop CSS token usage
```

**CRITICAL**: Always `bun run test`, never `bun test`. Bun's built-in runner ignores vitest config.

Docs note: the repo pins Node 22 in `.mise.toml`. If `node -v` still resolves an older version in
your shell, activate `mise` before running `bun run docs:dev` or `bun run docs:build`.

## Architecture

Coop captures scattered knowledge (browser tabs, audio, photos, files, links), refines it into clear opportunities via an in-browser AI agent, and gives groups a shared space to act on what matters. Core capture, review, and local analysis stay in the browser; the repo also includes a minimal signaling/API layer for peer discovery and optional Yjs document sync. Bun monorepo.

### Product Loop

1. **Capture**: Browser tabs (extension) + audio, photos, files, links (companion PWA)
2. **Refine**: In-browser agent with runtime skills in `packages/extension/src/skills/` (WebGPU/WASM, no cloud)
3. **Review**: Members review candidates and drafts in the popup and Chickens before anything becomes shared
4. **Share**: Publish to a coop (Safe multisig on Arbitrum, local-first sync via Yjs with y-webrtc peers and y-websocket document sync, archived to Filecoin via Storacha when requested)

### Extension Surface Map

- `Popup` -- quick capture and quick review
- `Chickens` -- candidates, drafts, and publish prep
- `Coops` -- shared coop state, archive, and proof
- `Roost` -- Green Goods member workspace
- `Nest` -- members, operator controls, and settings

### Product language

Loose Chickens are captured tabs. The Roost is the human review step in product language. The sidepanel tab named Roost serves the Green Goods member workspace. Use Coop Feed for the shared feed, Launching the Coop for creation and Rooster Call for the success sound.

### Key Principles

1. **Browser-First**: Extension is the primary product surface
2. **Local-First**: All data stays local until explicit publish/sync
3. **Passkey-First**: No wallet-extension-first UX; passkey identity
4. **Offline Capable**: Works without internet, syncs when connected
5. **Single Environment**: All packages share root `.env.local` (never create package-specific .env)

### Packages & Build Order

1. **shared** (`@coop/shared`) -- Schemas, flows, sync contracts, all domain modules
2. **app** (`@coop/app`) -- Landing page + receiver PWA shell
3. **extension** (`@coop/extension`) -- MV3 browser extension (popup, sidepanel, background worker)
4. **api** (`@coop/api`) -- Hono + Bun API server (Fly.io deployed)

Repo sidecars outside the four runtime packages:

- `docs/` -- Docusaurus workspace for the docs site
- `packages/contracts/` -- Foundry workspace for Solidity contracts and deployment artifacts

### Shared Modules

`agent` (harness/skills/inference), `app` (shared shell logic), `archive` (Storacha/Filecoin), `auth` (passkey identity), `blob` (binary relay), `coop` (flow board/review/publish), `erc8004` (agent registry), `fvm` (Filecoin VM integration), `greengoods` (garden, member, and operator coordination), `member-account` (Kernel member accounts), `onchain` (Safe/ERC-4337), `operator` (trusted-node), `permit` (execution permits), `policy` (action approval), `privacy` (Semaphore ZK), `receiver` (PWA sync), `session` (scoped permissions), `stealth` (ERC-5564), `storage` (Dexie + Yjs), `transcribe` (audio transcription).

## Key Patterns

### Always Do

- Import from shared public surfaces only: `@coop/shared` for general consumers, `@coop/shared/app` for the app shell
- Internal deps use `workspace:*` (never `workspace:^`)
- All env vars require `VITE_` prefix for frontend access
- Env vars are baked at build time -- rebuild after `.env.local` changes
- Preserve React Compiler and the extension build configuration unless explicitly asked. Review `packages/app/vite.config.ts` and `packages/extension/wxt.config.ts` before changing resolution.
- Keep package-specific dependencies in the owning workspace. Regenerate `bun.lock` only during an authorized install.
- Pin exact versions: viem, permissionless, react, dexie, yjs
- Use ranges for dev deps: vitest `^`, typescript `~`, @types/* `^`
- Surface all errors to the user -- never swallow errors
- Check existing components before creating new ones (see UI Component Reuse below)
- Read code before answering questions about it
- Prefer isolated package builds during iteration (`cd packages/extension && bun run build`, `cd packages/app && bun run build`) and only escalate to `bun run build` for cross-package verification
- Verify changes build before reporting done

### Never Do

- Create package-specific `.env` files (single root `.env.local` only)
- Use deep import paths (`@coop/shared/modules/auth/...`)
- Use `bun test` (always `bun run test`)
- Define domain logic in extension/app (put it in `@coop/shared`)
- Access Dexie directly from views (use runtime messages)
- Use `setInterval` in background worker (use `chrome.alarms`)
- Use `window` in service worker context
- Skip HMAC validation on receiver sync envelopes
- Introduce overlapping Vite resolve aliases

### Verification Tiers

Not every change needs a full build. Choose the lightest tier that covers your change:

| Tier | Command | When to use |
|------|---------|-------------|
| typecheck | `bun run validate typecheck` | Single-package, no shared export changes |
| quick | `bun run validate quick` | Typecheck + lint, formatting/type fixes |
| smoke | `bun run validate smoke` | Cross-package changes, shared module edits |
| build | `bun run build` | CSS tokens, new shared exports, pre-commit |
| core-loop | `bun run validate core-loop` | UI workflow changes needing E2E |

### Agentic Engineering Loop

- Treat review attention as scarce. Keep changes inside the smallest owned surface that can solve the task cleanly.
- `owned_paths` are primary ownership boundaries, not loose hints. If work must expand beyond them, split it or justify the spillover in handoff notes and review.
- Separate **mechanical fixes** from **human judgment callouts**. Always call out dependencies, migrations or persisted-state changes, auth/session/permit/policy changes, public contract changes, runtime or toolchain boundary changes, and ownership-blurred diffs.
- Prefer explicit behavior over hidden magic: avoid silent fallbacks, bare catch-alls, and recovery that hides intent unless it is clearly deliberate and tested.
- Large mixed diffs are a workflow smell. If a change cannot be explained cleanly, mixes unrelated concerns, or crosses multiple ownership surfaces without need, split it or route it through migration/review accordingly.

### Build Scope

- Default to the smallest build that matches the change.
- Extension-only changes: `cd packages/extension && bun run build`
- App-only changes: `cd packages/app && bun run build`
- Use root `bun run build` only when shared exports, shared styles/tokens, or other cross-package changes need downstream verification.

### UI Component Reuse

Before creating new UI elements, check `packages/extension/src/views/shared/` and `packages/extension/src/global.css`. Existing: Tooltip, NotificationBanner, ThemePicker, icon buttons (`.popup-icon-button`), cards (`.panel-card`, `.draft-card`), badges (`.badge`, `.state-pill`), skeleton loaders (`.skeleton`), design tokens (`shared/src/styles/tokens.css`).

### Design System Guardrails

Before UI or CSS changes, load root `DESIGN.md`, the relevant surface dialect (`packages/app/DESIGN.pwa.md`, `packages/app/DESIGN.browser.md`, or `docs/DESIGN.md`), and `packages/shared/src/styles/tokens.css`. Extension UI uses the `DESIGN.md` Extension Appendix plus `packages/extension/src/global.css`; do not invent a separate extension dialect until repeated Popup/Sidepanel primitives justify it.

Run `bun run check:design-md` and `bun run check:design-tokens` for UI/CSS changes before the relevant app or extension build. Use existing `--coop-*` tokens for palette, radius, z-index, spacing, typography, and shadow values; add a new token only when a repeated raw value has no existing token and the design intent is stable.

### Agentic Modern Web Standard

- Baseline target: Baseline Widely Available. Before app, extension, docs, UI, CSS, accessibility, browser proof, or web-design changes, search and retrieve current Chrome Modern Web Guidance, then apply `DESIGN.md`, the relevant surface dialect, and `packages/shared/src/styles/tokens.css`.
- Prefer semantic HTML, native controls, platform CSS, and browser primitives before custom JavaScript. Keep browser-extension and PWA surfaces clear in the DOM and accessibility tree: landmarks, headings, buttons, forms, labels, accessible names, visible focus, keyboard paths, touch targets, loading/error/empty states, and reduced-motion handling.
- Run `bun run agentic:check` for advisory DesignMD, token, and quick validation coverage. Use `bun run agentic:browser-proof` for the app, Popup, Sidepanel, and Receiver PWA rendered report lane, or a narrower existing Playwright/visual suite when only one surface changed. The report lane writes screenshots and accessibility summaries to `output/playwright/agentic-browser-proof/`, including console/page errors, reduced-motion status, overflow checks, and WebMCP discovery. Keep `bun run test:visual` / `bun run agentic:verify` as the heavier popup and sidepanel snapshot lane.
- For local human/agent browser walkthroughs, WebMCP validation, extension review, and DevTools MCP proof, prefer Brave with an isolated/non-default profile. Keep Playwright and repo proof commands Chrome/Chromium-compatible for contributors and CI unless a task explicitly requires Brave-only WebMCP validation.
- WebMCP is strategy-only in v1. Do not ship runtime WebMCP tools unless explicitly requested; future tools must follow `docs/agentic-webmcp-strategy.md`, stay visible/user-confirmable/local-first, and must not expose private local data, hidden extension state, session permissions, signing/publish actions, sync internals, destructive operations, or background-only actions.

### Onchain Integration

Safe + ERC-4337 + passkey auth. Chain set by `VITE_COOP_CHAIN` (default: `sepolia`, production: `arbitrum`). Modes: `VITE_COOP_ONCHAIN_MODE` (mock|live), `VITE_COOP_ARCHIVE_MODE` (mock|live).

### Local Persistence

Dexie for structured data, Yjs for CRDT sync, y-webrtc for direct peer transport, y-websocket for server-assisted document sync.

## Environment

Single `.env.local` at root. Essential vars:
- `VITE_COOP_CHAIN`: `sepolia` or `arbitrum`
- `VITE_COOP_ONCHAIN_MODE`: `mock` (default) or `live`
- `VITE_COOP_ARCHIVE_MODE`: `mock` (default) or `live`
- `VITE_COOP_SESSION_MODE`: `mock`, `live`, or `off` (default)
- `VITE_COOP_SIGNALING_URLS`: Comma-separated (default: `wss://api.coop.town`)
- `VITE_COOP_RECEIVER_APP_URL`: Receiver PWA URL (default: `http://127.0.0.1:3001`)

Full reference: `docs/builder/environment.md`. The development coordinator supplies the extension’s receiver URL and both local and production signaling endpoints. Check the running target before browser QA.

## Scope and handoff

A question, plan, investigation or audit stays read-only. Report findings in chat. Wait for explicit authority to change files, post comments, publish, create tracker records or deploy. Preserve existing work and confirm the scope of destructive changes. Delegate only when authorized and give each agent an explicit scope and write boundary.

### Post-Agent Regression Review

Before committing parallel agent output, compare each changed path with its owner, review overlaps and check for regressions. Run `bun run validate quick` at minimum, or `bun run validate smoke` across packages. Run `bun run test`, compare counts with the baseline and summarize changes and remaining failures. Follow the [review workflow](.claude/skills/review/SKILL.md) in `post_agent` mode.

### Session continuity

Before compaction or a long handoff, record the task, progress, paths changed, verification tier, test results, next action and blockers. Keep the handoff in chat during read-only work. Use `session-state.md` only when session files are authorized. Check existing notes before writing and clean up only temporary artifacts you created.

## Git Workflow

**Branches**: `type/description` (e.g., `feature/receiver-pwa`, `fix/sync-race`), cut from `origin/develop`. `develop` is the integration branch and `main` is production.

### Planning OS

`.plans/` is the single live planning space for active feature work.

- New feature execution work goes in `.plans/features/<feature-slug>/`
- Ratified, long-lived docs stay in `docs/reference/`
- Do not create new active plan files in repo root

Canonical feature-pack layout:

```text
.plans/features/<feature-slug>/
  spec.md
  context.md
  lanes/
    ui.claude.todo.md
    state.codex.todo.md
    api.codex.todo.md
    contracts.codex.todo.md
  qa/
    qa-codex.todo.md
    qa-claude.todo.md
  eval/
    implementation-notes.md
    qa-report.md
```

Use `status.json` for lane ownership, state, dependencies and branch triggers. Start from `.plans/templates/status.json`.

Lane ownership:

- Claude: `ui` and `qa` pass 2
- Codex: `state`, `api`, `contracts`, and `qa` pass 1
- Both: `docs` via dedicated docs-drift lanes

QA handoff branches:

- `handoff/qa-codex/<feature-slug>` triggers the first QA pass
- `handoff/qa-claude/<feature-slug>` triggers the second QA pass

Automation entrypoints:

- `bun run plans validate`
- `bun run plans scaffold <feature-slug> --title "<Feature Title>"`
- `bun run plans queue --agent claude --lane ui`
- `bun run plans queue --agent codex`
- `bun run plans queue --agent claude --lane docs`
- `bun run plans queue --agent codex --lane docs`
- `bun run plans queue --agent claude --lane qa --handoff-ready`
- `bun run plans queue --agent codex --lane qa --handoff-ready`

**Commits**: Conventional Commits with scope: `type(scope): description`
- Types: feat, fix, refactor, chore, docs, test, perf, ci
- Scopes: shared, extension, app, claude

**Validation before committing**: `bun format && bun lint && bun run test && bun run build`

## Rules and their enforcers

| Rule | Enforcer | Evidence |
| --- | --- | --- |
| Use Vitest for workspace tests. | Shared local command guard and the Unit Coverage job | `.agents/policy.json` and `.github/workflows/ci.yml` |
| Use shared public entry points and keep domain behavior out of views. | Import checker for disallowed subpaths, plus architecture review for misplaced behavior | `bun run check:agentic-flow` is advisory by default |
| Reject expired pairings, altered captures and invalid relay acknowledgements. | Receiver module tests | `packages/shared/src/modules/receiver/__tests__/` covers pairing, capture and relay |
| Keep product runtime skills separate from coding guidance. | Coding skill registry test and a local notice on product skill edits | `scripts/__tests__/coding-skills.test.ts` and `.agents/policy.json` |
| Keep credentials in the root environment and local analysis private until an authorized share. | Shared secret guards cover supported file operations. Reviewers verify storage, sync and publication boundaries. | `.claude/rules/sync-and-storage.md` and the affected runtime handler |
| Keep live operations separate from mock evidence. | Local command guards flag live validation and registry broadcasts. Reviewers check the selected modes and target. | `scripts/validate.ts` and `scripts/deploy-registry.ts` |

### Pull request proof

For `develop`, record the highest matching tier in [the local merge policy](.agents/merge-policy.json). Treat privacy, authentication and signing changes as critical regardless of path. Check the four listed jobs at the current head, plus Supply Chain Guardrails when selected by path. Report extension and app evidence separately. A successful CI run after a push to `main` can publish a builder prerelease. API changes can trigger the Fly.io workflow.

A pull request into `develop` merges without further authorization once its tier's proof holds on the current head, the listed jobs are green and every review thread is answered. A critical change also needs a fresh agent's adversarial review first, addressed before the merge. Three things wait for afo: a merge into `main` or a release branch, a pull request that changes `.agents/merge-policy.json` or `.agents/policy.json`, and a pull request an unattended run opened. He releases by promoting `develop` into `main`. Merge by hand with `gh pr merge <number> --merge --match-head-commit <reviewed-sha>`. Keep auto-merge and branch deletion off. After changing a pull request's base branch, push or reopen it, because CI does not start on that change alone. [CODEOWNERS](.github/CODEOWNERS) routes review. The tier and proof expectations are local policy, separate from GitHub’s active rules. [Repository guard rules](.agents/policy.json) require the shared local hooks. A notice does not block an edit.

## Domain Knowledge

Read the [coding skill index](.claude/skills/index.md) for the right workflow. Edit the canonical files in `.claude/skills/`. Codex uses the same files through `.agents/skills`. Product runtime skills remain in `packages/extension/src/skills/`.

| Domain | Skill File |
|--------|-----------|
| Code review (6-pass protocol) | `.claude/skills/review/SKILL.md` |
| Testing (TDD, Vitest, Playwright) | `.claude/skills/testing/SKILL.md` |
| React (components, state, hooks) | `.claude/skills/react/SKILL.md` |
| Web3 (Safe, ERC-4337, passkeys) | `.claude/skills/web3/SKILL.md` |
| Security (XSS, keys, MV3 APIs) | `.claude/skills/security/SKILL.md` |
| Data layer (Dexie, Yjs, CRDTs) | `.claude/skills/data-layer/SKILL.md` |
| Error handling patterns | `.claude/skills/react/error-handling.md` |
| UI/Accessibility (WCAG 2.1 AA) | `.claude/skills/ui-compliance/SKILL.md` |
| Architecture (Clean, Hexagonal, DDD) | `.claude/skills/architecture/SKILL.md` |
| Performance (bundle, profiling) | `.claude/skills/performance/SKILL.md` |
| Planning workflows | `.claude/skills/plan/SKILL.md` |
| Debugging (root cause analysis) | `.claude/skills/debug/SKILL.md` |
| Codebase audit (dead code, health) | `.claude/skills/audit/SKILL.md` |
| Commit organization | `.claude/skills/commit/SKILL.md` |

## Package Context

Detailed architecture documentation per package:

| Package | Context File |
|---------|-------------|
| Extension (MV3, surfaces, handlers) | `.claude/context/extension.md` |
| Shared (modules, boundaries) | `.claude/context/shared.md` |
| App (landing, receiver PWA) | `.claude/context/app.md` |
| Product (flows, journeys) | `.claude/context/product.md` |

## Package Rules

Constraints and conventions per domain:

| Domain | Rules File |
|--------|-----------|
| Tests | `.claude/rules/tests.md` |
| Extension (MV3) | `.claude/rules/extension.md` |
| Shared modules | `.claude/rules/shared.md` |
| Onchain | `.claude/rules/onchain.md` |
| Styles/tokens | `.claude/rules/styles.md` |
| Sync & storage | `.claude/rules/sync-and-storage.md` |
| Schemas | `.claude/rules/schemas.md` |

## Infrastructure

| URL | Purpose |
|-----|---------|
| `wss://api.coop.town` | Fly.io production signaling |
| `wss://api.coop.town/yws` | Fly.io Yjs document sync |
| `https://coop.town` | Vercel PWA (landing + receiver) |
| `https://docs.coop.town` | Vercel docs |
