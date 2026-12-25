# Business software as a service

| | |
|--|--|
| **Vertical** | Business software as a service (team collaboration tools, vertical business software sold to many companies, developer and API platforms, analytics products) |
| **Typical sub-domains** | Tenants and workspaces, users and membership, the product's own capability, plans and subscription billing, seats and usage limits, single sign-on and provisioning, API keys and webhooks, admin console, audit log, data export |
| **Intent** | Serve many customer organisations from one system without one ever seeing, slowing or paying for another. |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| The product's own capability (what customers buy it for) | Core | Always |
| Tenancy and access control | Supporting, never thin | — (a leak ends the business) |
| Subscription billing, invoices, tax | Generic | Adopt a billing provider; build only plan logic and entitlements |
| Single sign-on and provisioning | Generic | Adopt a standards-based library or identity provider |
| Webhooks and public API | Supporting | The product is a developer platform |
| Admin console and audit log | Supporting | — |

## Core entities

- **Tenant (organisation, workspace)** — the isolation unit; every business row carries its tenant ID.
- **Membership** — a user's role in a tenant; one person may belong to several tenants with different roles.
- **Plan and entitlement** — features and limits a tenant may use, derived from its subscription; checked in code through one entitlement service, never by plan name in scattered `if` statements.
- **Subscription** — plan, seats, billing period, status (`trialing`, `active`, `past_due`, `cancelled`), the billing provider's reference; changed only from verified provider webhooks.
- **Usage counter** — metered quantity per tenant per period, from deduplicated events.
- **API key and webhook endpoint** — keys stored hashed with a prefix for identification and scopes; endpoints with a signing secret, event types and delivery history.
- **Audit event** — tenant-visible record of security-relevant actions (sign-ins, role changes, exports, key creation).
- **Identity connection** — a tenant's SAML or OpenID Connect configuration and its verified email domains.

## Critical workflows and invariants

1. **Tenant isolation** — no query, cache key, file path, search index, queue job or export runs without the tenant scope. Enforce it in one place (a global query scope or row-level security) and test cross-tenant access for every new endpoint.
2. **Sign-up and onboarding** — creating a tenant, its first admin and its trial is one transaction; domain-based auto-join only for verified domains.
3. **Plan changes** — upgrades apply immediately with proration by the billing provider; downgrades apply at period end; going over a limit has a defined behaviour (block, warn, bill overage), written down per limit.
4. **Seats** — the seat count never drops below active members without an admin action; seat changes are billed through the provider.
5. **Webhooks out** — each event delivered at least once with a unique event ID, a timestamp and a signature; retries with backoff; endpoints that keep failing are disabled with a notice; receivers are told to deduplicate.
6. **Provisioning** — users created, updated and deactivated from the customer's identity system (SCIM) take effect immediately, including revoking sessions and API tokens.
7. **Offboarding** — tenant cancellation follows a retention schedule, a full export on request, then verified deletion; in the EU the law sets the notice, the export period and the charges ([`markets/europe/`](../../markets/europe/README.md), *Data access*).

## Compliance and security traps

- **Cross-tenant leaks** are the top risk: object IDs guessed across tenants, shared caches, background jobs without scope, search indexes mixing tenants. Threat-model every new boundary.
- **Data-processing terms** — business customers expect a data-processing agreement, a sub-processor list, a stated data region and breach notification; enterprise buyers ask for security questionnaires and independent audit reports. Plan the evidence early.
- **Single sign-on** — validate SAML signatures and audiences with a maintained library; never build XML signature checks by hand; enforce sign-on for tenants that require it, including for API tokens.
- **API keys** — show once, store hashed, scope narrowly, allow rotation and expiry, and log use.
- **Abuse of free tiers** — sign-up bots, resource mining; verify email, rate-limit, cap free usage.
- **Admin impersonation** by support staff — only with the tenant's consent where promised, time-bound, logged in the tenant's audit log.

## Scaling and concurrency bottlenecks

- **Noisy neighbours** — one big tenant slows everyone. Default: per-tenant rate limits (answer `429 Too Many Requests` with `Retry-After`), per-tenant queue fairness, and limits on export and report sizes.
- **Large tenants** — the first tenant with millions of rows; index every tenant-scoped query on `(tenant_id, …)` and paginate with keysets.
- **Usage metering** — count from events into an append-only store, aggregate per period; never increment a single hot counter row per request.
- **Isolation model** — start with a shared database and tenant ID column; move a tenant to its own schema or database only when contract, residency or load forces it ([`architecture-patterns.md`](../../07-judgment/architecture-patterns.md)).

