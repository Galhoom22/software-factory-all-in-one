# Logistics and supply chain

| | |
|--|--|
| **Vertical** | Logistics and supply chain (parcel delivery, last-mile and on-demand delivery, ride-hailing platforms, freight, warehouse management, fleet management) |
| **Typical sub-domains** | Shipments and orders, warehouse (receiving, put-away, picking, packing), dispatch and routing, fleet and drivers, live tracking, proof of delivery, carrier integrations, billing |
| **Intent** | Track physical things through explicit states with location events that arrive late, duplicated and out of order. |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| Dispatch and matching (who takes which job) | Core | The product competes on speed or cost per delivery |
| Routing and optimisation | Core or Generic | Core if your optimisation is the edge; otherwise adopt a routing service |
| Live tracking | Supporting | Real-time visibility is the selling point |
| Warehouse operations | Core in a warehouse product | — |
| Maps, geocoding, SMS | Generic | Rarely |
| Carrier label integrations | Generic | — |

## Core entities

- **Shipment / job** — what moves, from where to where, promised window, current state; one shipment may have several **parcels** with their own labels.
- **Location** — a geocoded address with its accuracy and the source of the coordinates; addresses are messy and must be editable after geocoding.
- **Stop and route** — ordered stops for one vehicle and time window, with planned versus actual times.
- **Driver and vehicle** — capacity, skills (cold chain, hazardous goods), shift, availability, current assignment.
- **Location event** — device ID, coordinates, accuracy, **device timestamp and server receive time**, sequence number. Both times matter.
- **Warehouse bin and stock movement** — every unit's location as a ledger of movements, not a mutable field.
- **Proof of delivery** — signature, photo, one-time code or geotag with time; tied to the shipment and immutable.

## Critical workflows and invariants

1. **Shipment state machine** — for example `created → assigned → picked_up → in_transit → out_for_delivery → delivered`, with `failed_attempt`, `returned` and `cancelled`. Transitions are guarded (no `delivered` before `picked_up`); each one stores actor, time and location.
2. **Assignment** — a job is assigned to one driver at a time; offers expire; accepting is an atomic compare-and-set on the job's state.
3. **Out-of-order events** — order by a monotonic sequence number within each device session (device clocks jump), keep the device time only as a reported value, write down the cross-device policy (usually server receive time, with no claim of a global order), drop duplicates by event ID, and never move a state backwards because a late event arrived.
4. **Geofencing** — arrival and departure are derived with hysteresis (a radius plus a dwell time) so GPS jitter does not flap the state.
5. **Proof of delivery** — required evidence is defined per shipment type; delivery without it is not `delivered`.
6. **Warehouse moves** — every pick and put-away scans both the item and the bin; stock moves only through movement records that sum to the bin's quantity.

## Compliance and security traps

- **Driver location is personal data** — collect only during shifts or active jobs, state the purpose, set retention, and let drivers see what is collected. Verify the employment and privacy rules of each market; in the EU they also limit automated decisions about couriers and drivers ([`markets/europe/`](../../markets/europe/README.md), *Platform work*).
- **Recipient privacy** — share a live map with the recipient only for their own delivery, for a limited window, through an unguessable link that expires.
- **Proof photos** — may capture people and homes; restrict access and retention.
- **Regulated goods** — hazardous materials, pharmaceuticals, alcohol and age-restricted items need checks at handover; model them as shipment attributes with required evidence.
- **Customs and cross-border** — declarations and duties belong to a carrier or customs broker integration, not hand-built rules. Small parcels are no longer duty-free in the EU and the United States: the shop needs the duty before the customer pays ([`markets/`](../../markets/README.md)).
- **Spoofed devices** — fake GPS apps; compare speed and jumps, flag impossible movement.

## Scaling and concurrency bottlenecks

