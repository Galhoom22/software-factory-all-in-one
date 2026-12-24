# Licensed gambling payment-gateway integration

| | |
|--|--|
| **Kind of project** | Integrate an approved payment provider into an existing online gambling / betting product (deposits, webhooks, wallet credit, refunds/reconciliation) under a real gambling licence and explicit provider approval for that business category |
| **Typical stack asked for** | PHP/Laravel or Node.js, MySQL, REST, wallets / cards / bank transfer (market-dependent; UPI means India: refuse), PayPal or other gateways tagged loosely |
| **Last checked** | 2026-12-05, India 2026-12-24 — verify licence, provider MCC policy and market law before quoting |

Open only after [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) classifies a listing as this kind. Money behaviour lives in [`payments.md`](../../../07-judgment/payments.md) and [`payment-gateways.md`](../../../07-judgment/payment-gateways.md); this pack holds freelance gates, questions and estimates for **regulated gambling** deposits only.

## What clients ask for

- Wire a **deposit UI that already lists many methods** (UPI, Google Pay, cards, net banking, bank transfer, min/max, status) to a **real** provider.
- Backend: order create, signed webhooks/callbacks, server verification, transaction IDs, **idempotency**, deposit status, refunds and reconciliation.
- Security: no wallet credit from browser redirects alone; fraud controls; secure DB handling.
- Proof of prior **gaming/gambling** and UPI/GPay work; named "gambling-compatible" providers; timeline and fixed cost.
- Variants: client already licensed + approved; client wants the developer to **find** a provider or "make methods work" without approval; crypto or informal rails (out of scope / refuse).

## Listings seen

| Date | Platform | Type | Budget band | Duration band | Stack | Outcome |
|------|----------|------|-------------|---------------|-------|---------|
| 2026 | Freelancer.com | Fixed | Low–mid thousands of local currency | Unstated | PHP/Laravel or Node, MySQL, payment APIs | Harvest only — refused today: its deposit page offered UPI, so its players are in India |

## What the client actually needs

- **The real work is a licensed money path**, not painting payment buttons. Go-live needs (1) a lawful **gambling licence** (or equivalent) for the markets served, (2) a provider that **underwrites that merchant category in writing**, and (3) webhook-first ledger credit with reconciliation ([`payments.md`](../../../07-judgment/payments.md), [`payment-gateways.md`](../../../07-judgment/payment-gateways.md) § Decision rules, rule 8).
- **The one risk that decides success:** integrating under a **wrong MCC**, fake "ordinary e-commerce" account, or unlicensed operation. That is account termination, chargebacks, fines and criminal exposure — and it is a **hard no** for this kit ([`compliance-ethics-risk.md`](../../../07-judgment/compliance-ethics-risk.md), Candor). The listing's own "no unauthorised routing or merchant-category misrepresentation" line is the bar; never bid to violate it.

## Questions to ask before quoting

**Players in India: refuse, whatever papers the client shows.** Online games with stakes are banned there since 1 May 2026, and so is processing their payments ([`markets/india/`](../../../markets/india/README.md) § Laws by area). A listing that names UPI means India.

1. **Which jurisdiction(s)** are players in, and where is the **merchant entity** registered? — market packs / "any market without a pack" ([`markets.md`](../../../07-judgment/markets.md)); many markets ban unlicensed online betting.
2. Copy of the **gambling licence** (or regulator confirmation) covering those markets? — no document → no bid.
3. **Named provider** and written confirmation that **gambling / betting MCC** is approved for this merchant? — sandbox credentials alone are not enough.
4. Does the app keep its **own wallet ledger**, or does the provider hold balances? — shapes idempotent credit and reconciliation.
5. Which **methods are actually enabled** on the approved account for launch (ignore UI labels that the provider will not process)?
6. Stack of the **existing** app (Laravel vs Node, DB, hosting) and who deploys secrets?
7. Who owns **AML/KYC** and age/geo checks — already live, or out of this Milestone?
8. Refund, chargeback and **dispute** evidence process today?

## Estimate and plan

Estimate assumes **licence + written provider approval + sandbox already in hand**. Without those, estimate is **N/A — do not bid**.

| Step | Delivers | Effort |
|------|----------|--------|
| 0. Evidence gate | Licence + MCC approval + sandbox reviewed; methods in scope written | 0.5–1 day |
| 1. Adapter + orders | Create payment/order behind one port; amounts in minor units; idempotency keys | 1–2 days |
| 2. Webhooks | Signature verify, fail closed, dedupe by event id, status machine | 1–2 days |
| 3. Wallet credit | Credit **only** after verified success; never from return URL; duplicate-safe | 1–2 days |
| 4. Refunds + recon | Refund API + daily match of provider payouts/fees to ledger | 1–2 days |
| 5. Hardening | Fraud signals the provider exposes; no card PAN on product servers; logging without secrets | 1 day |

