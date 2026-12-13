# Architecture assessment and scorecard

[Back to the architecture skill](SKILL.md)

## Analysis Workflow

When invoked as `/architecture`, execute these phases in order. Output findings as chat, do NOT edit files (read-only session).

### Phase 1: Structure Map

Build a current-state map of the codebase. For each package in scope:

1. **Module inventory**, list top-level modules/directories with a one-line purpose
2. **Export surface**, count public exports vs internal modules (barrel health)
3. **Dependency graph**, map which packages import from which, flag circular deps
4. **Size profile**, approximate line counts per module to spot bloat

Output as a table per package:

```
| Module | Purpose | Exports | Lines | Imports From |
|--------|---------|---------|-------|-------------|
```

### Phase 2: Boundary Analysis

Check module boundaries against Coop architecture principles:

1. **Import discipline**, flag any deep imports bypassing `@coop/shared` barrels
2. **Layer violations**, flag UI code in shared, business logic in components, framework code in domain
3. **Bounded context bleed**, flag modules reaching into other modules' internals
4. **Shared surface health**, are shared exports well-organized or becoming a junk drawer?

Severity: `violation` (must fix) | `smell` (should investigate) | `note` (worth knowing)

### Phase 3: Gap Analysis

Identify structural gaps, things that are missing or misaligned:

1. **Missing abstractions**, concrete dependencies where ports/adapters should exist
2. **Orphaned code**, modules with no importers or unclear purpose
3. **Inconsistent patterns**, same problem solved differently in different places
4. **Missing boundaries**, logic that should be separated but isn't
5. **Test coverage gaps**, modules with complex logic but no tests
6. **Documentation gaps**, public APIs without clear contracts

### Phase 4: Complexity Hotspots

Find the areas most likely to cause problems:

1. **High fan-in files**, files imported by many others (fragile change points)
2. **High fan-out files**, files importing many others (coupling magnets)
3. **Deep nesting**, modules with deep directory trees or call chains
4. **God modules**, files over 500 lines or modules doing too many things
5. **Churn candidates**, areas where the same patterns repeat (abstraction opportunities)

### Phase 5: Recommendations

Synthesize findings into prioritized, actionable suggestions:

| Priority | Category | Suggestion | Effort | Impact |
|----------|----------|-----------|--------|--------|
| P1 | ... | ... | S/M/L | ... |

Categories: `boundary`, `abstraction`, `deletion`, `consistency`, `testing`, `performance`

Effort: `S` (< 1 hour), `M` (half day), `L` (multi-day)

Group by theme. Lead with high-impact, low-effort wins. End with strategic suggestions that require planning.

### Phase 6: Architecture Scorecard

Rate the overall architecture health (1-5) across these dimensions:

| Dimension | Score | Trend | Notes |
|-----------|-------|-------|-------|
| **Modularity** | ?/5 | ↑↓→ | Are boundaries clean? |
| **Cohesion** | ?/5 | ↑↓→ | Do modules have single responsibilities? |
| **Coupling** | ?/5 | ↑↓→ | Can modules change independently? |
| **Simplicity** | ?/5 | ↑↓→ | Is complexity justified? |
| **Consistency** | ?/5 | ↑↓→ | Same patterns everywhere? |
| **Testability** | ?/5 | ↑↓→ | Can you test without infrastructure? |

---

## Focus Modes

When `--focus` is specified, run only the relevant phase(s):

| Focus | Phases |
|-------|--------|
| `boundaries` | Phase 2 + Phase 6 (modularity, cohesion, coupling) |
| `dependencies` | Phase 1 (dependency graph) + Phase 2 (import discipline) |
| `complexity` | Phase 4 + Phase 5 (hotspots → recommendations) |
| `gaps` | Phase 3 + Phase 5 (gaps → recommendations) |
| `scorecard` | Phase 6 only (quick health check) |
