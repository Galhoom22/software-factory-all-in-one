# Scale to millions of users

| | |
|--|--|
| **Family** | Exercise |
| **Kind** | exercise |
| **Intent** | Compose edge, app, data, cache, and async tiers into a design that grows from one region toward multi-AZ/region. |
| **WAF pillars (lens)** | Reliability, Performance Efficiency, Cost Optimization, Operational Excellence |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Design must evolve from single box to multi-tier without rewriting the product each time.

## Naive approach and why it fails

- Start with multi-region active-active
- Skip observability

## Solution

Layer: DNS → CDN/LB → app tier → cache → primary DB + replicas → queues → object storage. Add multi-AZ first; multi-region when latency/DR requires. Measure at each step (design-method).

## Analogy

Growing a shop: stall → store → warehouse → regional warehouses — not a continent franchise on day one.

## Use when

- Capstone design reviews
- Capacity planning

## Avoid when

- Copying a cloud vendor's marketing diagram as your ADR

## Simpler alternative first

1. Single region multi-AZ

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** architecture-patterns geode/deployment-stamps
- **Combines with:** **design-method** · **load-balancer** · **caching** · **asynchronism** · **cap-and-tradeoffs**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
