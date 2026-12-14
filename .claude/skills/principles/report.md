# Scorecard and team audit

[Back to the principles skill](SKILL.md)

## Part 6: Report Generation

Use this format in chat. Save `.plans/audits/[date]-principles.md` only with explicit write authorization.

```markdown
# Principles Audit Report - [Date]

## Executive Summary
- **Packages analyzed**: [list]
- **Mode**: Single-agent | Team
- **Principle groups audited**: [list]

### Scorecard

| Principle | Score | Top Issue | Effort |
|-----------|-------|-----------|--------|
| S (SRP) | GREEN/YELLOW/RED | ... | S/M/L |
| O (OCP) | ... | ... | ... |
| L (LSP) | ... | ... | ... |
| I (ISP) | ... | ... | ... |
| D (DIP) | ... | ... | ... |
| DRY | ... | ... | ... |
| KISS | ... | ... | ... |
| YAGNI | ... | ... | ... |
| SOC | ... | ... | ... |
| EDA | ... | ... | ... |
| ADR | ... | ... | ... |
| C4 | ... | ... | ... |
| ACID | ... | ... | ... |
| BASE | ... | ... | ... |
| CAP | ... | ... | ... |

---

## Previous Findings Status

_Tracked from: [previous audit date or "first audit"]_

| ID | Finding | Status | Notes |
|----|---------|--------|-------|

---

## Findings by Principle

### SOLID

#### S1. [Title], [severity: CRITICAL | HIGH | MEDIUM | LOW]
- **Principle**: SRP
- **File**: `package/path/to/file.ts:line`
- **Issue**: [Description]
- **Evidence**: [Code snippet or reference]
- **Recommendation**: [Actionable fix]

...

### Code Quality (DRY / KISS / YAGNI / SOC)

...

### Architecture (EDA / ADR / C4)

...

### Data (ACID / BASE / CAP)

...

---

## Priority Queue

Top 10 highest-impact fixes across all principles, ordered by severity and effort:

1. **[Fix title]**, [Principle], `file:line`, [Effort: S/M/L]
2. ...

---

## Trend (last N audits)

| Principle | [date1] | [current] |
|-----------|---------|-----------|
| S (SRP) | ... | ... |
| ... | ... | ... |

---

## Next Steps

> **This audit is read-only.** To apply fixes, reply with:
> - `fix critical`, address Critical findings only
> - `fix all`, address all findings by priority
> - `fix S1, D3`, address specific findings by ID
```

---

## Part 6b: Chat Output (REQUIRED)

Return the summary in chat. This is what they see, make it count.

### Format

````markdown
## Principles Audit, [Date]

### Scorecard

| Principle | Score | Top Issue |
|-----------|-------|-----------|
| S (SRP) | GREEN/YELLOW/RED | One-line summary or "-" if green |
| O (OCP) | ... | ... |
| ... (all 15 principles) | ... | ... |

### Findings

For EACH non-INFO finding, output a block like:

#### [ID]. [Title], [SEVERITY]
**[Principle]** · `file:line` · Effort: [S/M/L]
[2-3 sentence description of the issue and its impact]
**Fix**: [Concrete recommendation in 1-2 sentences]

Group findings under their principle category headers (SOLID, Code Quality, Architecture, Data).

### Positive Findings
- [Bullet list of things the codebase does well, include principle name and evidence location]

### Action Items

Numbered list of unique work items (bundle findings that share the same fix), ordered by impact:

```
1. [Fix title], fixes [IDs], Effort: [S/M/L]
   [One sentence: what to do and where]
2. ...
```

Then show the fix commands:

> Reply with:
> - `fix critical`, address Critical findings only
> - `fix all`, address all findings by priority
> - `fix S1, EDA1`, address specific findings by ID
> - `fix S1, EDA1` can also be combined for overlapping fixes
````

### Rules

- **Always show all 15 principles** in the scorecard, even if GREEN
- **Never skip findings**, every non-INFO finding from the report must appear in chat
- **Include file:line references**, the user navigates from this output
- **Bundle overlapping fixes** in Action Items (e.g. "fixes S1 + EDA1" when they're the same work)
- **Keep finding descriptions concise** but include the "why it matters", not just what's wrong

---

## Part 7: Team Mode

When `--team` is passed, spawn parallel agents:

```
Lead (Part 0 + Parts 5-6, validation, report)
  solid-auditor        (Part 1, SOLID principles across all packages)
  quality-auditor      (Part 2, DRY, KISS, YAGNI, SOC)
  arch-auditor         (Part 3, EDA, ADR, C4)
  data-auditor         (Part 4, ACID, BASE, CAP)
```

Use an authorized isolated workspace. All agents stay read-only. Lead re-verifies all findings before synthesis.

### Spawn Prompts

**solid-auditor:**
```
Audit the codebase for SOLID principles compliance. Check all packages in order:
shared, extension, app, api. For each module, evaluate SRP (files >300 LOC,
functions >50 LOC, mixed concerns), OCP (hardcoded switch/if-else chains),
LSP (mock/live behavioral parity), ISP (fat barrel exports), DIP (concrete
vs abstract dependencies). Report findings with severity and file:line.
Do NOT edit any files.
```

**quality-auditor:**
```
Audit the codebase for DRY, KISS, YAGNI, and SOC compliance. Check all packages
in order: shared, extension, app, api. Find duplicated logic across packages,
over-engineered abstractions, dead code and speculative scaffolding, and concern
leaks between layers. Report findings with severity and file:line.
Do NOT edit any files.
```

**arch-auditor:**
```
Audit the codebase for EDA, ADR, and C4 model compliance. Map event flows in the
extension (background <-> popup <-> sidepanel). Identify undocumented architecture
decisions. Evaluate C4 clarity at all four levels. Check for event handler leaks
and ad-hoc message contracts. Report findings with severity and file:line.
Do NOT edit any files.
```

**data-auditor:**
```
Audit the codebase for ACID, BASE, and CAP compliance. Check Dexie transaction
boundaries, Yjs transact usage, onchain multi-step operation resilience. Evaluate
eventual consistency handling in the UI. Map each data path to its CAP position
and flag mismatches. Report findings with severity and file:line.
Do NOT edit any files.
```
