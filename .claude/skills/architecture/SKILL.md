---
name: architecture
user-invocable: true
description: Map Coop module ownership, dependency direction, coupling and structural gaps. Use for architecture analysis, package boundaries and refactoring decisions.
version: "2.0.0"
status: active
packages: ["shared", "app", "extension", "api"]
dependencies: []
last_updated: "2026-12-13"
last_verified: "2026-12-13"
---

# Architecture

Use the [audit method](../index.md#audit-method). Return findings in chat. Scope `/architecture [package]` to that package and its immediate dependencies. Without a package, map the shared, extension, app and API boundaries.

1. Start with who owns the behavior. Trace imports through the public `@coop/shared` surfaces, MV3 message handlers, Dexie persistence and Yjs sync where relevant. Check the [repository boundaries](../../../AGENTS.md#architecture).
2. Use [assessment and scorecard](assessment.md) for the six phases. With `--focus`, run only the corresponding phases for `boundaries`, `dependencies`, `complexity`, `gaps` or `scorecard`. For a pattern choice, consult [Coop examples](patterns.md).
3. Cite the affected interface and callers. Rank changes by observed impact, testability and migration cost. Give a reason to keep the current shape when a proposed abstraction would add complexity.

Use [audit](../audit/SKILL.md) for inventory and dead code, [principles](../principles/SKILL.md) for a design decision and [review](../review/SKILL.md) for a proposed patch. Delegate package investigations only when authorized.
