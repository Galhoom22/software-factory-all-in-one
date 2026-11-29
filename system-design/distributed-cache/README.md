# Distributed cache / query cache

| | |
|--|--|
| **Family** | Exercise |
| **Kind** | exercise |
| **Intent** | Design a shared cache tier for search or API queries with eviction, replication, and stampede control. |
| **WAF pillars (lens)** | Performance Efficiency, Reliability |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Many app nodes hammer origin for identical queries.

## Naive approach and why it fails

- Local memory only
- No TTL

## Solution

Clustered cache (Redis-style); key design; TTL + invalidation; singleflight/locks on miss; optional read-through; monitor hit rate.

## Analogy

Shared office whiteboard for answers everyone keeps asking.

## Use when

- Search result pages
- Heavy reads

## Avoid when

- Cache as source of truth for money

## Simpler alternative first

1. Single-node cache until multi-node

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** caching (concept) · url-shortener
- **Combines with:** **caching** · **latency-vs-throughput** · **availability-patterns**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
