# Activity feed

| | |
|--|--|
| **Family** | Exercise |
| **Kind** | exercise |
| **Intent** | Design a personalized feed (timeline) with fan-out, ranking, and search considerations. |
| **WAF pillars (lens)** | Performance Efficiency, Reliability, Cost Optimization |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Users post; followers need a timely feed; celebrity fan-out explodes write amplification.

## Naive approach and why it fails

- On every read, query all followees' posts
- Fan-out to millions sync

## Solution

Hybrid fan-out: push for normal users, pull for celebrities; timeline cache; eventual consistency OK; search as separate index. Back-of-envelope follow graph size.

## Analogy

Newspaper delivery for most homes; celebrities print on demand at the kiosk.

## Use when

- Social products
- Notification centers

## Avoid when

- Strong consistency across all followers

## Simpler alternative first

1. Pull model until scale

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** social-graph · asynchronism
- **Combines with:** **caching** · **consistency-models** · **communication**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
