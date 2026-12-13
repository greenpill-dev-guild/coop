---
name: browser-verification
user-invocable: true
description: Browser and visual verification for Coop app, extension, popup, sidepanel, and receiver flows. Use when UI changes need rendered proof, console inspection, screenshots, Playwright checks, or local browser debugging.
argument-hint: "[app|extension|popup|sidepanel|receiver|docs]"
version: "1.0.0"
status: active
packages: ["app", "extension", "docs"]
dependencies: ["ui-compliance", "testing"]
last_updated: "2026-05-17"
last_verified: "2026-05-17"
---

# Browser Verification Skill

Rendered UI proof for Coop. Use this before claiming that a visual, interaction, or browser-runtime fix works.

This skill does not replace tests. It catches the things static checks miss: blank screens, clipped popup content, console errors, broken focus, missing assets, and sidepanel layout regressions.

---

## Activation

| Trigger | Action |
|---------|--------|
| UI files changed | Run rendered browser verification before reporting done |
| Popup or sidepanel behavior changed | Verify extension surface at realistic dimensions |
| CSS, token, layout, or animation changed | Capture screenshot proof and inspect console |
| Receiver/PWA flow changed | Verify app route and responsive state |
| Visual QA requested | Follow the repository browser policy and report proof limits |

## Tool Selection

For local QA follow [AGENTS.md](../../../AGENTS.md#agentic-modern-web-standard). Prefer an isolated, non-default Brave profile for walkthroughs. Use a compatible Chrome or Chromium setup for repeatable Playwright and extension tests. Verify browser state and permissions before reporting coverage.

Playwright and visual suites supply separate clean-room evidence. Preserve explicit limits for popup grants, installed PWA behavior, extension permissions and OS prompts. Never claim an authenticated walkthrough from a build or a screenshot suite.

## Scope Selection

| Surface | Start Command | Primary Checks |
|---------|---------------|----------------|
| App / receiver PWA | `bun run dev:app` | Routes render, responsive layout, console clean |
| Extension build | `cd packages/extension && bun run build` | MV3 output exists, no build/runtime errors |
| Extension dev | `bun run dev:extension` | Check the built popup and sidepanel in the selected test profile |
| API-backed flows | `bun run dev:api` | Pairing, sync, receiver handoff |
| Docs | `bun run docs:dev` | Docs route renders under Node 22/mise |

Prefer the smallest surface that proves the change. Use full E2E only when the user path crosses surfaces.

---

## Verification Workflow

### 1. Identify the Rendered Surface

Map changed files to the UI surface:

- `packages/extension/src/views/Popup/**` -> popup
- `packages/extension/src/views/Sidepanel/**` -> sidepanel
- `packages/app/src/**` -> app or receiver PWA
- `packages/shared/src/styles/**` -> app and extension downstream checks
- `docs/**` -> docs site

If the changed file is shared styling or a shared UI contract, verify at least one downstream consumer.

### 2. Run the Right Local Target

Reuse an approved running target first. When setup is authorized, choose the relevant command from the repository root.

```bash
(cd packages/extension && bun run build)
bun run dev:app
bun run dev:api
```

For separate CI or clean-room coverage, select the applicable suite.

```bash
bun run test:visual
bun run test:e2e:popup
bun run test:e2e:extension
bun run test:e2e:app
```

### 3. Inspect the Browser

Inspect the affected surface in the selected browser and profile. Verify the following.

- The target route or extension surface is not blank.
- Console has no new errors.
- Primary actions are clickable with mouse and keyboard.
- Focus order is coherent.
- Text fits at narrow and standard widths.
- Loading, empty, error, and success states still render when relevant.
- Animations respect `prefers-reduced-motion` when touched.

For popup checks, verify the 400px fixed-width constraint. For sidepanel checks, verify narrow and wider panel widths when layout changed.

### 4. Capture Proof

Report proof in the final or handoff:

```markdown
### Browser Verification
- Surface: popup / sidepanel / app / docs
- Tool: Browser, profile and session type or separate CI run
- Target: <observed review URL or extension surface>
- Checks: rendered, primary action, console, responsive width
- Evidence: screenshot path or Playwright command
- Limits: anything not covered
```

Never say "looks good" without naming what rendered and what was checked.

---

## Common Failure Modes

| Symptom | Likely Cause | Next Check |
|---------|--------------|------------|
| Blank popup | Extension build/runtime error | Inspect extension console and `cd packages/extension && bun run build` |
| Sidepanel clips content | Fixed width or missing container constraints | Test 300px and 800px widths |
| Click works, keyboard fails | Non-semantic interactive element | Use `ui-compliance` checks |
| Test passes, visual broken | Assertion missed layout or asset state | Add screenshot or DOM visibility assertion |
| App works, extension fails | MV3/runtime mismatch | Check service worker constraints and extension console |

## Related Skills

- `ui-compliance` -- Accessibility, focus, responsive, and reduced-motion checks.
- `testing` -- Vitest and Playwright test strategy.
- `design` -- Coop visual language and surface-specific interaction rules.
- `debug` -- Root cause investigation when rendered proof fails.
