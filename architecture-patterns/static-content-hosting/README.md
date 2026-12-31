# Static Content Hosting

| | |
|--|--|
| **Family** | Performance / cost |
| **Intent** | Serve static assets from object storage/CDN instead of app servers. |
| **Also known as** | — |
| **WAF pillars (source map)** | Cost Optimization |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

App servers waste CPU/bandwidth on images, JS, docs.

## Naive approach and why it fails

- Serve /public from app pods
- No CDN

## Solution

Put static files on storage + CDN; app emits URLs; cache headers tuned.

## Analogy

Posters hang in the lobby racks — not printed by the receptionist for every guest.

## Use when

- SPAs
- Images/docs
- Downloadables

## Avoid when

- Highly dynamic personalized HTML without edge compute story

## Simpler alternative first

1. Platform static hosting
2. Nginx static root

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | S3/R2 + CDN; Laravel Vapor-style; Next static export — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | S3/R2 + CDN; Laravel Vapor-style; Next static export — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |

## Relations

- **Confused with:** Cache-Aside · Valet Key
- **Combines with:** **Valet Key** · **Geode** · **CDN caching**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/static-content-hosting | 2026-11-28 |
