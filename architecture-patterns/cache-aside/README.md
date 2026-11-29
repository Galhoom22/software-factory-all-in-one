# Cache-Aside

| | |
|--|--|
| **Family** | Data / performance |
| **Intent** | Load data into cache on miss; application owns read-through and invalidation. |
| **Also known as** | Lazy cache / lazy loading |
| **WAF pillars (source map)** | Reliability, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Hot reads hit the database every time; latency and cost climb.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Always query the DB; or put a cache in front with no invalidation plan.

## Solution

On read: check cache → on miss load store → populate cache. On write: update store and invalidate/update cache.

## Analogy

A librarian keeps frequently asked books on a cart; restock from the stacks when the cart misses.

## Structure

| Participant | Role |
|-------------|------|
| Client / producer | Initiates work or reads |
| Pattern components | See Mermaid — names vary by pattern |
| Downstream dependency | Service, store, bus, or legacy system |

```mermaid
flowchart LR
  Client -->|request or event| Pattern
  Pattern -->|controlled effect| Downstream
  Pattern -.->|signals / metrics| Ops[Ops observability]
```

## Use when

- Read-heavy, write-light data
- Expensive queries with stable keys
- You can define TTL/invalidation rules

## Avoid when

- Data must be strongly consistent on every read
- Working set does not fit cache
- Framework already caches the page/response safely

## Simpler alternative first

1. HTTP cache headers / CDN
2. DB materialized view
3. In-process memo for one request

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel Cache / Redis; Next.js cache; CDN for static — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel Cache / Redis; Next.js cache; CDN for static — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Materialized View (precomputed query) · Static Content Hosting
- **Combines with:** **Sharding** · **CQRS** · **Retry**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
