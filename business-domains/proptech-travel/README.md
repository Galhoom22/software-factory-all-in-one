# Property and travel

| | |
|--|--|
| **Vertical** | Property and travel (short-term rentals, hotels, property management, long-term leasing, tours and activities, flights and travel agencies, coworking and venue booking) |
| **Typical sub-domains** | Listings and units, availability calendars, rates and dynamic pricing, reservations, channel and supplier sync, guests and tenants, payments and deposits, leases, housekeeping and maintenance, reviews |
| **Intent** | Sell time-bound inventory from calendars that are synchronised with outside channels without double-booking. |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack). This pack adds the vertical's specifics; the reservation mechanics themselves live in [`booking.md`](../../07-judgment/booking.md), which always applies.

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| Search and booking experience | Core | The product competes on finding and booking |
| Pricing (rates, rules, dynamic pricing) | Core or Supporting | Revenue management is the selling point |
| Channel and supplier synchronisation | Supporting | The product is a channel manager or aggregator |
| Property operations (housekeeping, maintenance, leases) | Supporting | The product is a property-management system |
| Payments, identity checks, maps | Generic | Rarely |

## Core entities

- **Property and unit** — the bookable thing (a room type, a specific room, an apartment, a seat on a tour); know whether you sell **specific units** or **counts of a type**.
- **Availability calendar** — per unit (or unit type) per night or time slot: available count, closed flags, minimum stay, arrival and departure restrictions.
- **Rate plan** — price per night or slot, currency, occupancy rules, inclusions, cancellation policy, validity, and the channels it is sold on.
- **Reservation** — guest, unit or type, dates as **local dates of the property** (check-in, check-out) for nightly stays, or the booked **slot** (a slot reference or a zoned start time) for timed inventory such as tours, occupancy, price breakdown and policy **snapshot**, source channel and the channel's reference, status.
- **Hold** — a temporary claim on availability during checkout, with an expiry.
- **Channel mapping** — which internal unit and rate plan corresponds to which outside listing; sync status and last successful push.
- **Lease** (long-term) — parties, term, rent schedule, deposit, renewals, notices.

## Critical workflows and invariants

1. **Book** — search → quote → hold → recheck price and availability → pay or guarantee → confirm. The same unit-night is never sold twice; the confirm step re-validates inside one transaction ([`booking.md`](../../07-judgment/booking.md)).
2. **Dates** — nights are `[check-in, check-out)`: the check-out day is free for the next arrival. Store property-local dates and the property's time zone; never convert stay dates to UTC instants.
3. **Channel sync** — your system is the source of truth for availability when it is the manager: push changes to every channel promptly, idempotently, with retries and a reconciliation pull; accept channel reservations idempotently by their reference; treat a booking that arrives for a closed date as an **overbooking incident** with a defined resolution (relocate, compensate), never a silent drop.
4. **Supplier booking** (flights, tours from outside inventory) — price and availability are re-confirmed with the supplier at booking; your confirmation waits for theirs; partial failure (paid but not ticketed) has a compensation path.
5. **Cancellation and refund** — follow the policy snapshot on the reservation, not today's policy.
6. **Leases** — rent schedules generated from the lease terms; changes are amendments with effective dates.

## Compliance and security traps

- **Price transparency** — show the full price with every mandatory fee wherever a price first appears (search results, adverts, listing), not only at checkout. In the United States this is a federal rule for short-term lodging and live-event tickets (16 CFR Part 464); taxes may be left out of that total, but are shown before the guest agrees to pay. Verify each market.
- **Package and agency rules** — selling combined travel services can make the product legally responsible as an organiser (for example under the EU Package Travel Directive, whose stricter revision, Directive (EU) 2026/1024, applies to operators from 29 March 2029); a blocking question for travel products.
- **Tourist and occupancy taxes** — per city or region, often per person per night; adopt a maintained source or configure per property with an owner.
- **Guest identity and registration** — some markets require guest registration or ID retention for hotels; others restrict ID copies. Verify locally.
- **Short-term rental licensing** — many cities require a registration number on listings; store and display it. In the EU, since 20 May 2026, a rental platform asks each host whether the unit lies in an area with registration, publishes no such listing without its number, checks numbers at random, and sends activity data to the member state every month where that area asks for it, or every quarter if it is a small or micro enterprise that stayed under a monthly average of 4,250 listings in the whole EU in the previous quarter (Regulation (EU) 2024/1028, Articles 7 and 9).
- **Payment and deposit data** — hosted payments only; security deposits as authorisation holds with clear release rules.
- **Fair housing and anti-discrimination** rules for leasing decisions; avoid automated decisions on protected attributes.

## Scaling and concurrency bottlenecks

