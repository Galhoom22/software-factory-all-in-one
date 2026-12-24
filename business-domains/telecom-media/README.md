# Telecom and media

| | |
|--|--|
| **Vertical** | Telecom and media (video on demand, live streaming, music and podcasts, news and social feeds, mobile and internet service providers, messaging) |
| **Typical sub-domains** | Content ingest and packaging, delivery, entitlements and subscriptions, feeds and recommendations, real-time messaging, usage metering, rating and billing, subscriber management, ads |
| **Intent** | Deliver high-volume streams and feeds at low latency and meter usage exactly once for billing. |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| Content experience (catalog, discovery, recommendations, feed ranking) | Core | Almost always for media products |
| Usage metering, rating and billing | Core for service providers | The product sells usage (data, minutes, API calls) |
| Entitlements (who may watch what, where) | Supporting | Licensing windows and regions are complex |
| Transcoding, packaging, CDN | Generic | Rarely; adopt a media pipeline and a CDN |
| Real-time messaging transport | Generic | Rarely; adopt a managed pub/sub or realtime service |

## Core entities

- **Asset and rendition** — the source media and its encoded versions (bitrates, codecs, captions, audio tracks) with the packaging format (HLS or DASH).
- **Rights window** — where and when an asset may be shown (territories, dates, devices); entitlement checks read it.
- **Entitlement** — which subscriber may play which asset now, derived from plan, purchase, region and device limits.
- **Session / play event** — start, heartbeat, stop, quality changes, errors; the basis for concurrent-stream limits and analytics.
- **Feed item and subscription edge** — who follows what; items carry author, time, visibility and a ranking score.
- **Usage record (call or event detail record)** — subscriber, service, quantity, unit, start and end time, source system, **unique record ID**.
- **Rated charge and balance bucket** — the price applied to usage under the subscriber's plan, allowances consumed, overage.

## Critical workflows and invariants

1. **Ingest** — upload → validate → transcode → package → publish; each step idempotent and resumable; an asset is published only when every required rendition and caption is present.
2. **Playback** — the client requests a manifest; the server checks entitlement and rights window, returns a short-lived signed manifest or token; concurrent-stream limits are enforced with session heartbeats and expiry.
3. **Feeds** — fan-out on write for normal authors, fan-out on read for very large ones (a hybrid); deleted or hidden items are removed from every timeline promptly.
4. **Metering** — every usage record is counted exactly once: deduplicate by record ID, accept late records within a correction window, and never bill from a stream you cannot replay.
5. **Rating and billing** — usage rated against the plan valid at the time of use, not at the time of billing; an invoice run is idempotent per subscriber and period.
6. **Prepaid balances** — real-time decrement with reservations for sessions in progress, so a balance cannot go negative during a long call or stream.

## Compliance and security traps

