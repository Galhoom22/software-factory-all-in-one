# Business domains library

On-demand reference for **industry verticals**: the entities, invariants, regulation, concurrency hot spots and engineering rules each kind of business brings. Prose is original, **English only** (SF-21) and **forever-generic**: no company, brand or product names; examples use generic roles ("digital wallet", "online marketplace", "ride-hailing platform").

## How to load

1. Open [`07-judgment/business-domains.md`](../07-judgment/business-domains.md) first. It classifies the product's sub-domains (Core / Supporting / Generic) and picks the verticals.
2. Open **at most 1–3** packs it names.
3. Distil what applies into the product's own documents with the product's own IDs; never paste or link a pack as a requirement (SF-34).

Siblings: [`system-design/`](../system-design/README.md) (scale building blocks) · [`architecture-patterns/`](../architecture-patterns/README.md) (named cloud patterns) · [`design-patterns/`](../design-patterns/README.md) (in-process shapes) · [`company/`](../company/README.md) (how each job works).

## Index

| Pack | Vertical | Intent |
|------|----------|--------|
| [`fintech-banking/`](fintech-banking/README.md) | Fintech and banking | Money is a balanced, append-only ledger moved by idempotent, reconciled operations under KYC, AML and card-data rules. |
| [`ecommerce-retail/`](ecommerce-retail/README.md) | E-commerce and retail | Sell stock that never goes negative, at a price frozen at checkout, through orders whose returns and refunds reconcile. |
| [`healthtech-medical/`](healthtech-medical/README.md) | Health and medical | Keep health data isolated, minimal and audited, and keep clinical workflows safe when the software is wrong or offline. |
| [`logistics-supply-chain/`](logistics-supply-chain/README.md) | Logistics and supply chain | Track physical things through explicit states with location events that arrive late, duplicated and out of order. |
| [`erp-enterprise/`](erp-enterprise/README.md) | ERP and enterprise systems | Run one organisation's records with strict permissions, approvals, period-locked accounting and a trail auditors trust. |
| [`edtech/`](edtech/README.md) | Education technology | Deliver learning, assess it fairly and record progress truthfully, with extra care for minors' data. |
| [`telecom-media/`](telecom-media/README.md) | Telecom and media | Deliver high-volume streams and feeds at low latency and meter usage exactly once for billing. |
| [`proptech-travel/`](proptech-travel/README.md) | Property and travel | Sell time-bound inventory from calendars that are synchronised with outside channels without double-booking. |
| [`saas-b2b/`](saas-b2b/README.md) | Business software as a service | Serve many customer organisations from one system without one ever seeing, slowing or paying for another. |

**Count:** 9 packs.

## Applying a pack

Each pack is **one file**: a typical classification, core entities, critical workflows and invariants, compliance and security traps, scaling and concurrency bottlenecks, a never-do / must-do table, best practices, common mistakes (each with its cost and prevention), a production readiness checklist, architecture defaults, the kit homes it relies on, and sources. What every pack shares lives here once.

1. **Confirm the classification** against this product's value proposition; the pack's table is a starting guess.
2. **Model the entities** the product actually stores; skip the rest. Watch the field the pack flags as easy to get wrong.
3. **Turn each invariant you keep into a `Rule:` line** in `requirements.md` and a test the backend owner writes.
4. **Turn each regulation into a COMPLIANCE row** only after reading the current official text for the product's markets. Packs name regimes; they are not legal advice, and laws change.
5. **Turn each trap into a SECURITY row** with an owner, and each bottleneck into an NFR with a number when load is known.
6. **Plan the best practices that fit** the product into its PRD, SRS and design; skipping one is a recorded choice, not an omission.
7. **Turn each common mistake into a prevention** the product actually carries: a test, a rule, a review item or a SECURITY row.
8. **Copy the production readiness checklist** into the product's actor integration-test evidence; an actor in this vertical has not passed its integration test, and does not go to production, until every item that applies is checked with evidence.
9. **Keep the architecture default** unless a written force rejects it; record any departure as an ADR.

**Common misuse:** treating every line as mandatory scope, importing another vertical's rules, quoting a law from memory, adding microservices because the vertical is "big".

**Review checklist:** classification recorded with reasons · only matching packs opened · each kept invariant has a test · each regulation verified with a date · no brand or company names in the product's copy of the rules.