- **Last-room races** — many guests on the final unit; atomic conditional update on the availability row, holds with time-to-live.
- **Availability search** — date-range queries across many properties; precompute availability per night, index by date and area, cache short-lived search results.
- **Channel update storms** — one rate change fans out to many channels and dates; batch updates per channel and respect each channel's rate limits.
- **Seasonal peaks** — load-test search and checkout before peak dates.

## Never do / must do

| Never | Must |
|-------|------|
| Store stay dates as UTC timestamps | Property-local dates plus the property's time zone |
| Confirm without rechecking availability and price | Recheck inside the confirm transaction |
| Fire-and-forget channel updates | Idempotent pushes, retries, reconciliation, sync status visible |
| Drop a booking that arrives for a closed date | An overbooking incident with a resolution path |
| Apply today's cancellation policy to an old reservation | The policy snapshot stored on the reservation |
| Show a nightly price that hides mandatory fees | The full price wherever a price is shown |

## Best practices

1. **One source of truth for availability** — decide which system owns each unit's calendar and make every other channel follow it.
2. **Sync health is visible** — operators see each channel's last successful push, errors and mismatches, and can trigger a full resync.
3. **Prices explained** — the quote shows nights, fees, taxes, discounts and the cancellation policy in plain words before payment, in the guest's language and currency display.
4. **Time-zone discipline** — search, quotes and confirmations in the property's local dates; reminders scheduled in the property's zone.
5. **Overbooking playbook** — a written, tested procedure (relocation, compensation, communication) because channel lag makes rare overbookings unavoidable.
6. **Great photos and accurate listings** — required attributes, honest descriptions and amenity lists; reviews only from real stays.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Stay dates stored as UTC instants | Off-by-one nights across time zones | Local dates plus the property's zone |
| Check-out day counted as occupied | Lost bookings every turnover day | Half-open night ranges `[check-in, check-out)` |
| Channel updates without retries or reconciliation | Double bookings across channels | Idempotent pushes, retries, scheduled reconciliation |
| Supplier booking confirmed before the supplier answers | Guests holding confirmations for nothing | Confirm only after supplier confirmation; compensation path |
| Today's policy applied to old reservations | Refund disputes | Policy snapshot on each reservation |
| Headline prices without mandatory fees | Consumer-law penalties and chargebacks | Full price wherever a price is shown |

## Production readiness checklist

- [ ] Last-unit race test: many parallel bookings, one confirmation.
- [ ] Time-zone and turnover-day tests on the booking calendar.
- [ ] Channel sync reconciliation job runs and reports mismatches.
- [ ] Overbooking procedure written and rehearsed.
- [ ] Taxes, licensing numbers and price-display rules for each launch market recorded and verified.

## Architecture defaults

- **Modular monolith with one relational database**: inventory and availability, pricing, reservations, channel sync and operations as modules; the reservation module owns the confirm transaction.
- Channel managers, supplier systems and calendar feeds (iCalendar) behind adapters with sandboxes and a reconciliation job ([`integration-engineering.md`](../../07-judgment/integration-engineering.md)).
- A search index or precomputed availability table before any separate search service.

## Kit homes

- [`booking.md`](../../07-judgment/booking.md) — always.
- [`payments.md`](../../07-judgment/payments.md) · [`payment-gateways.md`](../../07-judgment/payment-gateways.md).
- [`integration-engineering.md`](../../07-judgment/integration-engineering.md) — channels and suppliers.
- [`ecommerce-retail/`](../ecommerce-retail/README.md) — when physical goods are sold alongside stays.

## Sources

| Source | Checked |
|--------|---------|
| iCalendar, RFC 5545 — https://www.rfc-editor.org/rfc/rfc5545 | 2026-11-30 |
| Short-term rental Regulation (EU) 2024/1028 — https://eur-lex.europa.eu/eli/reg/2024/1028/oj/eng | 2026-12-24 |
| European Commission, the revised package travel rules — https://commission.europa.eu/news-and-media/news/package-travel-stronger-rights-travellers-and-simpler-rules-travel-industry-2026-05-28_en | 2026-12-24 |
| Directive (EU) 2026/1024, the revised package travel rules, Article 3 — https://eur-lex.europa.eu/eli/dir/2026/1024/oj/eng | 2026-12-25 |
| US rule on unfair or deceptive fees, 16 CFR Part 464 — https://www.ecfr.gov/current/title-16/part-464 | 2026-12-25 |
| EU Consumer Rights Directive overview — https://commission.europa.eu/law/law-topic/consumer-protection-law/consumer-contract-law/consumer-rights-directive_en | 2026-11-30 |

Also official, not fetched automatically (EUR-Lex returned an empty page); open it before relying on a detail: the EU Package Travel Directive (CELEX 32015L2302).
