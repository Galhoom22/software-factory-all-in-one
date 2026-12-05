# CAP and consistency trade-offs

| | |
|--|--|
| **Family** | Fundamentals |
| **Kind** | concept |
| **Intent** | Under partition, choose availability or consistency deliberately — and know what your store actually guarantees. |
| **WAF pillars (lens)** | Reliability, Performance Efficiency |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Marketing claims of 'always consistent and always available' across regions hide partitions and lag.

## Naive approach and why it fails

- Ignore partitions
- Strong consistency everywhere including multi-region reads

## Solution

Name the partition scenario. Prefer CP or AP for that surface. Document client-visible lag for AP/eventual systems. Pair with consistency-models pack.

## Analogy

Two island warehouses during a storm: either wait for agreement (consistency) or sell with possible mismatch (availability).

## Use when

- Multi-region
- Multi-master
- Cross-datacenter reads

## Avoid when

- Single-AZ monolith with no partition story

## Simpler alternative first

1. One primary region + async DR

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** consistency-models (patterns of lag) · availability-patterns (failover mechanics)
- **Combines with:** **consistency-models** · **availability-patterns** · **multi-region-scale**

## Practice rules

- On partition, pick **CP** (refuse or wait rather than lie) for payments/inventory, or **AP** (answer, possibly stale, catch up later) for feeds/likes/views.
- **Eventual consistency** means: if writes stop, replicas converge — it is not “always correct right now.”

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| Topic map: scaling-data page of Owner-handed five-page system-design cheat sheet (owner-handed; original prose here) | 2026-12-05 |
| https://learn.microsoft.com/azure/architecture/guide/design-principles/ (Azure Architecture Center design principles — consistency/availability trade-offs; check date on page) | 2026-12-05 |
