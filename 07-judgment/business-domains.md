# Judgment — business domains (what kind of business is this?)

Classify the product's business before you plan it. A ledger, a clinic calendar and a warehouse each hide traps that generic web craft does not mention: money that must balance, health data that must stay isolated, stock that two buyers grab at once. This guide is the **selector**: it names the domain on two axes, records the result in the product, and opens only the matching packs in [`business-domains/`](../business-domains/README.md). Never open the whole tree and never paste a pack into a product (SF-34).

Open it in **planning**, when you derive `requirements.md` from `my-project-requirements.md` ([`01-STEPS.md`](../01-STEPS.md) step 1), and again in **implementation** when a change touches an invariant the product's recorded domain names. Kit language: English only (SF-21).

Siblings: build-vs-buy per capability → [`packages.md`](packages.md). Module and boundary design → [`enterprise-system-design.md`](enterprise-system-design.md). Topology → [`system-design.md`](system-design.md), [`architecture-patterns.md`](architecture-patterns.md). Money code → [`payments.md`](payments.md). Scarce capacity → [`booking.md`](booking.md). Data integrity → [`database-engineering.md`](database-engineering.md). Law and risk → [`compliance-ethics-risk.md`](compliance-ethics-risk.md). Country laws, audience and market fit → [`markets.md`](markets.md): a vertical's regulation is checked again per launch market there.

## Two axes

Every product sits on both. Name both before you write the SRS.

### Axis 1 — strategic classification (Domain-Driven Design)

Split the product into **sub-domains** (the areas of the business it touches: catalog, checkout, scheduling, billing, notifications, identity …) and classify each one. The classification decides how much you build and how deeply you engineer it.

| Class | What it is | Build vs buy | Engineering depth |
|-------|------------|--------------|-------------------|
| **Core** | The reason the product exists; where it must beat the alternatives. Usually one, rarely three. | **Build.** Never outsource the differentiator to a package or vendor that every competitor can also buy. | Highest: a rich domain model in its own module, a ubiquitous language in `requirements.md`, invariants enforced in code and in the database, property or scenario tests, the senior seat, an ADR for every consequential choice. |
| **Supporting** | Needed to run the core, specific to this business, but not a differentiator (an admin back office, a custom report, a pricing table editor). | **Build simply**, or buy if a fit exists. | Standard: plain CRUD and the framework's conventions; no event sourcing or CQRS unless a written force demands it; normal tests. |
| **Generic** | Solved the same way across the industry (identity and sign-in, email delivery, payments processing, tax calculation, search, file storage, video transcoding). | **Buy or adopt** a maintained package or service ([`packages.md`](packages.md), [`integration-engineering.md`](integration-engineering.md)). | Thin: an adapter behind one port, contract tests at the seam, a fallback; never a home-grown version. |

Rules that follow from the table:

1. **Classification is per product, not per vertical.** Payments processing is Generic for an online shop and Core for a payment processor. A pack's "typical classification" is a starting guess you must confirm against the product's value proposition (`requirements.md` §4, §9).
2. **Name the Core in one sentence**, using the product's own words. If you cannot, ask the owner; it is a blocking question.
3. **Spend depth where it is Core.** Rigor spent on a Generic sub-domain is waste; shortcuts in the Core are the expensive kind of debt.
4. **Each sub-domain gets one module** (a bounded context) with its own words. The same word may mean different things in two modules ("order" in checkout vs in fulfilment); translate at the boundary instead of sharing one giant model.
5. **Re-classify when the business changes.** A Supporting area that becomes the selling point is promoted to Core with an ADR.

### Axis 2 — industry vertical

The vertical brings the domain's own entities, invariants, regulation and failure modes. Match the requirements against the table, then open **at most 1–3** packs. A product may span verticals (a clinic booking app is health and booking; a B2B invoicing tool is SaaS and fintech).

