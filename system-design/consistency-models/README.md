# Consistency models

| | |
|--|--|
| **Family** | Data |
| **Kind** | concept |
| **Intent** | Choose weak, eventual, or strong consistency based on user-visible correctness needs. |
| **WAF pillars (lens)** | Reliability, Security |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Defaulting to strong consistency kills latency/availability; defaulting to eventual corrupts money/inventory.

## Naive approach and why it fails

- Eventual for everything
- Serializable for everything

## Solution

Map each read path: money/inventory → strong or carefully fenced; feeds/counters → eventual OK with repair. State read-your-writes where needed.

## Analogy

Bank ledger vs like-count on a post — different correctness bars.

## Use when

- Choosing DB / replication mode
- CQRS lag budgets

## Avoid when

- Hiding lag from product language

## Simpler alternative first

1. Single primary + sync replica for reads that must be fresh

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** cap-and-tradeoffs
- **Combines with:** **relational-and-nosql** · **caching** · **activity-feed**

## Practice rules

- **Replication lag is normal.** Followers can be ms–seconds behind; a user who just wrote may see stale data on a follower.
- **Read-your-writes:** for a short window after a user’s write, read that user’s data from the leader (or a consistent read API) until replicas catch up.
- Money and inventory stay on **strong** / fenced paths; feeds and counters may be **eventual** with repair.

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| Topic map: scaling-data page of Owner-handed five-page system-design cheat sheet (owner-handed; original prose here) | 2026-12-05 |
