---
name: audit
description: Audit Coop code health, dead code, unused exports and dependency hygiene across a package or repository. Use for measured maintenance issues and prior finding checks.
argument-hint: "[package-name]"
context: fork
version: "1.0.0"
status: active
packages: ["all"]
dependencies: ["review"]
last_updated: "2026-12-13"
last_verified: "2026-12-13"
---

# Code health audit

Apply the shared [audit method](../index.md#audit-method). Keep the audit read-only. Clarify ambiguous scope before scanning. Use `/audit [package]` for one package or `/audit` for the repository. Maintain a checklist for larger reviews.

1. Read [checks and verification](checks.md) for prior Critical and High findings, recurrence, dependency checks, dead code, duplication and layer violations. Recheck stale observations against the current tree.
2. Trace apparent unused code through public exports, lazy imports, runtime messages and build entry points before recommending removal. Name affected packages and distinguish confirmed defects from unverified suspicions.
3. Use the [report and team protocol](report.md) for a full report or an explicitly requested `--team` audit. Keep each teammate read-only. Revalidate their findings before reporting. Work directly if delegation is unavailable.
4. Return severity, evidence, recurrence, impact and the smallest fix for each confirmed finding. Save a report or apply fixes only when authorized for that specific action.

Use [architecture](../architecture/SKILL.md) for structural design, [principles](../principles/SKILL.md) for conceptual tradeoffs and [review](../review/SKILL.md) for changes under review.
