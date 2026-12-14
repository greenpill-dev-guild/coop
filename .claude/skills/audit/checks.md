# Health checks and finding verification

[Back to the audit skill](SKILL.md)

## Part 0: Previous Findings Verification

**REQUIRED before any new analysis.** Check whether previously reported Critical and High issues are still open.

### Steps

1. **Find the most recent audit report**:
```bash
ls -t .plans/audits/*-audit.md | head -1
```

2. **Read** the report and extract all Critical and High findings with their file:line references.

3. **Re-verify** each finding, read the cited file and confirm whether the issue is still present, fixed, or changed.

4. **Count consecutive open cycles** for each finding. Track how many consecutive audits each finding has been STILL OPEN (check the Trend table and Previous Findings tables from prior reports).

5. **Apply escalation** per the Severity Escalation table below. This is NOT optional, if a finding has been open 3+ cycles and is not ACCEPTED/DEFERRED, it MUST be escalated. If open 5+ cycles, it MUST appear in the Executive Summary as chronic.

6. **Carry forward** the Previous Findings Status table with updated statuses: `STILL OPEN`, `FIXED`, `PARTIALLY FIXED`, `Downgraded to [severity]`, `ACCEPTED`, or `DEFERRED`.
   - `ACCEPTED`: User explicitly decided the finding is acceptable as-is (stops escalation)
   - `DEFERRED`: Fix requires major effort; user chose to defer (stops escalation, include rationale)

---

## Part 1: Automated Analysis

Run these checks and capture output for use in later parts:

```bash
bun run validate typecheck
bun run lint

# TODO/FIXME markers
grep -rn "TODO\|FIXME\|HACK" --include="*.ts" --include="*.tsx" packages/
```

Check the exit status of each command and record any missing proof. Flag any failures as findings in Part 2.

---

## Part 2: File-by-File Review

For each file check:
1. **Deprecations**, outdated patterns, old APIs
2. **Unfinished work**, TODO comments
3. **Architectural violations** (see CLAUDE.md):
   - Business logic in app/extension (must be in shared)
   - Package-level .env files
4. **Type problems**, `any`, `unknown`, type assertions
5. **Code smells**, long functions, deep nesting

### Severity Levels

- **CRITICAL**: Security issues, data loss risk
- **HIGH**: Bugs, broken functionality
- **MEDIUM**: Tech debt, maintainability
- **LOW**: Style, minor improvements

### Severity Escalation (REQUIRED)

Findings that remain open across multiple audit cycles auto-escalate:

| Consecutive Audits Open | Action |
|--------------------------|--------|
| 1-2 | Report at assigned severity |
| 3+ | **Escalate one level** (LOW->MEDIUM, MEDIUM->HIGH). Note `(escalated from X, open N cycles)` |
| 5+ | **Flag in Executive Summary** as chronic. Recommend dedicated refactoring task or acceptance decision |

Escalation does NOT apply to:
- Findings explicitly **accepted** by the user (mark as `ACCEPTED` in Previous Findings Status)
- Structural findings where the fix requires a major refactoring effort (mark as `DEFERRED` with rationale)
- Findings that are blocked by an upstream dependency or third-party limitation

To stop escalation, the user must explicitly mark a finding as `ACCEPTED` or `DEFERRED` in the Previous Findings table. Absent that, escalation applies automatically.

---

## Part 3: Dead Code Detection

### Automated Tooling (REQUIRED -- always run before manual review)

> **IMPORTANT**: Always use `knip` for dead code detection.
> It understands TypeScript's module resolution and monorepo workspace relationships.
> **NEVER rely on grep-based scanning** for unused export detection, it has ~80% false-positive
> rate in monorepos due to barrel exports, re-exports, and aliased imports.

```bash
# knip, monorepo-aware unused files, exports, deps, types
bunx knip                          # Full analysis (files, exports, deps, types)
bunx knip --reporter compact       # Condensed output
bunx knip --include files          # Only unused files
bunx knip --include exports        # Only unused exports
bunx knip --include dependencies   # Only unused deps
```

### Manual Detection (fallback only -- prefer knip)

Only use grep-based detection when automated tools cannot run (e.g., non-TypeScript files):

1. **Identify exports**: `grep -n "export " [file]`
2. **Search for usage**: `grep -rn "[export-name]" packages/`
3. **Categorize**:
   - **Dead**: No usage
   - **Possibly Dead**: Only test usage
   - **Active**: Used across codebase

---

## Part 4: Architectural Anti-Patterns

| Anti-Pattern | Detection |
|--------------|-----------|
| God Objects | Files > 500 lines |
| Circular Deps | Import cycles |
| Layer Violations | Wrong import direction |

### Coop Violations

```bash
# Business logic outside shared
grep -rn "^export.*function\|^export.*const.*=.*=>" packages/app/src packages/extension/src --include="*.ts" | grep -v "component\|view\|runtime"

# Package .env files
find packages -name ".env*" -not -path "*/node_modules/*"
```

---

## Part 5: Self-Validation (REQUIRED before Part 6)

Before generating the final report, re-verify EVERY finding from Parts 1-4:

1. **Re-read** the flagged file at the cited line number
2. **Confirm** the code matches what you described in the finding
3. **Check context**, read 10 lines above/below for guards, comments, or patterns that invalidate the finding
4. **Assign confidence**: `HIGH` (verified in code) / `MEDIUM` (likely but context unclear) / `LOW` (might be false positive)
5. **Drop LOW confidence findings**, do not include them in the report. If you're not sure, it's not a finding.
6. **Verify escalation compliance**, for each STILL OPEN finding, count consecutive open cycles and confirm:
   - 3+ cycles -> severity bumped one level (unless ACCEPTED/DEFERRED)
   - 5+ cycles -> appears in Executive Summary as **chronic**
   - If escalation was NOT applied, fix it before generating the report

### Team Mode Addition

When using `--team`, the lead agent MUST re-read every finding from sub-agents before synthesis. Sub-agents may have read stale working tree state modified by other agents. Any finding the lead cannot verify gets dropped.
