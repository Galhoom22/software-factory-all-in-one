# Category leaderboard / sales rank

| | |
|--|--|
| **Family** | Exercise |
| **Kind** | exercise |
| **Intent** | Design ranked lists by category that update under write load without full table sorts. |
| **WAF pillars (lens)** | Performance Efficiency, Cost Optimization |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Ranking millions of items per category with frequent score updates.

## Naive approach and why it fails

- ORDER BY score on every read

## Solution

Sorted sets / ranking structures per category; async aggregation; approximate ranks when OK; shard categories; cache top-N.

## Analogy

Tournament brackets updated after each match — not a full resort of every player each second.

## Use when

- Leaderboards
- Best-sellers

## Avoid when

- Exact global rank for every user every time

## Simpler alternative first

1. Periodic batch rank job

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** relational-and-nosql
- **Combines with:** **caching** · **asynchronism** · **design-method**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