- **Location ingest** — thousands of devices every few seconds. Default: accept events into a queue or stream, write the latest position to a fast store, and keep history in an append-only table partitioned by time; do not update one row per device in the main database on every ping.
- **Fan-out to watchers** — dispatch screens and recipient maps; push the latest position over WebSocket or server-sent events at a throttled rate, not every raw ping.
- **Nearest-driver queries** — use a spatial index (geohash or the database's spatial extension), never a full scan with distance math.
- **Route optimisation** — expensive; run as a background job with a time limit and a fallback plan.
- **Peak dispatch** — many jobs and drivers at once; the assignment step is the single serialised point, so keep it small and fast.

## Never do / must do

| Never | Must |
|-------|------|
| Trust event arrival order | Order by the sequence number within each device session, never by the device clock; deduplicate by event ID |
| Let a late event move a shipment backwards | Guarded, forward-only transitions with explicit exceptions |
| Store only the latest position | Latest in a fast store, history append-only with retention |
| Track drivers off shift | Collect only for an active shift or job, with stated retention |
| Mark delivered without the required proof | Evidence rules per shipment type |
| Compute distances against every driver on each request | A spatial index and a bounded search radius |

## Best practices

1. **Write the state machine first** — every shipment and job state, the allowed transitions, who may trigger each and what evidence it needs; screens and APIs follow it.
2. **Design for bad connectivity** — the driver app queues scans, photos and status changes offline and syncs idempotently; the server accepts them with device times.
3. **Exceptions are first-class** — failed attempts, wrong addresses, damaged goods and refusals have their own states, reasons and next actions, not free-text notes.
4. **Measure promise accuracy** — promised versus actual delivery time, first-attempt success rate, dwell times; these numbers drive routing and staffing.
5. **Simulate before launch** — replay a day of jobs and recorded location traces against dispatch and geofencing to tune radii, offers and timeouts.
6. **Address quality** — validate and geocode at entry, let customers drop a pin and add notes, keep corrections so the next delivery starts better.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Location pings written straight into the main database | Database melts at fleet scale | Queue plus fast latest-position store plus partitioned history |
| Processing events in arrival order | Shipments jump backwards, wrong delivered times | Sequence number per device session, and deduplication |
| Two drivers accept the same job | Wasted trips, angry customers | Atomic compare-and-set on accept |
| Geofence without dwell time | Arrival and departure flapping, false notifications | Radius plus dwell hysteresis |
| Tracking drivers outside shifts | Privacy complaints and legal risk | Collection only during active shifts or jobs |
| Free-text failure reasons | No analytics, no automation of next steps | Coded exception reasons with defined follow-ups |

## Production readiness checklist

- [ ] State machine documented and enforced with transition tests.
- [ ] Offline sync test: queued scans and photos arrive once, in the right order.
- [ ] Location ingest load test at expected fleet size times peak frequency.
- [ ] Assignment race test: one job, many simultaneous accepts, one winner.
- [ ] Driver location retention and purpose recorded in COMPLIANCE.
- [ ] Recipient tracking links expire and expose only their own delivery.

## Architecture defaults

- **Modular monolith with one relational database** (with its spatial extension when available) for shipments, assignments and warehouse; a queue in front of location ingest; a cache or key-value store for latest positions.
- Real-time updates through the framework's broadcasting feature before any custom socket service.
- Maps, routing and carriers behind adapters with sandboxes ([`integration-engineering.md`](../../07-judgment/integration-engineering.md)).

## Kit homes

- [`system-design/asynchronism/`](../../system-design/asynchronism/README.md) · [`system-design/consistency-models/`](../../system-design/consistency-models/README.md) · [`system-design/caching/`](../../system-design/caching/README.md).
- [`database-engineering.md`](../../07-judgment/database-engineering.md) — partitioned history, compare-and-set assignment.
- [`ecommerce-retail/`](../ecommerce-retail/README.md) — the order and payout side of delivery marketplaces.

## Sources

| Source | Checked |
|--------|---------|
| GeoJSON format, RFC 7946 — https://www.rfc-editor.org/rfc/rfc7946 | 2026-11-30 |
| GS1 standards (shipping labels, serial shipping container codes) — https://www.gs1.org/standards | Not fetched (site refused the check); verify before relying |
