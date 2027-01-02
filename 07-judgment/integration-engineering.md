# Judgment — integration engineering (any external connection) — Firebase, Firestore, FCM

Absorb **integration engineering** as **judgment only**: the craft of connecting systems, APIs, people, and knowledge so the **whole** works — especially at **interfaces**. Use this whenever an agent integrates with **anything** (payment provider, OAuth, email, storage, webhooks, AI vendor, sibling API, legacy SOAP, MCP tool, third-party SDK).

**Sources distilled (not dependencies):** [integration.engineering](https://integration.engineering/) (systems / interface / lifecycle framing); software API-contract and agent-integration practice (adapters, idempotency, retries, fallbacks). Do **not** vendor NEDION cubes, railway case libraries, or a maturity-model product into the factory.

**When this applies:** must-finish touches an **external or cross-boundary** dependency (HTTP partner, webhook, queue consumer of foreign events, OAuth, file/object store, email/SMS, AI provider, browser MCP, another deployable). Pure in-process refactors with no new boundary: **N/A**.

## Problem this prevents

Integrations fail at **boundaries**, not inside the happy-path SDK call: unclear system-of-record, silent breaking changes, retries that double-charge, no fallback when the partner is down, secrets in the client, docs that drift from reality, and “it talks” mistaken for “it is integrated.” Interoperability (bytes flow) is **not** the same as integration (coherent behavior under failure, ops, and change).

**Target:** every integration has a named interface, owned semantics, safe failure/retry story, evidence, and a way to learn when production disagrees.

## Core ideas (systems + software)

| Idea | Agent meaning |
|------|----------------|
| **Boundaries first** | Name what is inside our system vs the partner vs shared |
| **Interfaces are where it breaks** | Inventory technical, data, auth, org, and ops interfaces for this change |
| **Interoperability ≠ integration** | A 200 OK is not Done — semantics, failures, and lifecycle must cohere |
| **Lifecycle** | Design for operate/monitor/rotate/deprecate — not only first connect |
| **Knowledge stays traceable** | Contract + ADR/decision + official docs date; no tribal-only wiring |
| **Adapter over bleed** | Isolate partner protocols behind a narrow house interface |
| **Author ≠ partner** | We do not control their uptime; plan fallbacks and kill switches |

Domain packs still win for money/booking/AI: [`payments.md`](payments.md), [`booking.md`](booking.md), [`ai-system-design.md`](ai-system-design.md), [`ai-engineering.md`](ai-engineering.md), [`api-design.md`](api-design.md), [`cross-surface-compatibility.md`](cross-surface-compatibility.md).

## Integration checklist (any partner)

Run before coding and again before Done:

1. **Purpose & SoR** — What user/job does this enable? Which system is **source of truth** for each entity?
2. **Interface inventory** — Protocol (REST/webhook/SDK/MCP), auth, environments (sandbox/prod), data fields in/out, who initiates.
3. **Contract** — Machine-readable or documented surface: operations, states **with meaning**, error taxonomy, versioning/deprecation. Prefer official partner docs + Context7 this session ([`context7-docs.md`](context7-docs.md)).
4. **Adapter** — One module/client owns mapping; product code talks to our interface, not raw partner shapes everywhere.
5. **Auth & secrets** — Server-only credentials; rotate path; least privilege; never `NEXT_PUBLIC_` for secrets.
6. **Idempotency & unknown** — State-changing calls: idempotency key (or equivalent); timeouts are **unknown**, not automatic failure ([`enterprise-system-design.md`](enterprise-system-design.md)).
7. **Retries** — Only retryable error classes; bounded backoff over minutes, because attempts within a second all meet the same outage; same key after ambiguous timeout; no blind hammering.
8. **Webhooks / async** — Verify signatures; dedupe by event id; reconcile with poll/status when delivery is at-least-once. A message of ours that waits before it leaves is checked again at that moment: its link, date, record and the reader's choice still hold.
9. **Fallback / degrade** — What happens when the partner is down? Feature flag or clear user error — not silent corruption.
10. **Observability** — Correlate our request id with partner ids; log safe metadata (no secrets/PII dumps).
11. **Test evidence** — Sandbox or fake in CI, and one test with the partner unreachable; contract/integration test for the critical path; staging smoke when phase requires ([`verification-engineering.md`](verification-engineering.md)).
12. **Change control** — Breaking partner or house-API changes need version story + consumer note (sibling/FE handoff).

## Day workflow hook

1. **Day start** — If must-finish names a vendor/integration, open this file + the matching domain judgment (payments/booking/AI/…).
2. **Design** — Fill the checklist mentally (or in the feature file Integration section); record open assumptions.
3. **Build** — Adapter + contract tests; Context7/official docs for the partner SDK line.
4. **Before Done** — Evidence for happy path **and** at least one failure/retry/idempotency case (or honest N/A).
5. **Day summary** — Note **integration** partners touched + evidence pointers (or N/A).

## How this relates to existing homes

| Home | Role |
|------|------|
| [`api-design.md`](api-design.md) / `API_CONTRACT` | House HTTP shape we publish |
| [`cross-surface-compatibility.md`](cross-surface-compatibility.md) | FE↔BE↔services honesty |
| [`payments.md`](payments.md) / [`booking.md`](booking.md) | Money and inventory specifics |
| [`packages.md`](packages.md) | Prefer verified SDKs over DIY protocols |
| [`enterprise-system-design.md`](enterprise-system-design.md) | Unknown outcomes, practice levels |
| FEATURE Integration gate | Traceability of external deps |

## Anti-patterns

| Do not | Why |
|--------|-----|
| “SDK installed = integrated” | Missing failure, ops, SoR |
| Copy partner types through every layer | Bleed; upgrade tax |
| Retry POST without idempotency | Duplicate money/side effects |
| Skip webhook verification “in staging forever” | Habit leaks to prod |
| Vendor NEDION maturity worksheets into every product | Judgment only |
| Edit the sibling repo to “make integration pass” without seat rights | Ownership ([`cross-surface-compatibility.md`](cross-surface-compatibility.md)) |

## Checklist: integrations

1. **Partner secrets stay server-side, encrypted, and out of client bundles, URLs, and logs; rotation revokes the old credential.** Mistake: a secret lands in the browser bundle or logs. Proof: scan client bundle and logs for a secret marker; after rotation the old value fails.
2. **Incoming messages are verified before anything is written: signature, and the time where the partner signs one; rotation accepts both secrets only for an agreed time.** Mistake: any POST is trusted, or a captured one works for ever. Proof: unsigned, wrong key, changed body and an old one change nothing; without a signed time, the event id or a fingerprint stops the repeat.
3. **Webhooks are saved, unique by event ID, before they are acknowledged; queued idempotent work means duplicate delivery never repeats an effect.** Mistake: inline work lets a partner retry create a second order or refund. Proof: deliver one event three times at once; one effect exists. Let saving fail; the answer is an error, so that it comes again.
4. **State-changing calls use a stable idempotency key; timeouts stay unknown, retries reuse the key, and polling resolves status.** Mistake: timeout counted as failure makes retry create a second payment. Proof: fake partner applies call then times out; retry keeps one record and polling resolves.
5. **Fetched URLs pass scheme and host allow-lists, a DNS check that blocks private and link-local IPs and connects to the very address it checked, no redirects, and size and time caps.** Mistake: a fetched callback URL can point at localhost or internal metadata. Proof: test localhost, private-IP, metadata, redirect, huge responses; all refused.
6. **Each connection belongs to one tenant, only an authorized admin connects or removes it, and callbacks validate tenant mapping.** Mistake: email matching links the wrong tenant, or any member connects. Proof: non-admin connect and a callback from another tenant's external ID are denied.
7. **One source of truth per entity; versioned events stop older updates overwriting newer state; reconciliation repairs misses, alerts.** Mistake: a delayed webhook overwrites newer status; a dropped event stays unnoticed. Proof: old events arrive late, a newer event drops; reconciliation restores truth and alerts.
8. **Retry only retryable failures with bounded backoff and jitter, honoring retry-after; permanent errors stop and show failed.** Mistake: a 400 error or tight loop retries for hours, loading a struggling partner. Proof: fake returns 400, 500s, then 429; attempts, delays, and failed state match.
9. **Partner downtime degrades via queue, cache, or pending message; unsent work stays recoverable, data never silently drops.** Mistake: a failed call loses the action or writes half a record. Proof: block the fake partner for create and read; queued writes recover, reads show pending.
10. **Track partner quota, split it per tenant or user, reserve some for background work, and queue or throttle bursts clearly.** Mistake: one noisy customer consumes every call and blocks everyone. Proof: exhaust one tenant's share; it throttles while another tenant keeps working.
11. **Token refreshes share one flight, revoked credentials show a clear reconnect state, and disconnect stops sync and revokes tokens.** Mistake: parallel refreshes invalidate each other or revoked accounts keep syncing. Proof: concurrent expiry triggers one refresh; after disconnect, no sync or token remains.
12. **Partner calls use one adapter mapping fields, states, and errors to our API; pin versions and stage breaking changes.** Mistake: partner shapes and statuses leak across screens, so one change breaks everything. Proof: contract tests keep partner payloads inside adapter and exercise version switch.
13. **Logs link request and partner IDs with status, latency, attempts, safe metadata; alert on error spikes, auth failures, dead letters.** Mistake: silent failures go unnoticed, or logs spill tokens and payloads. Proof: errors and a dead letter page on-call; logs show IDs without secrets.
14. **CI uses a fake partner covering success, slow, timeout, malformed, duplicate, and outage paths, never live calls or production keys.** Mistake: tests hit the real partner with shared keys and become flaky, unsafe. Proof: CI runs offline and passes; a seeded timeout bug fails.
15. **Only needed fields cross; partner-linked data keeps purpose, retention, and deletion paths, and disconnect removes it.** Mistake: the sync copies full profiles and keeps partner data after disconnect. Proof: inspect outbound payloads, disconnect seeded tenant; only needed fields cross and no linked record remains.
16. **Webhook payloads are schema-checked with size caps; bad ones change nothing, and unknown statuses stay pending or failed.** Mistake: oversized body parses eagerly, or unseen 'processing' status shows as paid. Proof: oversized, malformed, unknown-status payloads return an error or pending, never a false confirm.
17. **Partner, source of truth for each record, and test and live environments are named, from the partner's current documents read for this work** and not from memory ([context7-docs.md](context7-docs.md)). Mistake: last year's API from memory, or a test that writes into the live account. Proof: the page and the date, and the environment in the first log line.

## Related homes

- Method: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) · [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md) Integration  
- Platform: [integration.engineering](https://integration.engineering/) (conceptual; not a required toolchain)

## Firebase

[Firebase documentation](https://firebase.google.com/docs), checked 2026-12-19. For Flutter clients also run the [FlutterFire delivery checks](../technologies/flutter/best-practices.md#6-flutterfire).

| Mistake | Failure | Fix and evidence |
|---|---|---|
| Assuming a preview isolates data | Test writes reach live services | Use [separate projects](https://firebase.google.com/docs/projects/dev-workflows/general-best-practices) and assert the project ID before writes |
| Treating a [client API key](https://firebase.google.com/docs/projects/api-keys) or [App Check](https://firebase.google.com/docs/app-check) as user authorization | A valid client can request another account's data | Authenticate, enforce ownership in rules and test cross-account denial. Use App Check for app attestation |
| Expecting rules to filter a collection | A broad query fails even with only allowed fixtures | Match [query constraints](https://firebase.google.com/docs/firestore/security/rules-query) to the rule. Prove both scoped success and broad denial |
| Sending push inside a [transaction](https://firebase.google.com/docs/firestore/manage-data/transactions) | A retried callback duplicates effects | Commit a uniquely keyed intent with the write and deduplicate downstream. Force a concurrent edit and count deliveries |
| Deleting only a parent document | [Subcollections survive](https://firebase.google.com/docs/firestore/manage-data/delete-data) | Inventory children, run authorized cleanup and verify direct reads for each path after deletion |
| Relying only on the emulator | Missing indexes can surface after deployment | Exercise release queries against isolated hosted data after [emulator tests](https://firebase.google.com/docs/emulator-suite/connect_firestore) |