| Requirement signals (keywords in `my-project-requirements.md`) | Open | Do not confuse with |
|-----------------------------------------------------------------|------|---------------------|
| Wallet, balance, ledger, transfer, payout, lending, card issuing, KYC, AML, account statement, interest, settlement | [`fintech-banking/`](../business-domains/fintech-banking/README.md) | A shop that only *takes* card payments → [`payments.md`](payments.md) + `ecommerce-retail/` |
| Catalog, product variants, cart, checkout, stock, inventory, order, coupon, flash sale, point of sale, returns, refunds, marketplace sellers | [`ecommerce-retail/`](../business-domains/ecommerce-retail/README.md) | Time-slot capacity (rooms, seats) → `proptech-travel/` |
| Patient, clinic, doctor, appointment, medical record, prescription, diagnosis, lab result, insurance claim, telemedicine | [`healthtech-medical/`](../business-domains/healthtech-medical/README.md) | Generic wellness content with no health records → no health pack, but still privacy judgment |
| Shipment, parcel, warehouse, picking, fleet, driver, route, dispatch, tracking, geofence, proof of delivery, carrier | [`logistics-supply-chain/`](../business-domains/logistics-supply-chain/README.md) | A ride-hailing marketplace also needs `ecommerce-retail/` for its order and payout side |
| Company accounts, departments, employees, roles and permissions, approvals, purchase orders, payroll, HR, CRM, general ledger, audit trail, reports | [`erp-enterprise/`](../business-domains/erp-enterprise/README.md) | A self-serve subscription product sold to companies → `saas-b2b/` |
| Course, lesson, student, teacher, enrolment, quiz, exam, grade, certificate, progress, live class, cohort | [`edtech/`](../business-domains/edtech/README.md) | A content site without assessment or records → no edtech pack |
| Live stream, video on demand, channel, broadcast, real-time feed, usage metering, data plan, call records, subscriber, low latency | [`telecom-media/`](../business-domains/telecom-media/README.md) | A course video player → `edtech/` first |
| Property, listing, unit, rent, lease, room, hotel, flight, tour, availability calendar, rate plan, channel sync, check-in | [`proptech-travel/`](../business-domains/proptech-travel/README.md) | Any reserved capacity also runs [`booking.md`](booking.md), always |
| Workspace, organisation, tenant, seats, plan, trial, admin console, single sign-on, API keys, webhooks, integrations, usage limits | [`saas-b2b/`](../business-domains/saas-b2b/README.md) | An internal tool for one company → `erp-enterprise/` |

**No match?** Record the vertical as "none of the packs" in the product, classify the sub-domains anyway (Axis 1 always applies), and run the generic judgment guides. If a new vertical keeps recurring across products, add a pack upstream from [`business-domains/_pack-template/`](../business-domains/_pack-template/README.md).

## Selection procedure (mandatory in planning)

1. **Read** `my-project-requirements.md` whole, then list the nouns the owner uses for things the product stores and the verbs for what users do.
2. **Sub-domains** — group those nouns and verbs into 3–8 sub-domains.
3. **Classify** each as Core, Supporting or Generic with a one-line reason (Axis 1).
4. **Vertical** — match the signals against the table above; pick 1–3 packs (Axis 2).
5. **Open** only those packs. Take from each: the entities that belong in the product's data model, the invariants that become `Rule:` lines and FR/NFR rows, the regulations that become COMPLIANCE rows, the traps that become SECURITY rows and tests, the best practices that shape the PRD and SRS, the common mistakes that become tests or review items, and the production readiness checklist that becomes the actor's integration-test evidence.
6. **Record** the result in the product (block below). Missing facts that change the design (which market, which regulator, whether money is held) are blocking questions, asked once with a recommended default.
7. **Hand off** — the stack choice ([`stack-selection.md`](stack-selection.md)) reads the classification: a Core ledger argues for a relational store with real transactions; a Generic identity need argues for an adopted provider.

## Record it in the product

Write the classification as the **Domain** line in `requirements.md` § 1 and, when it shapes architecture, as an entry in the product's `docs/DECISIONS.md`:

