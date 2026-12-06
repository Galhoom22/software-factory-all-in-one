# BRD / PRD summary — Northwind Desk (showcase)

Derived from [`../00-input/my-project-requirements.md`](../00-input/my-project-requirements.md). Fictional product. In a real planning repo this would expand into `docs/BRD.md` + `docs/PRD.md` from templates.

## Business goals

1. Let a **Workspace Admin** run a multi-tenant helpdesk without cross-tenant data leaks.
2. Collect revenue through **hosted subscriptions** (seats), never by storing card PANs.
3. Ship Actor 1 to **production quality** before Actor 2 (End Client) starts — actor loop, no MVP stubs.

## Non-goals (current actor)

- End Client self-service portal (Actor 2).
- On-prem, telephony CTI, reseller white-label.
- Invented social proof, fake reviews, or fabricated competitor benchmarks.

## Actors and sequencing

| Actor | Role | Status in showcase |
|-------|------|--------------------|
| Workspace Admin | Tenant owner/admin/agent staff | **In focus — complete scope** |
| End Client | External ticket author | Sequenced later |

## Compliance and market gates (judgment)

Opened via [`07-judgment/markets.md`](../../../07-judgment/markets.md) and [`07-judgment/compliance-ethics-risk.md`](../../../07-judgment/compliance-ethics-risk.md):

| Gate | Decision for pilot |
|------|--------------------|
| Launch market | United States first; record Gulf expansion as a later market check |
| Payments | Hosted checkout only ([`07-judgment/payments.md`](../../../07-judgment/payments.md)) |
| PII | Ticket content + emails are personal data — minimize, encrypt at rest, export/delete paths required |
| Fabrication | Never invent professional testimonials or upgrade pressure |
| Age | B2B adult users; no child-directed features |

Business domain: SaaS B2B via [`07-judgment/business-domains.md`](../../../07-judgment/business-domains.md) → `business-domains/saas-b2b` (multi-tenant isolation, seats, RBAC).

## Success metrics (honest)

| Metric | Target for Actor 1 “planning done” |
|--------|--------------------------------------|
| Admin screens designed | 100% of confirmed Actor 1 list — no stubs |
| Tenant isolation tests planned | Every ticket/list API scoped by `workspace_id` |
| Billing | Checkout + webhook entitlement path specified |
| Security checklist | Every Admin page passes product SECURITY “every page” items |
| Delivery | Actor 1 milestone marked only with evidence ([`02-DELIVERY.md`](../../../02-DELIVERY.md)) |

## Stack pin (illustrative for showcase)

**Recommended default for this sample:** Next.js (App Router) + Laravel API + Postgres — advised via [`07-judgment/stack-selection.md`](../../../07-judgment/stack-selection.md). A real product must re-advise from *its* requirements and record an ADR; this showcase does not claim a universal stack.
