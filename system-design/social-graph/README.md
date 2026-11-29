# Social graph

| | |
|--|--|
| **Family** | Exercise |
| **Kind** | exercise |
| **Intent** | Design follow/friend relationships and common graph queries (followers, mutuals, BFS degrees). |
| **WAF pillars (lens)** | Performance Efficiency, Reliability |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Edges grow huge; mutual friend queries explode if naively joined.

## Naive approach and why it fails

- Two SQL tables scanned for every mutual query

## Solution

Adjacency lists; cache hot neighborhoods; consider graph DB only when earned; precompute counts; shard by user id; async rebuild for heavy analytics.

## Analogy

Rolodex cards of who knows whom — not rereading the whole city directory.

## Use when

- Follow graphs
- Recommendations seeds

## Avoid when

- Graph DB for a 100-user app

## Simpler alternative first

1. SQL edges + indexes

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** activity-feed
- **Combines with:** **caching** · **relational-and-nosql** · **design-method**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