## Never do / must do

| Never | Must |
|-------|------|
| Rely on developers remembering `where tenant_id = ?` | One enforced tenant scope plus cross-tenant tests |
| Check features by plan name across the codebase | One entitlement service fed by the subscription |
| Change subscription state from the browser | Only from verified billing-provider webhooks ([`payments.md`](../../07-judgment/payments.md)) |
| Store API keys in plain text | Hashed keys with a visible prefix, scopes and rotation |
| Send unsigned webhooks | Signed events with ID and timestamp, retries, delivery log |
| Build your own SAML validation | A maintained library and standard protocols |
| Let one tenant's job starve the queue | Per-tenant limits and fair scheduling |

## Best practices

1. **Tenancy decided on day one** — the tenant ID, the scoping mechanism and the isolation tests exist before the first feature.
2. **Self-serve first** — sign-up, invite teammates, upgrade, export and cancel without talking to sales; enterprise features (single sign-on, audit log, data region) as plan entitlements.
3. **Time to first value** — measure how long a new workspace takes to reach its first useful result and shorten it with templates and sample data clearly labelled as samples.
4. **Public API and webhooks as a product** — versioned, documented, with import packs, sandbox keys and a delivery log customers can see.
5. **Trust page and evidence** — security overview, sub-processors, data regions, status page and incident history kept current.
6. **Usage visibility** — customers see their seats, usage and limits before they hit them; no surprise overage.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Tenant scoping left to each developer | Cross-tenant data leak | Enforced global scope or row-level security plus tests |
| Plan checks scattered by plan name | Pricing changes need code changes everywhere | One entitlement service |
| Subscription state changed from the client | Free access to paid plans | Provider webhooks only |
| Unsigned or unretried webhooks | Spoofed events, lost integrations | Signatures, IDs, timestamps, retries, delivery log |
| Plain-text API keys | One database leak exposes every customer | Hashed keys with prefixes and scopes |
| One tenant's export blocks everyone | Platform-wide slowdowns | Per-tenant limits, fair queues, background exports |
| Hand-rolled SAML validation | Authentication bypass | Maintained library, standard protocols |

## Production readiness checklist

- [ ] Cross-tenant access tests on every endpoint, job, cache key and export.
- [ ] Entitlements read from one service, tested for every plan and limit.
- [ ] Billing webhooks verified, idempotent and reconciled.
- [ ] Rate limits per tenant return `429` with `Retry-After`.
- [ ] Webhook signing, retries and delivery log tested.
- [ ] Data-processing agreement, sub-processor list and data region published.
- [ ] Tenant export and verified deletion tested.

## Architecture defaults

- **Modular monolith with one relational database**, shared schema with a tenant ID on every business table and enforced scoping; a tenancy module, an entitlements module and the product's core modules.
- Adopt a billing provider, an email provider and a standards-based identity integration; build plan logic, entitlements and webhooks out.
- An outbox for outgoing webhooks and audit events.

## Kit homes

- [`api-design.md`](../../07-judgment/api-design.md) · [`api-clients.md`](../../07-judgment/api-clients.md) — public API shape and import packs.
- [`payments.md`](../../07-judgment/payments.md) — subscription webhooks and entitlements.
- [`threat-modeling.md`](../../07-judgment/threat-modeling.md) · [`database-engineering.md`](../../07-judgment/database-engineering.md).
- [`erp-enterprise/`](../erp-enterprise/README.md) — permissions and audit depth for enterprise customers.
- [`architecture-patterns/`](../../architecture-patterns/README.md) — when tenant isolation outgrows one shared database.

## Sources

| Source | Checked |
|--------|---------|
| SCIM protocol, RFC 7644 — https://www.rfc-editor.org/rfc/rfc7644 | 2026-11-30 |
| OpenID Connect Core 1.0 — https://openid.net/specs/openid-connect-core-1_0.html | 2026-11-30 |
| OASIS SAML 2.0 specifications — https://docs.oasis-open.org/security/saml/v2.0/ | 2026-11-30 |
| HTTP status 429, RFC 6585 — https://www.rfc-editor.org/rfc/rfc6585 | 2026-11-30 |
| Standard Webhooks — https://www.standardwebhooks.com/ | 2026-11-30 |
