---
name: status
user-invocable: true
description: Give a read-only Coop briefing on feature work, health, user journeys, Git activity, extension skills and next priorities. Use at day start or when asked for status.
argument-hint: "[--quick|--full] [--focus pipeline|health|journeys|git|agent]"
version: "1.1.0"
status: active
packages: ["all"]
dependencies: []
last_updated: "2026-12-13"
last_verified: "2026-12-13"
---

# Status

Return the briefing in chat. Use current evidence only. A missing command result stays unknown. Leave the tree, session notes and external records unchanged.

| Request | Gather |
| --- | --- |
| `/status` | Architecture, pipeline, health, journeys, Git activity, extension skills and daily focus |
| `--quick` | Pipeline, typecheck, blockers and focus. Skip the full suite. |
| `--focus pipeline\|health\|journeys\|git\|agent` | Only the selected section. The agent section covers the extension runtime. |
| `--full` | Add dependency freshness, shared exports, journey wiring and changes since the previous briefing. Delegate only when authorized and wait for all results. |

Read the requested sections of [signals](signals.md) for paths, commands and evidence requirements. Product skills under `packages/extension/src/skills/` belong to the extension. Coding skills are indexed [here](../index.md).

Lead with blockers and the decision they affect. Include the previous session only when available. Follow [briefing format](briefing.md) for the full report, freshness labels and delta rules. End with the highest-value next action and its evidence.

Use [monitor](../monitor/SKILL.md) for repeated checks, [debug](../debug/SKILL.md) for a failure, and [audit](../audit/SKILL.md) for a full code health review.
