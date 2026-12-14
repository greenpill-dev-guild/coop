# Pre-release checks, threat modeling and severity

[Back to the security skill](SKILL.md)

## Part 12: Pre-Release Security Checklist

### Checklist

**Identity & Auth**
- [ ] Passkey credential data never logged or stored improperly
- [ ] Session keys wrapped with PBKDF2 + AES-GCM, salt is not the fallback constant
- [ ] Invite codes verified with proof before join acceptance

**Onchain**
- [ ] All Safe transactions simulated before execution
- [ ] Safe owner verification before privileged operations
- [ ] Session key scope (chain, Safe, actions, targets) correctly enforced
- [ ] Permit enforcement chain runs all 10 validation steps

**Storage & Extension**
- [ ] No secrets in IndexedDB/localStorage
- [ ] Minimum required permissions in manifest.json
- [ ] Content script uses `world: 'ISOLATED'`
- [ ] Background message listener validates sender origin
- [ ] Only whitelisted message types accepted from content scripts

**Network & Sync**
- [ ] All API calls over HTTPS/WSS
- [ ] No sensitive data in URL parameters
- [ ] Receiver envelopes HMAC-signed and verified
- [ ] Yjs room names unpredictable, encrypted when possible
- [ ] PostMessage calls specify explicit `targetOrigin`

**Encryption & Privacy**
- [ ] Archive encryption uses fresh random IV per operation
- [ ] AAD binds ciphertext to context (coopId, blobId)
- [ ] Stealth address ephemeral keys are fresh per address
- [ ] Semaphore proofs scoped to coopId and bound to artifactOriginId

**Agent & Data**
- [ ] All agent skill outputs validated against Zod schemas
- [ ] Captured web content treated as untrusted input
- [ ] Blob relay messages validated against discriminated union schema
- [ ] No PII or credentials in error logs

**Dependencies**
- [ ] `bun audit` clean (no HIGH/CRITICAL)

### Severity Classification

| Severity | Criteria | Action |
|----------|----------|--------|
| **Critical** | Credential leak, unauthorized Safe access, HMAC bypass, key exposure | Block release, fix immediately |
| **High** | Data exposure, session hijack, permit bypass, archive decryption failure | Block release, fix before ship |
| **Medium** | Missing validation, weak defaults, unsalted KDF | Fix recommended, can ship with ack |
| **Low** | Code style, documentation, defense-in-depth | Fix in next iteration |

---

## Part 13: Threat Modeling

### Coop Threat Actors

| Actor | Motivation | Attack Surface |
|-------|-----------|---------------|
| **Malicious peer** | Corrupt shared state, exfiltrate data | Yjs sync, WebRTC, signaling server |
| **Malicious web page** | Inject content, steal session | Content script bridge, captured page data |
| **Extension exploit** | Steal credentials | Content scripts, extension storage, runtime messages |
| **Rogue receiver** | Forge captures, replay envelopes | Receiver HMAC, pairing secret |
| **Network attacker** | Eavesdrop, inject messages | Signaling WebSocket, y-webrtc, blob relay |
| **Phishing** | Steal passkey | Fake auth prompts, social engineering |
| **Local attacker** | Access local data | IndexedDB, browser storage |

### Attack Scenarios

```
1. Yjs State Poisoning:
   Malicious peer -> inject corrupt data -> break coop state
   Mitigation: Validate state after merge, origin-tag local writes, per-member CRDT maps

2. Signaling Topic Hijack:
   Attacker guesses or intercepts topic name -> subscribes -> reads/injects messages
   Mitigation: Unpredictable topic names, future: signed connection tokens
   Current risk: MEDIUM (topic names include secrets, but no cryptographic binding)

3. Receiver Envelope Forgery:
   Attacker without pairing secret -> forge ingest message -> inject fake capture
   Mitigation: HMAC-SHA256 envelope signing with pairing secret (currently enforced)

4. Content Script Message Injection:
   Malicious page -> postMessage to content script -> trigger unauthorized action
   Mitigation: ISOLATED world, source filtering, type allowlist (currently enforced)

5. Extension Privilege Escalation:
   Exploit content script -> access extension storage -> steal session
   Mitigation: Minimal permissions, isolated content scripts (currently enforced)

6. Session Key Scope Escape:
   Compromised session key -> attempt actions outside permitted scope
   Mitigation: 10-step permit enforcement chain, target allowlists (currently enforced)

7. Archive Key Recovery:
   Attacker obtains archive config -> derive encryption key -> decrypt archives
   Mitigation: Config includes secret material, future: add salt and key rotation

8. Agent Prompt Injection:
   Attacker controls page content -> captured into agent pipeline -> manipulate skill output
   Mitigation: Zod schema validation on all skill outputs (currently enforced)
   Current risk: LOW (outputs are structured data, not executed code)

9. Safe Drain:
   Compromised owner key -> execute unauthorized transactions
   Mitigation: Multi-sig threshold, transaction simulation (currently enforced)

10. Passkey Phishing:
    Fake login page -> trick user into creating passkey for attacker's RP
    Mitigation: Verify relying party, educate users
```

---

## Anti-Patterns

- **Never log passkey credential data**, only log credential IDs
- **Never store secrets in IndexedDB/localStorage**, use secure browser APIs
- **Never trust Yjs peer data blindly**, validate after merge
- **Never request excessive extension permissions**, minimum required
- **Never skip Safe transaction simulation**, always verify before executing
- **Never hardcode API keys or addresses**, use environment variables
- **Never accept runtime messages without origin validation**, check sender URL
- **Never accept content script messages without type allowlist**, enumerate allowed types
- **Never trust signaling topic names as authentication**, they are routing, not identity
- **Never reuse IVs with the same encryption key**, generate fresh per operation
- **Never skip permit enforcement steps**, run the full chain
- **Never interpolate captured web content into executable contexts**, treat as untrusted
- **Never transmit pairing secrets over unencrypted channels**, use secure exchange
- **Never accept invite codes without proof verification**, always recompute and compare
