# Multi-tenant HRMS SaaS

| | |
|--|--|
| **Kind of project** | Build (or heavily extend) a multi-tenant Human Resource Management SaaS: employees, attendance, leave, payroll, recruitment, admin/employee login, company tenancy, and subscription plans |
| **Typical stack asked for** | Full stack — React or Angular (sometimes AngularJS tags), Node.js and/or PHP, PostgreSQL or MySQL, multi-tenant SaaS, APIs, security |
| **Last checked** | 2026-12-05 — verify payroll/statutory rules per country and Freelancer fees before quoting |

Open only after [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) classifies a listing as this kind. Domain depth lives in [`saas-b2b/`](../../../business-domains/saas-b2b/README.md) and [`erp-enterprise/`](../../../business-domains/erp-enterprise/README.md) — this pack holds only freelance-specific scoping, estimates and bid craft.

## What clients ask for

- A **full HRMS module list** (employees, attendance, leave, payroll, recruitment, reports/dashboard, dual login, multi-company) sold as **SaaS** with custom and all-in-one **subscriptions**.
- Proof of prior **HRMS/ERP**, **payroll/attendance**, and **multi-tenant** work, plus a live demo or portfolio, proposed stack, approach and cost.
- Variants: greenfield SaaS; clone an existing product; India- or GCC-first statutory payroll; "long-term relationship" after a tiny fixed card; FE tags that conflict (React **or** Angular **and** AngularJS/PHP).

## Listings seen

| Date | Platform | Type | Budget band | Duration band | Stack | Outcome |
|------|----------|------|-------------|---------------|-------|---------|
| 2026 | Freelancer.com | Fixed | Very low hundreds of local currency (far below a real HRMS build) | Unstated / "long-term" implied | Full stack, React/Angular, Node, SQL, multi-tenant | Harvest only — skip (budget) |

## What the client actually needs

- **The real product is a tenant-isolated HR system with country-correct pay**, not nine screens. Isolation, entitlements, audit, and payroll correctness decide whether the product is shippable ([`saas-b2b/`](../../../business-domains/saas-b2b/README.md), [`erp-enterprise/`](../../../business-domains/erp-enterprise/README.md)).
- **The one risk that decides success:** accepting a **whole-platform** bid against a **toy fixed budget**. A serious first ship is a **narrow vertical slice** (tenancy + auth + employees + one of leave/attendance) with payroll deferred to a **named country + provider**, not a hand-rolled tax engine. Bidding the full list at marketplace-minimum rates either fails delivery or produces unsafe software (wrong pay, cross-tenant leaks).

## Questions to ask before quoting

1. **Which country's payroll and leave statutes** are in scope for milestone 1? — each country is a product; DIY tax rules are a never ([`erp-enterprise/`](../../../business-domains/erp-enterprise/README.md)).
2. Wireframes / existing HRMS to match, or design from the module list? — design effort is separate from engineering.
3. React **or** Angular (ignore contradictory legacy tags unless the client confirms)? — one FE stack.
4. Node, PHP/Laravel, or both owners? — one backend runtime for the first milestones.
5. Isolation model expected today: shared DB + `tenant_id`, schema-per-tenant, or DB-per-tenant? — default shared + enforced scope ([`saas-b2b/`](../../../business-domains/saas-b2b/README.md)).
6. Which **three modules** must work end-to-end in the **first Milestone** vs later? — forces a real scope against the card budget.
7. Subscription billing: which provider (or manual plans only for MVP)? — entitlements vs full billing ([`payments.md`](../../../07-judgment/payments.md)).
8. Where will salary, bank and ID data live (region), and who is the data controller? — [`data-protection.md`](../../../07-judgment/data-protection.md).

## Estimate and plan

First estimate — one senior full-stack engineer with AI assistance, **milestone 1 only** (multi-tenant shell + auth + employee CRUD + one of leave **or** attendance + basic admin dashboard + entitlement stub). Calibrate after delivery. **Not** a quote for payroll-complete SaaS.

| Step | Delivers | Effort |
|------|----------|--------|
| 0. Written scope | Module cut for M1; country; stack lock; acceptance list; budget reality check | 0.5–1 day |
| 1. Tenancy + auth | Tenant model, global query scope, admin/employee roles, cross-tenant tests | 3–5 days |
| 2. Employees | Org units, employee profiles, sensitive-field authz, audit on writes | 3–5 days |
| 3. Leave **or** attendance | One complete workflow with approvals and reports stub | 4–7 days |
| 4. Subscription stub | Plans/entitlements in code; billing provider optional later | 2–3 days |
| 5. Hardening | Rate limits per tenant, export gates, backup/restore drill notes | 2–3 days |

**Milestone 1 ≈ 3–5 weeks.** Adding recruitment + full reports + **production payroll for one country** (via a provider) is typically **another 4–8+ weeks**. A marketplace card in the **very low hundreds** of local currency cannot buy that product — skip or renegotiate scope and Milestones ([`../../platforms/freelancer/`](../../platforms/freelancer/README.md)).

