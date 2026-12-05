# Latency vs throughput

| | |
|--|--|
| **Family** | Fundamentals |
| **Kind** | concept |
| **Intent** | Distinguish response time of one unit of work from how many units complete per time. |
| **WAF pillars (lens)** | Performance Efficiency, Reliability |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Batching or queues raise throughput but hurt latency; chatty APIs do the opposite.

## Naive approach and why it fails

- Maximize throughput only
- Minimize every latency without capacity

## Solution

State SLOs for both. Use queues/batching when lag is acceptable; keep sync paths short for user-facing latency. Measure p50/p95/p99 separately from QPS.

## Analogy

Checkout line: one person's wait (latency) vs customers per hour (throughput).

## Use when

- API SLOs
- Batch jobs vs interactive APIs

## Avoid when

- One metric for both

## Simpler alternative first

1. Single sync path until measured need

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** Performance vs scalability
- **Combines with:** **asynchronism** · **caching** · **cdn**

## Practice rules

- Order-of-magnitude intuition (approximate; re-check current hardware tables before quoting in an ADR): memory ~100 ns; datacenter RTT ~0.5 ms; disk seek ~10 ms; cross-continent RTT ~150 ms. Crossing from memory to disk or continent changes the design.
- Queues raise **throughput** and often raise **latency** — say both SLOs explicitly.

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| Topic map: scaling page of Vineer “System Design in five pages” (owner-handed; original prose here) | 2026-12-05 |
| Latency numbers topic map via system-design-primer (orders of magnitude; verify before ADR quotes) | 2026-12-05 |
