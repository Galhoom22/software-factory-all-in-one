# URL shortener

| | |
|--|--|
| **Family** | Exercise |
| **Kind** | exercise |
| **Intent** | Design a service that maps short codes to long URLs at high read QPS with unique code generation. |
| **WAF pillars (lens)** | Performance Efficiency, Reliability, Security |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Need short links, redirects, optional analytics, uniqueness under concurrency.

## Naive approach and why it fails

- Auto-increment IDs exposed
- Sync write on every redirect analytics

## Solution

API to create mapping; 301/302 redirect path hot; encode unique IDs (base62); cache hot redirects; store analytics async; plan for hash collisions and abuse.

## Analogy

Coat-check tickets for long URLs.

## Use when

- Learning exercise
- Real short-link product

## Avoid when

- Using as excuse for microservices for a toy

## Simpler alternative first

1. Single DB + cache

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** distributed-cache
- **Combines with:** **caching** · **asynchronism** · **design-method**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
