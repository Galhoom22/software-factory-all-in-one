# E-commerce and retail

| | |
|--|--|
| **Vertical** | E-commerce and retail (online shops, online marketplaces, grocery and food ordering, point of sale, omnichannel retail) |
| **Typical sub-domains** | Catalog, pricing and promotions, inventory, cart and checkout, orders, fulfilment, returns and refunds, sellers and payouts, point of sale, customer accounts |
| **Intent** | Sell stock that never goes negative, at a price frozen at checkout, through orders whose returns and refunds reconcile. |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| Checkout and order flow | Core | Always the revenue path; the product competes on conversion |
| Catalog and search | Supporting | Discovery or curation is the selling point |
| Pricing and promotions | Supporting | Dynamic pricing or loyalty is the selling point |
| Inventory | Supporting | Real-time multi-location stock is the promise (same-day, click and collect) |
| Payments, tax calculation, shipping labels | Generic | Rarely; adopt providers |
| Seller onboarding and payouts | Core in a marketplace | The product is a marketplace |

## Core entities

- **Product and variant (SKU)** — the variant, not the product, is what has stock, price and barcode. Model size and colour as variant attributes from day one.
- **Price** — amount in integer minor units, currency, validity window, the market it applies to; tax-inclusive or exclusive written explicitly.
- **Stock level** — per variant **per location**: on hand, reserved, available (on hand minus reserved). Never one global number.
- **Reservation** — stock held for a cart or order with an expiry; released on timeout, cancellation or payment failure.
- **Cart** — mutable, cheap, may be anonymous; prices on it are a preview.
- **Order** — immutable snapshot taken at checkout: lines with the price, discount, tax and shipping **as charged**, the addresses, the payment reference. Never recompute an order from today's catalog.
- **Return / refund** — references order lines, quantities, the reason, the refund amount and method, and whether stock goes back to sellable.
- **Seller and payout** (marketplaces) — commission rules, balance owed, payout schedule, held funds for disputes.

## Critical workflows and invariants

1. **Checkout** — validate cart → recheck price and availability → reserve stock → create order `pending_payment` → hosted payment → on verified payment webhook mark `paid` and convert the reservation to an allocation. Available stock never drops below zero.
2. **Order lifecycle** — `pending_payment → paid → fulfilling → shipped → delivered`, with `cancelled` and `returned` branches guarded by allowed transitions; every transition is logged with actor and time.
3. **Reservation expiry** — an unpaid order releases its stock after a fixed window; a late payment for a released order is refunded or re-reserved by rule, never silently over-sold.
4. **Promotions** — eligibility evaluated once at checkout and frozen on the order; usage limits (per code, per customer) enforced atomically.
5. **Returns and refunds** — refund total for an order never exceeds what was captured; partial refunds are line-level; restocking is a separate decision from refunding.
6. **Point of sale** — offline mode queues sales with local IDs and syncs idempotently; stock conflicts after sync become reviewable exceptions.

## Compliance and security traps

- **Card data** — hosted checkout by default, tokenised fields only with a recorded decision; the product never touches full card numbers (PCI DSS scope).
- **Consumer law** — distance-selling withdrawal rights (in the EU with a withdrawal function in the shop itself: [`markets/europe/`](../../markets/europe/README.md)), clear total price before payment (taxes, shipping, fees), honest discount reference prices, cancellation and refund timelines. They differ by market; verify each launch market's official text.
- **Product data the law asks for** — in the EU every offer names the maker and a responsible person with their addresses, and shows the identifier and the warnings: catalog fields from the first day, not a later migration ([`markets/europe/`](../../markets/europe/README.md), *Goods sold online*).
- **Tax** — the rate depends on product type, seller and buyer location; adopt a tax service or a maintained table, and store the tax charged per line. Goods that cross a border owe customs duty as well, small parcels included: show it before payment.
- **Fraud and abuse** — card testing on checkout (rate-limit and bot-check payment attempts), promo-code abuse, fake returns, account takeover with saved addresses.
- **Marketplace duties** — seller identity verification and transparency rules in some markets; payouts may need a licensed payments partner.
- **Price and stock manipulation** — never accept a price, discount or total from the client.

## Scaling and concurrency bottlenecks

- **Flash sales** — thousands of buyers on one SKU. Default: an atomic conditional decrement (`UPDATE … SET reserved = reserved + n WHERE available >= n`) or a single-writer queue per hot SKU; a waiting room in front of checkout when the event is planned. Never read-then-write.
- **Catalog reads** — heavy and cacheable; cache product pages and search results, invalidate on change, keep stock and price out of long caches.
- **Search** — a search engine fed from the catalog by events, not queries against the orders database.
- **Order spikes** — make the post-payment steps (email, fulfilment, analytics) asynchronous behind an outbox.

