---
name: principles
description: Audit Coop design decisions against SOLID, cohesion, event boundaries, architecture records and data consistency. Use for an explicit principles audit or follow-up on finding IDs.
argument-hint: "[package-name | --team]"
context: fork
version: "1.0.0"
status: active
packages: ["all"]
dependencies: ["audit", "architecture"]
last_updated: "2026-12-13"
last_verified: "2026-12-13"
---

# Principles audit

Apply the [audit method](../index.md#audit-method) and keep the audit read-only. For `/principles [package]`, inspect the requested package. Choose `solid`, `arch` or `data` for a focused pass. A full audit also covers code quality.

1. Use [criteria](criteria.md) for the requested checks and for rechecking earlier Critical and High findings. Ground each concern in observed behavior, such as an MV3 restart, offline write or peer reconciliation. Distinguish competing tradeoffs from violations.
2. Use the [report](report.md) for the full scorecard, finding IDs, evidence and priority. Include a chat summary. The optional `--team` route is read-only and requires permission for any workspace changes.
3. Only when the user requests repairs, follow [accepted findings](fixes.md). Preserve `fix latest`, `fix [date]`, `fix critical`, `fix all` and explicit ID lists. A repair request alone grants no commit or publication rights.

Use [audit](../audit/SKILL.md) for counts, dead code or tool failures and [architecture](../architecture/SKILL.md) for structural mapping. Cite shared evidence once.