- **Content licensing and geo-rules** — rights windows are contractual; enforce territory by a reliable signal, and log decisions for audits.
- **Lawful-interception, data-retention and number-portability duties** for telecom operators are market-specific law; they are blocking questions when the product is an operator.
- **Platform and content moderation duties** for social feeds (illegal content reports, transparency, minors' protection, removal of intimate images within 48 hours in the United States) vary by market; the [market packs](../../markets/README.md) name them, verify current law.
- **Token leakage** — playback URLs shared publicly; keep tokens short-lived, bound to the session, and watermark premium content when licences require it.
- **Account sharing** — device and concurrent-stream limits, honest messaging, no silent throttling.
- **Usage data** is personal and revealing (what someone watches, whom they call); minimise, restrict, set retention.

## Scaling and concurrency bottlenecks

- **Delivery bandwidth** — never stream from application servers; adaptive bitrate through a CDN, origin shielding, cache-friendly manifests.
- **Live latency** — choose the latency tier deliberately (standard streaming, low-latency HLS or DASH, or real-time WebRTC); each step down costs money and scale.
- **Thundering herds** — a live event start or a celebrity post; pre-warm caches, queue fan-out, rate-limit writes per author.
- **Metering throughput** — millions of records; ingest into an append-only stream or log, aggregate in windows, write rated results in batches.
- **Hot counters** (views, likes) — approximate, sharded counters merged on read; exact numbers only where money depends on them.

## Never do / must do

| Never | Must |
|-------|------|
| Serve media from the application server | CDN delivery of packaged renditions |
| Hand out permanent media URLs | Short-lived signed tokens checked against entitlement |
| Bill from counters you cannot recompute | Replayable usage records, deduplicated by ID |
| Rate usage with today's plan | The plan and price valid when the usage happened |
| Fan out a very large author's post to every follower on write | Hybrid fan-out: read-time merge for large authors |
| Count likes or views exactly in one row under load | Sharded or approximate counters; exact only for money |

## Best practices

1. **Measure the viewer experience** — time to first frame, rebuffering ratio, playback failures and end-to-end live latency per device and region; these are the product's real health numbers.
2. **Pick the latency tier per feature** — chat and auctions need real time; most live events are fine with a few seconds; cost follows the choice.
3. **Billing you can audit** — every invoice line traces back to rated records and their raw usage records; a recompute from raw data gives the same total.
4. **Graceful degradation** — lower bitrate, cached feed pages, delayed counters instead of errors when parts of the system are overloaded.
5. **Moderation and reporting built in** — report flows, review queues and takedown that reaches every timeline and cache.
6. **Plan big events** — capacity reservations with the CDN and providers, a rehearsal, and a runbook for the event window.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Streaming from application servers | Outage at the first popular event | CDN delivery of packaged renditions |
| Long-lived public playback URLs | Content shared freely; licence breaches | Short-lived signed tokens bound to sessions |
| Usage counted without deduplication | Customers billed twice; disputes | Unique record IDs and replayable usage logs |
| Exact counters on hot rows | Write contention and timeouts | Sharded or approximate counters |
| Pure fan-out on write | Celebrity posts stall the feed system | Hybrid fan-out |
| Rights windows not enforced server-side | Content shown outside licensed territories | Entitlement checks on every manifest request |

## Production readiness checklist

- [ ] CDN delivery and signed playback tokens tested across devices.
- [ ] Viewer-experience metrics dashboards and alerts in place.
- [ ] Usage-to-invoice recompute test matches billed totals.
- [ ] Load test for the largest expected live event or feed spike.
- [ ] Moderation, reporting and takedown paths tested end to end.
- [ ] Market-specific operator or platform duties recorded in COMPLIANCE and verified.

## Architecture defaults

- **Modular monolith with one relational database** for subscribers, catalog, entitlements and billing; adopt a managed media pipeline, a CDN and a managed realtime service.
- An append-only event stream for play events and usage records once volume needs it, with aggregation jobs; the billing module reads aggregates, never raw ad-hoc queries.
- Recommendation and ranking as a separate, replaceable component behind one interface.

## Kit homes

- [`system-design/activity-feed/`](../../system-design/activity-feed/README.md) · [`system-design/cdn/`](../../system-design/cdn/README.md) · [`system-design/asynchronism/`](../../system-design/asynchronism/README.md) · [`system-design/latency-vs-throughput/`](../../system-design/latency-vs-throughput/README.md).
- [`saas-b2b/`](../saas-b2b/README.md) — usage-based billing for API products.
- [`fintech-banking/`](../fintech-banking/README.md) — prepaid balances as a ledger.

## Sources

| Source | Checked |
|--------|---------|
| HTTP Live Streaming, RFC 8216 — https://www.rfc-editor.org/rfc/rfc8216 | 2026-11-30 |
| CloudEvents (event format for streams and pub/sub) — https://cloudevents.io/ | 2026-11-30 |
| Encrypted Media Extensions — https://www.w3.org/TR/encrypted-media/ | 2026-11-30 |