## Ready building blocks

- **Tenant scope + cross-tenant test harness** — one global scope or RLS; fail CI if an endpoint lacks it ([`saas-b2b/`](../../../business-domains/saas-b2b/README.md), [`data-protection.md`](../../../07-judgment/data-protection.md)).
- **Entitlement service** — feature flags/limits by plan, never scattered plan-name checks.
- **HR document lifecycle** — draft → submitted → approved for leave (and later payroll runs) with no self-approval ([`erp-enterprise/`](../../../business-domains/erp-enterprise/README.md)).
- **Payroll adapter boundary** — interface for calculate/approve/pay; implement with a maintained provider per country, not custom tax tables.
- **Stack packs** as chosen: [`technologies/`](../../../technologies/README.md) (React/Angular/Node/PHP/Laravel/PostgreSQL), [`api-design.md`](../../../07-judgment/api-design.md), [`database-engineering.md`](../../../07-judgment/database-engineering.md).

## Best practices

1. **Cut modules before coding** — nine modules on a tiny card is a no-bid; write the M1 cut in the proposal.
2. **Tenancy before features** — first merge includes isolation tests.
3. **One country for pay** — name it; adopt a provider; expand later.
4. **Sensitive fields are server policy** — salaries and bank details never "hidden in the UI only."
5. **Price from Freelancer net** after fees when the listing is on that platform.

## Common mistakes

- **Bidding the full HRMS for a token budget** — undeliverable or unsafe → skip or Milestone a thin slice with written exclusions.
- **Building payroll/tax rules in-house** — wrong pay, fines → provider per country.
- **Tenant ID only when the developer remembers** — cross-company data leak → enforced scope + tests.
- **Promising every FE tag on the card** — thrash → lock one FE and one BE.
- **Starting unpaid before a funded Milestone** — fee and dispute risk → [`../../platforms/freelancer/`](../../platforms/freelancer/README.md).

## Acceptance checklist

- [ ] Written M1 module list; out-of-scope modules named (including payroll country if deferred).
- [ ] Cross-tenant access tests pass for every M1 endpoint, job and export.
- [ ] Admin and employee login with role checks on the server.
- [ ] Employee (and chosen leave/attendance) flows match the acceptance list the client signed.
- [ ] No production payroll calculations unless a country + provider path was accepted and tested.
- [ ] Plan/entitlement stub blocks a feature the free plan must not have (if subscriptions are in M1).
- [ ] Funded Freelancer Milestone(s) cover M1 before substantial work (marketplace jobs).

## Proposal angle

- **Opening:** they need a **tenant-safe HR core for one country**, not nine modules painted in a week — the risk is cross-company leaks and wrong pay, not "knowing React."
- **Free deliverable:** a one-page M1 cut (in/out modules, country, stack) plus three clarifying questions — after hire, a short tenancy threat note; never off-platform contact.
- **Proof:** live multi-tenant or HR/ERP demos you can honestly claim; do not invent HRMS logos.
- **Price:** Milestone 1 weeks × rate, **net of platform fees**; full payroll SaaS as later Milestones with a realistic total — if the card cannot fund M1, say so and skip.

## Kit homes

- [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) — listing → bid → delivery → harvest.
- [`freelance/platforms/freelancer/`](../../platforms/freelancer/README.md) — when the listing is on Freelancer.com.
- [`business-domains/saas-b2b/`](../../../business-domains/saas-b2b/README.md) — tenancy, plans, entitlements.
- [`business-domains/erp-enterprise/`](../../../business-domains/erp-enterprise/README.md) — HR/payroll invariants, never DIY tax.
- [`07-judgment/data-protection.md`](../../../07-judgment/data-protection.md), [`enterprise-system-design.md`](../../../07-judgment/enterprise-system-design.md), [`payments.md`](../../../07-judgment/payments.md), [`payment-gateways.md`](../../../07-judgment/payment-gateways.md).
- [`07-judgment/compliance-ethics-risk.md`](../../../07-judgment/compliance-ethics-risk.md) — skip unsafe under-scoped bids.

## Sources

| Source | Checked |
|--------|---------|
| Anonymised intake from one Freelancer.com full-stack listing (multi-tenant HRMS SaaS module list; very low fixed budget; React/Angular/Node/SQL tags). Listing URL and identities withheld (SF-40) | 2026-12-05 |
| [`business-domains/saas-b2b/`](../../../business-domains/saas-b2b/README.md), [`business-domains/erp-enterprise/`](../../../business-domains/erp-enterprise/README.md) | 2026-12-05 |
| [`freelance/platforms/freelancer/`](../../platforms/freelancer/README.md) — fee and Milestone rules | 2026-12-05 |
| [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) — harvest and anonymity rules | 2026-12-05 |
