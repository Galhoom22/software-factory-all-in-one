# Materialized View

| | |
|--|--|
| **Family** | Data |
| **Intent** | Precompute a query-friendly view when raw storage shape is wrong for reads. |
| **Also known as** | Projection / MV |
| **WAF pillars (source map)** | Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Runtime joins/aggregations are too slow or impossible across stores.

## Naive approach and why it fails

- Compute on every read
- Denormalize ad hoc in app without refresh rules

## Solution

Maintain a stored view updated on write/events; serve reads from the view.

## Analogy

A restaurant prep board lists today’s specials so servers do not recount the walk-in each time.

## Use when

- Dashboards
- Cross-store compositions
- CQRS read side

## Avoid when

- Source shape already matches queries
- Freshness requirements beat precompute cost

## Simpler alternative first

1. SQL materialized view
2. Cache-Aside of query results

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Postgres MATVIEW; projection workers; Laravel denormalized tables — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Postgres MATVIEW; projection workers; Laravel denormalized tables — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |

## Relations

- **Confused with:** Cache-Aside · Index Table · CQRS
- **Combines with:** **CQRS** · **Event Sourcing** · **Publisher-Subscriber**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view | 2026-11-28 |
