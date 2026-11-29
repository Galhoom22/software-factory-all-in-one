# Performance vs scalability

| | |
|--|--|
| **Family** | Fundamentals |
| **Kind** | concept |
| **Intent** | Separate making one unit fast from making the system handle more load by adding resources. |
| **WAF pillars (lens)** | Performance Efficiency, Cost Optimization |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

People optimize a single request path when the real pain is concurrent growth — or scale out before fixing algorithmic waste.

## Naive approach and why it fails

- Always add servers
- Always micro-optimize hot loops first without measuring

## Solution

Performance = work per request/resource. Scalability = ability to grow capacity. Fix O(n²) and N+1 before horizontal sprawl; scale out when a single node is correctly busy.

## Analogy

A faster car (performance) vs more lanes (scalability).

## Use when

- Hot path is slow at low QPS
- Latency fine but timeouts under load

## Avoid when

- Premature sharding
- Ignoring Big-O on hot paths

## Simpler alternative first

1. Profile first
2. DSA judgment on hot paths

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** Latency vs throughput
- **Combines with:** **design-method** · **caching** · **load-balancer**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
