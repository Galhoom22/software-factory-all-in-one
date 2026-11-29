# Account insights aggregator

| | |
|--|--|
| **Family** | Exercise |
| **Kind** | exercise |
| **Intent** | Design a system that ingests external account transactions and categorizes them for user insights. |
| **WAF pillars (lens)** | Security, Reliability, Performance Efficiency |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Users connect institutions; data arrives async; categorization and budgets need freshness without blocking UX.

## Naive approach and why it fails

- Sync scrape on every page load
- Store bank passwords in app DB

## Solution

OAuth/partner APIs; encrypted tokens; webhook/queue ingest; categorize async; read models for dashboards; never store raw credentials; strong authz per user.

## Analogy

Accountant who receives statements by mail and files them — not one who asks for your bank password daily.

## Use when

- Fintech-style learning exercise
- Personal finance features

## Avoid when

- Skipping compliance/threat model

## Simpler alternative first

1. Manual CSV upload first

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** activity-feed
- **Combines with:** **asynchronism** · **security-basics** · **caching**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
