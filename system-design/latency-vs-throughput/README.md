# Latency vs throughput

| | |
|--|--|
| **Family** | Fundamentals |
| **Kind** | concept |
| **Intent** | Distinguish response time of one unit of work from how many units complete per time. |
| **WAF pillars (lens)** | Performance Efficiency, Reliability |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Batching or queues can raise effective throughput only with spare workers or more parallelism, and they often hurt latency; chatty APIs do the opposite.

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

- Orders of magnitude matter more than exact ns: memory ≪ same-datacenter network ≪ spinning disk ≪ cross-continent (fast local NVMe can sit near network RTT — re-measure). Re-verify current numbers from a trusted table before quoting them in an ADR ([Google SRE Book TOC](https://sre.google/sre-book/table-of-contents/) — verify the latency/performance chapters before ADR quotes; classic public latency tables as orientation only).
- A queue **smooths** work and can raise effective throughput only when workers have spare capacity or you add parallelism; it often raises **latency** — say both SLOs explicitly.

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| Topic map: scaling page of Owner-handed five-page system-design cheat sheet (owner-handed; original prose here) | 2026-12-05 |
| https://sre.google/sre-book/table-of-contents/ (SRE Book — verify latency/perf chapters before ADR quotes) | 2026-12-05 |
