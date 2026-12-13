# Follow-up on accepted findings

[Back to the principles skill](SKILL.md)

Only execute the requested fixes. Use steps 2 through 4 for authorized delegation only. Otherwise implement directly within scope. Check the current tree before relying on a past report. Report results in chat and change a saved report only when authorized.

## Part 8: Execute Findings

When the user replies with `fix [IDs]`, `fix critical`, or `fix all` after an audit, this phase activates.

### Activation

| Trigger | Scope |
|---------|-------|
| `fix critical` | All CRITICAL findings from the most recent report |
| `fix all` | All findings from the most recent report, by priority queue order |
| `fix S1, EDA1` | Specific finding IDs (bundle overlapping fixes automatically) |
| `fix S1` | Single finding |

Group accepted fixes by overlap and validation boundary. Respect explicit ID lists and scope. For a report in chat, use the verified findings from that conversation. Consult a saved report only when one exists or the user names it.

### Step 0: Load Report

Resolve which report to use:

1. **`fix latest`** (or bare `fix all`, `fix critical`, `fix S1`): Glob `.plans/audits/*-principles.md`, sort by date descending, use the newest.
2. **`fix [date]`** (e.g., `fix 2026-04-02`): Load `.plans/audits/[date]-principles.md` exactly.
3. **No report found**: Tell the user to run `/principles` first.

After loading, echo the report being used:

```
Loaded report: .plans/audits/2026-04-02-principles.md
Findings: [N total, X critical, Y high, Z medium]
Scope: [what the fix trigger selected, all / critical / specific IDs]
Batch: [X of Y] (if capped)
```

### Step 1: Plan

For each finding in the current batch (or bundle of overlapping findings), generate an implementation plan:

1. **Re-verify** the finding against the current code and cited behavior before changing it.
2. **Identify the fix type** using the routing table below
3. **List files that will be modified** and files that must NOT be touched
4. **Estimate blast radius**, which packages are affected? Does this need `smoke` or just `typecheck`?
5. **Output the plan to the user** and wait for approval before proceeding

### Step 2: Route authorized delegation

Each finding type maps to the best-fit agent and supporting skills:

| Finding Type | Agent | Skills Loaded | Isolation |
|-------------|-------|---------------|-----------|
| **SRP extraction** (split large files into focused modules) | `cracked-coder` | `architecture`, `testing` | `worktree` |
| **OCP refactor** (switch → registry/strategy pattern) | `cracked-coder` | `architecture`, `testing` | `worktree` |
| **DRY consolidation** (extract shared utilities/factories) | `cracked-coder` | `architecture`, `testing` | `worktree` |
| **SOC extraction** (extract components/hooks from large files) | `cracked-coder` | `react`, `testing` | `worktree` |
| **EDA refactor** (handler registry, typed dispatch) | `cracked-coder` | `architecture`, `data-layer`, `testing` | `worktree` |
| **ADR creation** (write architecture decision records) | `oracle` | `architecture` | none (docs only) |
| **C4 documentation** (diagrams, module maps) | `oracle` | `architecture` | none (docs only) |
| **ISP refactor** (sub-path exports, interface splitting) | `migration` | `architecture`, `testing` | `worktree` |
| **ACID/BASE fix** (transaction boundaries, transact blocks) | `cracked-coder` | `data-layer`, `testing` | `worktree` |
| **CAP alignment** (consistency model corrections) | `cracked-coder` | `data-layer`, `testing` | `worktree` |

### Step 3: Agent prompt for authorized delegation

Each agent gets a prompt that includes:

```
## Task
[Finding ID]: [Finding title]

## Context
[Full finding text from the report including file:line, evidence, and recommendation]

## Constraints
- Files in scope: [list from plan]
- Files NOT in scope: [list from plan]
- Verification tier: [typecheck | quick | smoke based on blast radius]
- Follow TDD: write/update tests that prove the fix, then implement

## Success Criteria
- [Specific measurable outcome from the finding's recommendation]
- All existing tests still pass
- No new lint errors
- Verification tier passes
```

### Step 4: Parallel Execution

When fixing multiple findings:

- **Independent findings** (different files, no overlap): spawn agents in parallel with `isolation: worktree`
- **Overlapping findings** (e.g., S1 + EDA1 both touch `background.ts`): bundle into a single agent prompt
- **Sequential dependencies** (e.g., ISP refactor before DRY consolidation of the split exports): run in order

### Step 5: Post-Agent Regression Review

After all agents complete, run the mandatory regression review from AGENTS.md:

1. **Scope check**: Verify each changed file was in the agent's assigned scope
2. **Conflict check**: Flag any file modified by more than one agent
3. **Build gate**: Run verification tier from the plan (minimum `quick`, `smoke` for cross-package)
4. **Test gate**: Run `bun run test`, confirm no regressions
5. **Code review**: Spawn `code-reviewer` agent on the combined diff
6. **Simplify pass**: Run `/simplify` on changed files to catch over-engineering in the fix itself
7. **Summary**: Output all changes with before/after test counts

### Step 6: Report Update

Only when a report update is authorized, update the audit report:

1. In the **Previous Findings Status** table, mark fixed findings as `FIXED` with the date
2. In the **Trend** table, note which principles improved
3. Do NOT remove the original finding text, it serves as history

### Chat Output After Execution

```markdown
## Fixes Applied

| ID | Finding | Status | Files Changed |
|----|---------|--------|---------------|
| S1 | background.ts handler registry | FIXED | background.ts, handlers/registry.ts |
| EDA1 | typed dispatch | FIXED | (same as S1) |
| ... | ... | ... | ... |

### Verification
- Verification tier: [tier], [PASS/FAIL]
- Tests: [X passing, Y failing] (was: [A passing, B failing])
- Lint: [PASS/FAIL]
- Code review: [APPROVE / REQUEST_CHANGES with summary]

### Remaining Findings
[List any findings not addressed in this run]
```

---

## Anti-Patterns

| Don't | Why |
|-------|-----|
| Run knip or grep for unused exports | That's `/audit` Part 3, principles focuses on design, not dead code |
| Flag files purely for LOC thresholds | That's `/audit` Part 4, principles SRP focuses on mixed concerns |
| Re-run layer-violation greps (business logic in app/ext) | That's `/audit` Part 4, principles SOC focuses on concern leakage patterns |
| Flag all duplication as DRY violations | Some cross-package duplication avoids coupling, classify as INFO |
| Report YAGNI on mock/live boundaries | These serve a real test purpose |
| Judge CAP position without checking the actual transport | Code may look CP but run over an AP channel |
| Include findings below HIGH confidence | Self-validation gate exists for a reason |
| Edit files during an audit | Read-only mode; report findings, let user decide |
| Skip re-reading files before reporting | Stale reads = false findings |
| Execute fixes without user plan approval | Step 1 outputs a plan, wait for explicit go-ahead |
| Skip regression review after agents finish | AGENTS.md mandates post-agent review before commit |
| Let an agent touch files outside its scope | Each agent gets an explicit file allowlist |
| Run overlapping findings as separate agents | Bundle them, two agents editing the same file = conflicts |
| Skip `/simplify` on agent output | Agents sometimes over-engineer the fix itself |

---

## Key Principles

- **Complete all packages**, never skip
- **Read-only mode**, don't edit during audit
- **Evidence-based**, every finding needs file:line and code evidence
- **Contextual scoring**, GREEN/YELLOW/RED per principle, not just pass/fail
- **Actionable**, every finding has a concrete recommendation