## Never do / must do

| Never | Must |
|-------|------|
| Check stock in one request and decrement in another | One atomic conditional update or a locked row |
| Recalculate a past order from current prices | Snapshot every charged amount on the order |
| Mark an order paid from the browser redirect | Mark paid only from a verified provider webhook ([`payments.md`](../../07-judgment/payments.md)) |
| Keep stock as one number for all locations | Stock per variant per location, with reserved and available |
| Let a refund exceed the captured amount | Lock the order (or atomically reserve the refundable amount) before summing its refunds, and test two concurrent partial refunds |
| Show "only 2 left" or countdowns that are not true | Real stock and real deadlines only |

## Best practices

1. **Model variants, locations and channels before screens** — stock per variant per location, prices per market and channel; retrofitting these later rewrites checkout.
2. **Make checkout boring and fast** — guest checkout, saved addresses for returning users, the full price before the payment step, few fields, clear errors; measure drop-off per step.
3. **Load-test the hot path** — add-to-cart, reserve and pay for one SKU with many parallel buyers; the test asserts zero oversells.
4. **Event-driven side effects** — order placed, paid, shipped and refunded are events from an outbox; emails, fulfilment, search and analytics consume them.
5. **Search that understands the catalog** — synonyms, typo tolerance, filters from variant attributes, and in every interface language the product ships.
6. **Returns designed as a flow**, not an exception: reasons, labels, inspection, restock decision, refund to the original method.
7. **Product data quality** — required attributes, image rules and a review step for new listings; bad data is the top cause of poor search and returns.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Read-then-write stock decrement | Oversold flash sales, cancelled orders, angry buyers | Atomic conditional update; load test with parallel buyers |
| Orders that reference live product prices | Past invoices change when the catalog changes | Snapshot every charged amount on the order |
| Order marked paid on the browser redirect | Unpaid orders shipped; payments lost on closed tabs | Paid only from verified webhooks |
| Reservations that never expire | Phantom out-of-stock items | Time-to-live and a sweeper job |
| Promo codes checked but not counted atomically | Single-use codes used hundreds of times | Atomic usage counter inside checkout |
| Tax computed with one flat rate | Wrong invoices and fines in multi-region sales | Tax service or maintained tables; tax stored per line |
| Catalog queries on the orders database | Slow storefront at peak | Search index and caches fed by events |

## Production readiness checklist

- [ ] Zero-oversell load test passes on the hottest SKU path.
- [ ] Order snapshot covers price, discount, tax, shipping and addresses.
- [ ] Payment webhooks verified, idempotent and reconciled against provider reports.
- [ ] Reservation expiry and late-payment handling tested.
- [ ] Refund totals capped by captured amounts, tested with partial refunds.
- [ ] Consumer-law items for each launch market (total price, withdrawal, refund timelines) in COMPLIANCE, verified.
- [ ] Card-testing and promo-abuse rate limits in place.

## Architecture defaults

- **Modular monolith, one relational database**: catalog, inventory, ordering, payments-adapter and fulfilment as modules; the order module owns the checkout transaction.
- Reservations with a time-to-live and a sweeper job; idempotency keys on order creation.
- A search index and a cache are the first earned additions; split services only when a module's load or team ownership forces it ([`system-design.md`](../../07-judgment/system-design.md)).

## Kit homes

- [`config-migration.md`](../../07-judgment/config-migration.md) — store **settings** between sites/environments (shipping, tax, email); never dump customers/orders/secrets.

- [`payments.md`](../../07-judgment/payments.md) · [`payment-gateways.md`](../../07-judgment/payment-gateways.md) — checkout money and provider choice.
- [`booking.md`](../../07-judgment/booking.md) — holds, recheck before commit, idempotency (the same craft applies to stock).
- [`database-engineering.md`](../../07-judgment/database-engineering.md) — conditional updates and lost updates.
- [`system-design/leaderboard-ranking/`](../../system-design/leaderboard-ranking/README.md) and [`system-design/caching/`](../../system-design/caching/README.md).

## Sources

| Source | Checked |
|--------|---------|
| PCI Security Standards Council document library — https://www.pcisecuritystandards.org/document_library/ | 2026-11-30 |
| EU Consumer Rights Directive overview (withdrawal right for online purchases) — https://commission.europa.eu/law/law-topic/consumer-protection-law/consumer-contract-law/consumer-rights-directive_en | 2026-11-30 |
| GS1 identification and barcode standards — https://www.gs1.org/standards | Not fetched (site refused the check); verify before relying |
