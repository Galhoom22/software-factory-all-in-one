# Architecture and database — Northwind Desk (showcase)

Grounded in factory judgment (multi-tenancy, payments, security). Fictional. A real product would keep the lasting pin in `docs/DECISIONS.md` + `docs/ARCHITECTURE.md`.

## System shape

```text
[Browser / Admin UI — Next.js]
        |
        | HTTPS + session cookie (HttpOnly, Secure, SameSite)
        v
[API — Laravel modular monolith]
        |
        +-- Postgres (tenant-scoped rows)
        +-- Object storage (exports, invoice PDF copies metadata only)
        +-- Hosted checkout provider (Checkout + webhooks)
        +-- Mail provider (transactional)
```

- **Planning vs implementation:** UI fidelity lives in planning `project-ui/` ([`03-PROTOTYPE.md`](../../../03-PROTOTYPE.md)); production apps live in separate FE/BE repos ([`00-USAGE.md`](../../../00-USAGE.md)).
- **Patterns (earned):** modular monolith first; queue-based load leveling for webhooks/email ([`architecture-patterns`](../../../07-judgment/architecture-patterns.md) selector — open at most 1–3 packs when topology changes).

## Multi-tenancy isolation

| Rule | Must |
|------|------|
| Tenant key | Every business row carries `workspace_id` (UUID) |
| Authz | Resolve membership + role **before** query; never trust client-supplied tenant id alone |
| Queries | Default global scopes / explicit `where workspace_id = ?` on ticket, invite, audit, seat rows |
| Files | Object keys prefixed by `workspace_id/`; signed URLs short-lived |
| Fail closed | Missing membership → 404/403, not empty lists that leak existence across tenants |

## Logical ERD (Actor 1)

```text
User ||--o{ Membership }o--|| Workspace
Workspace ||--o{| Queue
Workspace ||--o{| Ticket
Ticket ||--o{| Message
Workspace ||--o{| AuditEvent
Workspace ||--|| Subscription  (provider customer/subscription ids only)
Membership }o--|| Role   (owner | admin | agent)
```

### Core tables (illustrative)

| Table | Key columns | Notes |
|-------|-------------|-------|
| `users` | `id`, `email`, `password_hash`, `locale` | No plaintext passwords |
| `workspaces` | `id`, `name`, `created_by` | Tenant root |
| `memberships` | `user_id`, `workspace_id`, `role` | Unique `(user_id, workspace_id)` |
| `queues` | `workspace_id`, `name` | |
| `tickets` | `workspace_id`, `queue_id`, `status`, `assignee_id` | Status enum: open, pending, resolved, closed |
| `messages` | `ticket_id`, `visibility` (`internal` \| `client_visible`), `body` | Actor 2 will read client_visible only |
| `subscriptions` | `workspace_id`, `provider`, `provider_sub_id`, `seat_limit`, `status` | Entitlement from webhooks |
| `audit_events` | `workspace_id`, `actor_user_id`, `action`, `payload_json` | Role/billing changes |

## Security threat model (Actor 1 slice)

Using [`07-judgment/compliance-ethics-risk.md`](../../../07-judgment/compliance-ethics-risk.md) + product SECURITY checklist pattern:

| Threat | Mitigation | Verify |
|--------|------------|--------|
| Cross-tenant ticket read | Membership check + scoped queries | Automated tests with two workspaces |
| Privilege escalation Agent→Owner | Server-side role checks on mutate routes | Forbidden cases in API tests |
| Card data on our disk | Hosted checkout only; store provider ids | Code review + architecture ADR |
| Webhook replay / forged events | Verify signatures; idempotent entitlement updates | Provider test fixtures |
| Session fixation / XSS | Secure cookies; CSP; escape ticket HTML | Security page checklist |
| Export abuse | Owner/Admin only; rate limit; audit | RBAC + rate-limit tests |

## API surface (sketch — contract-first)

Illustrative resources only; a real product writes `docs/API_CONTRACT.md` before coding:

- `POST /auth/login`, `POST /auth/logout`
- `POST /workspaces`, `GET /workspaces/{id}`
- `GET|POST /workspaces/{id}/tickets`, `GET|PATCH /tickets/{id}`
- `POST /workspaces/{id}/billing/checkout-session`
- `POST /webhooks/billing` (signature verified, idempotent)

Never invent fields outside the contract once it exists.
