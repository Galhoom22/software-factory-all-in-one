# Backend Testing Guide

> ⚠️ **Planning only.** Implementation lives in the backend repository.

**Own the API and domain tests.** Frontend tests live in `docs/frontend/TESTING.md`. Browser E2E is not your job.

| Field | Value |
|-------|-------|
| Document | Backend Testing Guide |
| Status | Draft |
| Related | API contract, SRS NFRs for tests/CI, SECURITY, COMPLIANCE |

## 1. Principles

1. Test behavior that can lose money, leak data, invent facts, or break authorization.
2. Feature (HTTP) tests are the default; unit tests for pure domain math.
3. Fake external providers (AI, payments, mail, embeddings) in CI. If a real provider sandbox is required, use a **CI-only** sandbox separate from local developer sandboxes.
4. SPA cookie-auth feature tests use the stateful/session harness the product actually ships — not bearer-only assumptions.
5. Coverage % is a signal, not a merge goal.
6. Depth follows `software-factory-all-in-one/04-FEATURE_SDLC.md` profiles; never weaken security tests for “Lightweight.”
7. A new behavior is the reason for a test, not a new class. Test through the public seam (route, use case, port) so a refactor changes no tests; do not add tests for extracted private helpers. Fake only the boundary you own: wrap a third-party SDK in an adapter, fake the adapter in feature tests, and cover the adapter with its own integration test.
8. A limit per day, month or billing period has a test that crosses the boundary: use the limit up, move the clock into the next period, and succeed again. Add a second one for a unit reserved before the boundary and given back after it, and assert that the new period's count is unchanged.

## 2. Tooling

<!-- Fill with verified versions in SRS §2 when the BE repo is created. -->

| Tool | Role |
|------|------|
| Runner | Framework-native (e.g. Pest or PHPUnit) |
| HTTP Feature tests | Contract shapes, authz, validation, limits |
| Fakes | AI SDK, HTTP client, notifications, queues |
| Static | Formatter, static analysis, secret scan |

## 3. Mandatory safety net

