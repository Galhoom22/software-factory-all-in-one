# Caching

| | |
|--|--|
| **Family** | Data |
| **Kind** | concept |
| **Intent** | Place caches (client, CDN, server, DB, app) to cut latency and origin load — with invalidation plans. |
| **WAF pillars (lens)** | Performance Efficiency, Cost Optimization |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Uncached hot reads melt the DB; poorly invalidated caches serve lies.

## Naive approach and why it fails

- Cache everything forever
- No TTL/invalidation story

## Solution

Choose layer by data volatility. Prefer cache-aside for app data; CDN for static. Document stampede control. Link architecture-patterns cache-aside / materialized-view when relevant.

## Analogy

Sticky notes on your monitor for facts you reuse — rewrite when the source changes.

## Use when

- Read-heavy APIs
- Expensive queries

## Avoid when

- Caching money balances without fencing

## Simpler alternative first

1. DB indexes + query fix first

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** cdn · consistency-models
- **Combines with:** **latency-vs-throughput** · **relational-and-nosql** · **distributed-cache**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
