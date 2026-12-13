---
name: security
user-invocable: false
description: Apply Coop safeguards for passkeys, Safe, session keys, local data, peer sync, MV3, receiver pairing and private agent data. Use for scoped security review or release checks.
version: "2.0.0"
status: active
packages: ["shared", "extension", "app", "api"]
dependencies: []
last_updated: "2026-12-13"
last_verified: "2026-12-13"
---

# Coop security

Start from the changed flow and the data that crosses a trust boundary. Inspect the calling code, enforcing boundary and rejection tests. Preserve privacy and never include credential values, private captures or live user data in findings.

Use [boundary checks](boundaries.md) by affected surface.

- Parts 1, 2 and 9 cover passkeys, Safe accounts, scoped sessions and permits.
- Parts 3, 4 and 8 cover Dexie, peer updates and encrypted archives.
- Parts 5 through 7 cover MV3, API signaling and receiver pairing.
- Parts 10 and 11 cover the agent pipeline, invites, membership and blob relay.

Use [release checks and threat modeling](release.md) for pre-release verification, severity and general failure cases. For a full security review cover all boundaries. For a targeted request follow only the relevant flows.

Report the observed failure or verified safeguard, affected surface, proof and residual uncertainty. Read [error handling](../react/error-handling.md) for safe feedback, [web3](../web3/SKILL.md) for account flows and [data-layer](../data-layer/SKILL.md) for persistence. Keep review read-only unless the user authorizes repairs.
