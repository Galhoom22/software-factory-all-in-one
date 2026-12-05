# Content delivery network

| | |
|--|--|
| **Family** | Edge |
| **Kind** | concept |
| **Intent** | Serve static (and some dynamic) content from edge caches closer to users. |
| **WAF pillars (lens)** | Performance Efficiency, Cost Optimization |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Origin servers burn bandwidth and latency on immutable assets.

## Naive approach and why it fails

- Serve /static from app pods only
- No cache headers

## Solution

Push or pull CDN in front of object storage/origin; set cache-control; invalidate on deploy; keep secrets off the CDN.

## Analogy

Neighborhood newsstands instead of one distant printing press for every paper.

## Use when

- Images, JS/CSS, downloads
- Global marketing sites

## Avoid when

- Personalized private HTML on shared CDN without care

## Simpler alternative first

1. Object storage + CDN
2. architecture-patterns static-content-hosting

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** caching (app/data cache) · reverse-proxy
- **Combines with:** **dns** · **caching** · **security-basics**

## Practice rules

- Put **immutable assets** (images, CSS, JS) on a CDN near users; keep personalized/private HTML off shared edge caches without care.
- **Version filenames** (`app.<hash>.js`) and cache them for a long time; for documents that change in place, purge the edge **and** plan browser TTL/revalidation (`Cache-Control` / ETag) so clients do not keep a stale copy after purge.

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| https://learn.microsoft.com/en-us/azure/architecture/patterns/static-content-hosting | 2026-12-05 |
| Topic map: caching page of Owner-handed five-page system-design cheat sheet (owner-handed; original prose here) | 2026-12-05 |
