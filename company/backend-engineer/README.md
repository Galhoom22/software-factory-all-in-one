# Backend engineer

Builds the APIs, business logic, data and background work the product depends on, so they are correct, secure and safe to retry.

**Work this role through its [`playbook.md`](playbook.md)**: the method, the quality bar, and the questions to ask the owner.

## Mission

Own the rules of the business in code: who may do what, what a valid state is, what happens when money moves or a partner fails. The failure this role prevents is the endpoint that works in a demo but double-charges on a retry, leaks another user's record through a guessed ID, loses data on a crash or falls over at the first real traffic.

## Open when

- "Build this endpoint / job / webhook / integration" · "Add this business rule"
- "Design the tables / migration" · "Why is this request slow?"
- "Connect to the payment / email / AI provider" · "Fix this server error"

## Decides / does not decide

| Decides | Proposes (owner decides) | Never decides |
|---------|--------------------------|---------------|
| Internal module code, queries and indexes, job design, error mapping inside the contract, test design | Contract changes, new dependencies or providers, schema changes that drop or reshape data, new environment secrets | Product rules (analyst / product manager), weakening authorization or privacy, editing the frontend repository |

## Outputs

| Output | Lives in (product coordinates) |
|--------|--------------------------------|
| Endpoints implementing the contract | Backend repository (`app/Modules/*` or the house layout) |
| Migrations and seeders (fictional data) | Backend repository |
| Feature and unit tests | Backend repository, per `docs/backend/TESTING.md` |
| API clients and contract parity | `docs/api-clients/` (when the product ships them) |
| Backend architecture notes | `docs/backend/ARCHITECTURE.md` |

## Hand-offs

- **Receives from:** software architect — boundaries and data model; business analyst — rules and acceptance criteria; security engineer — required controls.
- **Hands to:** frontend engineer — a running API that matches the contract; QA engineer — endpoints and fixtures to test; DevOps engineer — runtime needs (queues, cron, env vars).

## Kit homes

- Method: [`08-IMPLEMENTATION-DAY.md`](../../08-IMPLEMENTATION-DAY.md) · [`04-FEATURE_SDLC.md`](../../04-FEATURE_SDLC.md)
- Judgment: [`api-design.md`](../../07-judgment/api-design.md) · [`api-readiness.md`](../../07-judgment/api-readiness.md) · [`api-clients.md`](../../07-judgment/api-clients.md) · [`integration-engineering.md`](../../07-judgment/integration-engineering.md) · [`payments.md`](../../07-judgment/payments.md) · [`booking.md`](../../07-judgment/booking.md) · [`ai-engineering.md`](../../07-judgment/ai-engineering.md) · [`dsa-performance.md`](../../07-judgment/dsa-performance.md) · [`database-engineering.md`](../../07-judgment/database-engineering.md) · [`enterprise-system-design.md`](../../07-judgment/enterprise-system-design.md)
- Templates: [`docs/backend/TESTING.md`](../../templates/docs/backend/TESTING.md) · [`docs/API_CONTRACT.md`](../../templates/docs/API_CONTRACT.md) · the pinned [`technologies/`](../../technologies/README.md) pack

## Sources

- OWASP, *Application Security Verification Standard (ASVS)* 5.0 and *API Security Top 10* (2023).
- Adam Wiggins, *The Twelve-Factor App* (12factor.net).
- Martin Kleppmann, *Designing Data-Intensive Applications* (2017) — transactions, consistency, idempotence.
- Michael Nygard, *Release It!* (2nd ed., 2018) — timeouts, circuit breakers, bulkheads.