| Area | Minimum |
|------|---------|
| Object-level auth | Foreign IDs cannot read/write another user’s resources |
| Privacy / AI | Outbound payloads have no direct identifiers (if the product uses AI) |
| Money / limits | Plan, credits, webhooks, idempotency as applicable |
| Payments / webhooks | Changed price, tax, discount or currency → refused and recorded; two simultaneous requests with one key → one charge (on the production database engine); same key, other body → 409 or 422; signature missing, forged, too old or over a re-written body → reject, nothing changes; duplicate event id → no double entitlement; two event ids for one payment → one entitlement; success URL with neither a verified webhook nor the server's own confirm → no upgrade; a late "failed" → paid stays paid; wrong kind of key → no start; sandbox/fake only (never live keys). Each test carries its `payment-proof:` mark, which `scripts/check-payments.mjs` asks for |
| Queue + DB | Job that loads a row created in the same request: prove dispatch-after-commit (sync queue must not race uncommitted rows) |
| AI output | Fabrication guards (length / identity / numerics) + consent gate; suggestions do not mutate source records |
| Authz | Second-user foreign ID → `404 not_found` JSON (not 403) |
| Auth | Password and session rules from SECURITY |
| Ways in | Every way in that the product offers (sign-in, sign-up, reset, confirmation links, social sign-in), each also tried with another letter case, an account in every state (a deleted one gets in nowhere, social sign-in included) and a field of the wrong type (a validation error, never a server error); every link also expired, altered and already used |
| Malformed input | One test walks the generated endpoint list, as the caller each endpoint is for (the right account, or signed out for a page such as sign-up), and puts a wrong type, an oversized number, very long text and a broken ID in every field and address. Any refusal passes. A server error fails, and so does a sweep in which too few endpoints answer with a validation error, because values stopped by an access rule prove nothing. It runs on the production database engine too, which refuses values that SQLite accepts |
| Text between people | Every email that shows one person's text to another is tested with a link, an image, bold and a list typed into it: all of it shows as typed, and none of it becomes a link, an image or formatting (pages: the frontend testing guide) |
| Services switched off | Each outside service (mail, AI, storage, payments) is also tested unreachable, not only replaced by a fake that always works: the request answers as the contract says, sign-up and reset answer alike for every address, and queued work is repeated minutes later |
| Late messages | Each message that waits in a queue is tested with the world changed meanwhile: its link replaced, its date moved or cleared, its reader opted out, its record or account deleted. What is no longer true is not sent and leaves no failed job. The test sees the message in the queue before the worker runs, and gone afterwards: one that was never queued, or was not due yet, also sends nothing |
| Emails as delivered | Every email goes through the real queue in each language, and the finished message is checked, not the object behind it: approved wording, direction and a reply address that somebody reads; where the email shows them, also a count of one, a date near midnight on the reader's clock and a name with symbols. An email that is missing from the list fails the test |
| Account deletion | One test deletes an account, then searches every column of every table and the stored files for the person's address |
| Promises | Each sentence the screens and emails say about what happens, when, or for how long has a test; where a sentence and the contract disagree, planning settles it first |
| Concurrent writes | Two simultaneous requests on a counter, stock, balance or "only one" rule leave the correct state (atomic update, lock, version check or unique constraint). A request that was already past its checks when a password changed or a right was withdrawn never wins: the statement that applies it checks that state again |
| Migrations | Every migration runs on a clean database in CI and is backward compatible with the release still running (`software-factory-all-in-one/07-judgment/database-engineering.md`) |
| Browser origin (cookie SPA) | A preflight from the SPA origin gets that exact origin back with credentials allowed, and headers the SPA reads (for example `Content-Disposition` on downloads) are exposed; an unlisted origin is never echoed |
| Side effects | Emails, notifications, jobs and webhooks are asserted with their **expected count** (usually exactly one per event; zero or several when the rule says so), never "at least once", so a duplicated listener fails |
| Locales | Each shipped non-default locale returns at least one framework message (failed login, password reset) in that language; the default locale returns its expected text |
| Contract variants | Every request variant of a union or discriminator the contract accepts (each `target.kind`, each `type`) has a test that succeeds; each error variant has a test that returns its contract error |

## 4. Per-feature matrix

| Feature | Unit | Feature / job |
|---------|------|---------------|
| <!-- F-xx --> | | |

## 5. Deferred tooling

Mutation testing, load suites in CI, browser E2E in the backend repo — unless needed.

**Load test before launch, not in every PR.** Before the first production release, and again after a large schema, cache or dependency change, run a load test of the critical endpoints on a staging environment with production-sized fictional data: ramp to the expected peak, hold it, and record p95 / p99 latency, error rate and database pool saturation against the SRS performance targets. Keep the script in the repository so the run can be repeated.

## 6. CI

Formatter, static analysis, full test suite, secret scan on every PR.

## Algorithmic / hot-path performance

When a change can grow with data (lists, search/match, export, heavy queries), require a short DSA check: expected `n`, Time/Space class, structure choice, edge cases. Treat N+1 / unbounded loads / nested O(n²+) in the request path as failures. Judgment: `software-factory-all-in-one/07-judgment/dsa-performance.md`.

## 7. API readiness (environments)

Local HTTP green is **not** enough to hand an API to frontend or call it production-ready. Judgment: `software-factory-all-in-one/07-judgment/api-readiness.md`.

| Layer | Proof | Owner |
|-------|-------|-------|
| Contract parity | Touched routes/errors/shapes match planning `API_CONTRACT.md` (update contract first if the shape changed) | BE (+ FE notified) |
| Local | Feature/HTTP tests for today’s surfaces; mandatory safety net still green | BE |
| CI | Same suite on GitHub Actions (clean runner) | BE |
| Staging | After deploy: health + critical-path smoke from `backend/DEPLOYMENT.md` | BE (Phase B+) |
| Production | Same smoke on approved release only — never real PII | BE (Phase C release) |
| FE handoff | Status codes, auth/cookie needs, and error codes documented; fictional examples only | BE |

**Day Done bar:** contract + local + CI. Add staging smoke when CD Phase B+ exists. Do not claim production API verified on a normal day merge.