**About 1–2 weeks** for one approved provider and the methods that account actually supports. Multi-provider, geo-routing, or building KYC/AML from zero is a separate programme. A fixed card that cannot fund the evidence gate + integration is a skip.

## Ready building blocks

- **Payments port** — create checkout, handle webhook, refund, read status ([`payment-gateways.md`](../../../07-judgment/payment-gateways.md) decision rule 7; [`integration-engineering.md`](../../../07-judgment/integration-engineering.md)).
- **Webhook-first entitlement/credit** — ([`payments.md`](../../../07-judgment/payments.md)).
- **Ledger row per attempt** — provider id, status, minor units, currency, idempotency key; forward-only status with a defined late-success recovery path.
- **Market check** — [`markets.md`](../../../07-judgment/markets.md) before naming player countries; the Egypt, Gulf and India packs mark gambling with stakes as prohibited where stated.
- **Stack packs** — Laravel/Node/MySQL as chosen ([`technologies/`](../../../technologies/README.md)).

## Best practices

1. **Evidence before code** — licence and MCC approval in the Milestone conditions.
2. **UI is not capability** — hide or disable methods the approved account cannot process.
3. **Credit only on verified webhooks** — return URL is UX only.
4. **Reconcile daily** — gambling deposits without recon are an incident waiting to happen.
5. **Refuse disguised MCC or third-party "friendly" accounts** — Candor; end the engagement.

## Common mistakes

- **Bidding to "make UPI/GPay work"** — UPI means players in India, where processing these payments is a crime → refuse.
- **Bidding without gambling underwriting elsewhere** — account kill / legal risk → evidence gate first.
- **Crediting the wallet from the success redirect** — unpaid deposits → webhook-only credit.
- **Listing every method on the deposit page as in-scope** — false promises → scope to approved methods.
- **Acting as the client's licensing consultant off the cuff** — wrong advice → point to qualified counsel; developer integrates only after approval exists.
- **Off-platform payment or fee evasion** — [`../../platforms/freelancer/`](../../platforms/freelancer/README.md).

## Acceptance checklist

- [ ] Written proof of licence (or equivalent) and provider MCC approval attached to the Milestone.
- [ ] Only approved methods enabled in production.
- [ ] Webhook signatures verified; forged and replayed events tested.
- [ ] Wallet/ledger credit is idempotent and never triggered by the browser return alone.
- [ ] Refund path and a reconciliation sample (sandbox or first live week) demonstrated.
- [ ] No card PAN/CVC on product servers; secrets only in the server secret store.
- [ ] No MCC misrepresentation or unauthorised routing in the delivered design.

## Proposal angle

- **Opening:** they need a **licensed, MCC-approved deposit rail with webhook-safe ledger credit** — the risk is integrating without underwriting (or crediting on redirect), not "knowing Laravel."
- **Free deliverable:** a one-page evidence checklist (licence, MCC letter, methods, ledger ownership) and a three-question Clarification Board post — after hire, a short webhook sequence diagram; never off-platform.
- **Proof:** prior payment integrations you can honestly show; state clearly if you have **not** shipped licensed gambling before.
- **Price:** only after evidence exists; net of Freelancer fees; skip politely if the client wants routing around category rules.

## Kit homes

- [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) — bid-or-not (law/ethics + client-controlled licences).
- [`freelance/platforms/freelancer/`](../../platforms/freelancer/README.md) — when on Freelancer.com.
- [`07-judgment/payments.md`](../../../07-judgment/payments.md), [`payment-gateways.md`](../../../07-judgment/payment-gateways.md) — webhook-first; high-risk / restricted categories.
- [`07-judgment/markets.md`](../../../07-judgment/markets.md), [`compliance-ethics-risk.md`](../../../07-judgment/compliance-ethics-risk.md) — jurisdiction and refuse illegal work.
- [`07-judgment/integration-engineering.md`](../../../07-judgment/integration-engineering.md).

## Sources

| Source | Checked |
|--------|---------|
| Anonymised intake from one Freelancer.com payment-gateway listing (existing betting deposit UI; webhook/security asks; licence and MCC-approval language). Listing URL and identities withheld (SF-40) | 2026-12-05 |
| [`07-judgment/payments.md`](../../../07-judgment/payments.md), [`payment-gateways.md`](../../../07-judgment/payment-gateways.md) | 2026-12-05 |
| [`07-judgment/markets.md`](../../../07-judgment/markets.md) — betting/gambling as market-sensitive; packs for Egypt/Gulf/US/EU | 2026-12-05 |
| [`markets/india/`](../../../markets/india/README.md) — the national ban on online money games | 2026-12-24 |
| [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) — harvest and anonymity | 2026-12-05 |
