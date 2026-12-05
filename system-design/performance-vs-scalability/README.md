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

## Practice rules

- **Start simple, then compare.** A bigger single box is often the cheapest first step; for peaky or multi-region traffic, compare scale-out early on cost, elasticity, and availability — do not wait for a hard ceiling if HA or elastic peaks already require more than one node.
- **Horizontal scale needs stateless app servers.** Put sessions in a shared store (or signed tokens) and files in object storage — never local disk affinity.
- **Know peak, not average.** Size for peak QPS; a million requests/day is ~12 req/s average and often several× that at peak.

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/scale-partition | 2026-12-05 |
| Topic map: scaling page of Owner-handed five-page system-design cheat sheet (owner-handed; original prose here) | 2026-12-05 |
