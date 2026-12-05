# Relational and NoSQL data stores

| | |
|--|--|
| **Family** | Data |
| **Kind** | concept |
| **Intent** | Pick SQL vs NoSQL (and hybrids) from query shape, transactions, and scale — not hype. |
| **WAF pillars (lens)** | Reliability, Performance Efficiency, Cost Optimization |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Default NoSQL loses joins/transactions; default single SQL vertical-scales forever until it cannot.

## Naive approach and why it fails

- NoSQL because web-scale
- One Postgres forever without read strategy

## Solution

RDBMS for relational integrity and complex queries; document/KV/column/graph when access patterns fit. Federation, replication, sharding are SQL scale tools — earn each. Prefer SQL until a measured reason.

## Analogy

Spreadsheets with formulas (relations) vs labeled boxes (documents) — pick by the job.

## Use when

- Schema design
- Polyglot persistence ADRs

## Avoid when

- Two databases for ego

## Simpler alternative first

1. One primary SQL + cache

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** caching · consistency-models
- **Combines with:** **design-method** · **caching** · **leaderboard-ranking**

## Practice rules

- **Default SQL** for transactions, constraints and flexible queries; switch only with a measured reason.
- **NoSQL families (pick by access):** key-value (get/set by key) · document (flexible JSON records) · wide-column (huge writes, read by known key) · graph (relationship-first queries).
- Justify in one sentence (e.g. “orders → SQL for ACID”; “sessions → key-value with TTL”). Index craft lives in [`07-judgment/database-engineering.md`](../../07-judgment/database-engineering.md).

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| Topic map: databases page of Vineer “System Design in five pages” (owner-handed; original prose here) | 2026-12-05 |
