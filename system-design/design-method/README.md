# System design method

| | |
|--|--|
| **Family** | Method |
| **Kind** | concept |
| **Intent** | Approach large-system design with use cases, high-level sketch, core components, then scale — plus rough capacity math. |
| **WAF pillars (lens)** | Reliability, Performance Efficiency, Cost Optimization, Operational Excellence |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Teams jump to microservices or a favorite database without stating load, writes, or failure modes.

## Naive approach and why it fails

- Draw boxes from a blog post
- Skip numbers until production burns

## Solution

Outline use cases, constraints, and assumptions; sketch the high-level design; detail core components; then scale (cache, shard, queue, multi-AZ). Always do back-of-the-envelope QPS, storage, and bandwidth before buying complexity.

## Analogy

Architect a stadium: seats and exits first, then gates and concessions — not souvenir shops before knowing attendance.

## Use when

- New product topology
- Capacity or reliability redesign
- Design reviews / interviews

## Avoid when

- Trivial CRUD with one DB
- Already-decided stack with no new forces

## Simpler alternative first

1. Modular monolith + one primary DB
2. Managed platform defaults

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** Architecture pattern shopping (architecture-patterns/) · GoF design patterns
- **Combines with:** **Back-of-envelope with every exercise pack** · **CAP and latency packs when forces conflict**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
