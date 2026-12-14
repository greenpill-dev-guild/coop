# Coop coding skills

Edit the skills here. Codex reads this collection through `.agents/skills` and Claude Code reads `.claude/skills`. The product has its own runtime skills under `packages/extension/src/skills/`. Those run in the extension and are separate from this guide.

Read [AGENTS.md](../../AGENTS.md) for repository rules and [CLAUDE.md](../../CLAUDE.md) for session and handoff conventions. Choose the narrowest workflow below. In a client without slash commands, open the linked skill and use the same mode.

## Commands

| Workflow | Use when |
| --- | --- |
| [status](status/SKILL.md) | Get a read-only briefing. Use `--quick`, `--full` or `--focus` for the decision at hand. |
| [plan](plan/SKILL.md) | Scope a feature, its dependencies, package lanes or QA handoff. |
| [debug](debug/SKILL.md) | Investigate a symptom and test a root-cause hypothesis. |
| [review](review/SKILL.md) | Check a proposed change or verify a cross-package handoff. |
| [audit](audit/SKILL.md) | Find dead code, stale dependencies, repeated code and measurable maintenance risks. |
| [architecture](architecture/SKILL.md) | Map module ownership, import boundaries, dependencies and structural gaps. |
| [principles](principles/SKILL.md) | Assess specific design choices and data consistency tradeoffs. |
| [monitor](monitor/SKILL.md) | Compare tests and builds with a baseline. Watch only when asked. |
| [commit](commit/SKILL.md) | Group approved paths and verify local commits. A commit request stops there. |
| [browser-verification](browser-verification/SKILL.md) | Verify a rendered app, extension or receiver flow using the repository's browser policy. |
| [skill-authoring](skill-authoring/SKILL.md) | Maintain coding skills, the registry, aliases, bundles and evaluation prompts. |

## Domain references

| Skill | Read for |
| --- | --- |
| [design](design/SKILL.md) | Coop's visual language, material, interaction and surface-specific design choices. |
| [ui-compliance](ui-compliance/SKILL.md) | Accessible interaction, focus, forms, touch targets and responsive layouts. |
| [react](react/SKILL.md) | Components, hooks, state, [compiler](react/compiler.md), [performance](react/performance.md) and [error handling](react/error-handling.md). |
| [data-layer](data-layer/SKILL.md) | Dexie, Yjs, local-first sync, [storage lifecycle](data-layer/storage-lifecycle.md) and the [service worker](data-layer/service-worker.md). |
| [web3](web3/SKILL.md) | Passkeys, Safe, ERC-4337, wallet and onchain flows. |
| [testing](testing/SKILL.md) | TDD, [Vitest](testing/references/vitest.md) and [Playwright](testing/references/playwright.md). |
| [security](security/SKILL.md) | Trust boundaries, private data, permits, MV3 and release safeguards. |
| [performance](performance/SKILL.md) | Bundle measurements, profiling and runtime bottlenecks. |

## Modes and aliases

Review and debugging start read-only. A mode never expands the user's authorization. Use [output contracts](../standards/output-contracts.md) for severity, section order and allowed writes.

| Alias or request | Route |
| --- | --- |
| `cross-package-verify` | `/review --mode verify_only --scope cross-package` |
| `autonomous-review` | `/review --mode apply_fixes` for explicitly approved fixes |
| `tdd-bugfix` | `/debug --mode tdd_bugfix` for an authorized test-first repair |
| Emergency stabilization | `/debug --mode incident_hotfix` |
| Post-agent regression review | `/review --mode post_agent` |
| Watch tests or builds | `/monitor --tests` or `/monitor --build` |

The [skill registry](../registry/skills.json) owns triggers, dependencies and archived replacements. [Commands](../registry/commands.json) owns aliases. [Bundles](../registry/skill-bundles.json) lists collaborators for app, extension, shared, sync, onchain, cross-package and incident work.

## Planning and agent handoff

Check `.plans/features/<feature-slug>/status.json` and the lane notes. Use `bun run plans queue --agent claude` or `bun run plans queue --agent codex`. Add `--lane ui`, `--lane docs` or `--lane qa --handoff-ready` as applicable. The root guides define lane ownership and QA sequencing.

When delegation is authorized, use the local role definitions in `.claude/agents/` or `.codex/agents/`. Choose triage for classification, oracle for investigation, the implementation role for scoped changes, migration for breaking changes and the reviewer for read-only verification. Check configured hooks before relying on them.

## Audit method

For health, structure and principle checks, start with the user's scope and identify the relevant packages. Inspect current callers and earlier findings. Recheck each finding against surrounding code, record evidence with file and line, and separate observed defects from proposals. Merge overlapping findings under the workflow that owns the underlying issue. Explain impact, uncertainty and the smallest useful next step. Report in chat unless the user explicitly requests a durable record. A report alone authorizes no fixes, tracker updates or publication.