```text
Business domain decision
Verticals:      <pack names, or "none of the packs">
Core:           <sub-domain> — <one sentence: why it differentiates>
Supporting:     <sub-domains> — build simply
Generic:        <sub-domains> — adopt <package or service class>
Domain rules:   <the invariants and regulations taken from the packs, with their new IDs (Rule:, FR, NFR, COMPLIANCE, SECURITY)>
Open questions: <blocking facts, or none>
```

Packs are read, distilled into the product's own documents with their own IDs, and closed. The product never links a pack as its requirement; the product's documents are the truth.

## Adopt

| Idea | Lands in |
|------|----------|
| Two-axis classification before the SRS | `requirements.md` § 1 · product DECISIONS |
| Core gets depth; Generic gets adopted | SRS architecture · [`packages.md`](packages.md) |
| One module per sub-domain, words translated at the boundary | FE/BE `ARCHITECTURE.md` · [`enterprise-system-design.md`](enterprise-system-design.md) |
| Domain invariants as `Rule:` lines with tests | `requirements.md` · backend TESTING |
| Domain regulation as COMPLIANCE rows, verified on official pages | Product `docs/COMPLIANCE.md` |

## Forbid

| Do not | Why |
|--------|-----|
| Open every pack "to be safe" | Load little; packs for other verticals add noise and false rules |
| Copy a pack's lists into the product unchanged | The product's own documents own its rules (SF-22 pattern); irrelevant rows become fake requirements |
| Treat a pack's typical classification as the answer | Classification follows this product's value proposition |
| Build a Generic sub-domain from scratch | Cost without advantage; security debt |
| Hand the Core to a vendor | The differentiator becomes something every competitor can buy |
| State a law's details from a pack as fact | Packs name the regime; the agent verifies current text on the official page and marks legal output as a draft for a qualified professional |
| Event sourcing, CQRS or microservices because the vertical "usually" has them | Patterns must be earned by a written force ([`architecture-patterns.md`](architecture-patterns.md)) |

## Confusion pairs

| Pair | Ask |
|------|-----|
| Core vs Supporting | Would a customer choose this product *because of* it? Yes → Core |
| Supporting vs Generic | Does every company solve it the same way? Yes → Generic |
| Fintech vs payments | Does the product hold or move money as its business, or only charge for its own goods? |
| ERP vs SaaS B2B | One organisation's internal system, or one product sold to many organisations? |
| E-commerce vs booking | Is the scarce thing a unit of stock, or a unit of time? |

## Worked scenarios

### 1) Clinic appointment app

```text
Verticals:      healthtech-medical, proptech-travel (calendar side) + booking.md
Core:           scheduling — fills doctors' calendars with fewer no-shows
Supporting:     clinic admin, reminders content
Generic:        identity, SMS and email, payments
Domain rules:   patient data isolated per clinic; access logged; no double-booked slot
```

### 2) B2B expense tool

```text
Verticals:      saas-b2b, fintech-banking (ledger side)
Core:           policy engine — approves spend by company rules
Supporting:     reports, receipt inbox
Generic:        single sign-on, OCR, card processing
Domain rules:   tenant isolation on every query; amounts in integer minor units; append-only approval trail
```

### 3) Neighbourhood bakery shop

```text
Verticals:      ecommerce-retail
Core:           same-day pre-order flow
Supporting:     catalog admin
Generic:        payments, email, maps
Domain rules:   stock reserved at checkout and released on timeout
```

## Day workflow hook

When a day's change touches a domain invariant (a balance, a stock count, a patient record, a tenant boundary), re-open the product's recorded pack for that vertical and check the change against its **Never do / must do** list before review. A surprising domain mistake → learning-from-mistakes + [`06-LESSONS.md`](../06-LESSONS.md) when professionalism rises.

## Sources

| Source | Checked |
|--------|---------|
| Eric Evans, *Domain-Driven Design Reference* — https://www.domainlanguage.com/ddd/reference/ | 2026-11-30 |
| Core, supporting and generic subdomains — https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis | 2026-11-30 |
| Bounded context — https://martinfowler.com/bliki/BoundedContext.html | 2026-11-30 |
