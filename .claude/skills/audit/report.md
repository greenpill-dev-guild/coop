# Audit report and team review

[Back to the audit skill](SKILL.md)

## Part 6: Report Generation

Use this format in chat. Write to `.plans/audits/[date]-audit.md` only when explicitly authorized.

```markdown
# Audit Report - [Date]

## Executive Summary
- **Packages analyzed**: [list]
- **Critical**: N | **High**: N | **Medium**: N | **Low**: N
- **Dead code**: N unused files, N unused exports, N unused exported types, N unused deps
- **Lint warnings**: N (breakdown)
- **Architectural violations**: N
- **Mode**: Single-agent | Team

---

## Previous Findings Status

_Tracked from: [previous audit date]_

### Critical Findings
| ID | Finding | File | Status | Notes |
|----|---------|------|--------|-------|

### High Findings
| ID | Finding | File | Status | Notes |
|----|---------|------|--------|-------|

### Medium Findings resolved since last audit
| ID | Finding | Status | Notes |
|----|---------|--------|-------|

---

## High Findings

### H1. [Title] ([STILL OPEN | NEW])
- **File**: `package/path/to/file.ts:line`
- **Issue**: [Description]
- **Recommendation**: [Action]

---

## Medium Findings

### M1. [Title]
- **File**: `package/path/to/file.ts:line`
- **Issue**: [Description]

---

## Low Findings

### L1. [Title]
- [Brief description with file:line]

---

## Architectural Anti-Patterns

| Anti-Pattern | Location | Lines | Cycles Open | Severity |
|--------------|----------|-------|-------------|----------|

---

## Trend (last N audits)

| Metric | [date1] | [date2] | [current] |
|--------|---------|---------|-----------|
| Critical | N | N | **N** |
| High | N | N | **N** |
| Medium | N | N | **N** |
| Low | N | N | **N** |
| Unused files | N | N | **N** |
| Unused exports | N | N | **N** |
| Unused types | N | N | **N** |
| Unused deps | N | N | **N** |
| Findings fixed | -- | N | **N** |
| Findings opened | -- | N | **N** |
| Resolution velocity | -- | N/N | **N/N** |

> **Resolution velocity** = findings fixed / findings opened in the period.
> Values >1.0 indicate debt is shrinking; <1.0 means debt is growing.

**Observations**: [Key trends, what improved, what regressed]

---

## Recommendations (Priority Order)

1. **[Action]** -- [context] (Severity, finding ID)
2. **[Action]** -- [context] (Severity, finding ID)

## Next Steps

> **This audit is read-only.** To apply fixes, reply with:
> - `fix critical`, address Critical findings only
> - `fix all`, address all findings by priority
> - `fix H1, M3`, address specific findings by ID
```

---

## Part 7: Team Mode

When `--team` is passed, spawn a parallel agent team instead of running sequentially.

**Requires**: The Agent tool must be available in the current session to spawn teammates.
If the Agent tool is unavailable (check tool list), fall back to single-agent mode and note
`Mode: Single-agent (Agent tool unavailable)` in the Executive Summary.

### Team Structure

```
Lead (Part 0 + Parts 5-7 -- validation, report, drift)
  shared-auditor      (shared -- Parts 1-4)
  app-auditor         (app -- Parts 1-4)
  extension-auditor   (extension -- Parts 1-4)
```

### Lead Responsibilities

1. Run **Part 0** (Previous Findings Verification) before spawning teammates
2. Spawn teammates with package-scoped instructions
3. Wait for all teammates to complete
4. Run **Part 5** (Self-Validation) on all teammate findings
5. **Synthesize** findings into single report (Part 6)
6. Return the report in chat and follow the same persistence rule as a single reviewer.

### Spawn Prompts

**shared-auditor:**
```
Audit packages/shared. Run Parts 1-4 of the audit skill scoped to shared.
Use `bunx knip --workspace @coop/shared`. Check for god objects (>500 lines),
`as any` assertions, and module patterns. Report all findings with
severity and file:line references. Do NOT edit any files.
IMPORTANT: Only read files in packages/shared. Do NOT read files in other packages --
another agent handles those. Cross-package findings should be noted as
"needs cross-package verification" rather than stated as confirmed.
```

**app-auditor:**
```
Audit packages/app. Run Parts 1-4 of the audit skill scoped to app.
Use `bunx knip --workspace @coop/app`. Check for business logic outside shared,
dead components, unused dependencies. Report all findings with severity and
file:line references. Do NOT edit any files.
IMPORTANT: Only read files in packages/app. Do NOT read files in other packages.
```

**extension-auditor:**
```
Audit packages/extension. Run Parts 1-4 of the audit skill scoped to extension.
Use `bunx knip --workspace @coop/extension`. Check for business logic outside shared,
MV3 compatibility, dead components, unused dependencies. Report all findings with
severity and file:line references. Do NOT edit any files.
IMPORTANT: Only read files in packages/extension. Do NOT read files in other packages.
```

### When to Use Team Mode

| Scenario | Mode |
|----------|------|
| Quick health check on one package | `/audit shared` (single agent) |
| Full codebase audit | `/audit --team` (parallel) |
| Pre-release audit | `/audit --team` (parallel, thorough) |
| Checking a specific concern | `/audit [package]` (single agent) |

---

## Anti-Patterns

| Don't | Why |
|-------|-----|
| Flag build output as dead code | Build artifacts, not source code |
| Report god objects in multiple report sections | Use Architectural Anti-Patterns table only; reference it from findings |
| Use grep to detect unused exports | ~80% false-positive rate due to barrel re-exports |
| Include LOW-confidence findings | Self-validation gate exists for a reason -- drop them |
| Edit files during an audit | Read-only mode; report findings, let user decide on fixes |
| State cross-package findings as confirmed | If you can't see the consumer, mark "needs cross-package verification" |
| Skip the Previous Findings check | Trend tracking is the audit's most valuable output over time |

---

## Key Principles

- **Complete all files**, never skip
- **Read-only mode**, don't edit during audit
- **Evidence-based**, every finding needs file:line
- **Prompt before issues**, ask user before creating GitHub issues
- **Check for drift**, verify skill references match actual codebase
