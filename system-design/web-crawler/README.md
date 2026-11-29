# Web crawler

| | |
|--|--|
| **Family** | Exercise |
| **Kind** | exercise |
| **Intent** | Design a polite, scalable crawler with URL frontier, fetchers, parsers, and storage. |
| **WAF pillars (lens)** | Reliability, Performance Efficiency, Security |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Discover and fetch pages without DDOSing sites; dedupe URLs; handle politeness and scale.

## Naive approach and why it fails

- Single-threaded BFS
- Ignore robots.txt

## Solution

URL frontier (priority + politeness); distributed fetchers; content store; seen-URL set; respect robots; isolate parse/extract; monitor bans.

## Analogy

Library catalogers walking shelves with quiet hours and a map of visited aisles.

## Use when

- Search indexing
- Link previews with care

## Avoid when

- Aggressive crawl of private apps

## Simpler alternative first

1. Targeted allowlist crawler

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** asynchronism
- **Combines with:** **asynchronism** · **relational-and-nosql** · **security-basics**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
