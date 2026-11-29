# Availability patterns

| | |
|--|--|
| **Family** | Reliability |
| **Kind** | concept |
| **Intent** | Use failover and replication (and know nines math) so planned/unplanned failure does not equal outage. |
| **WAF pillars (lens)** | Reliability, Operational Excellence |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Single instances and manual failover turn disk failure into user-visible downtime.

## Naive approach and why it fails

- One box
- Active/passive with untested failover

## Solution

Replicate data; automate failover; rehearse. Understand serial vs parallel dependency math for availability %. Prefer health probes + load balancer over hope.

## Analogy

Backup generator that is tested monthly — not a dusty promise.

## Use when

- Production SLAs
- Multi-AZ design

## Avoid when

- Fake HA without drills

## Simpler alternative first

1. Managed DB with multi-AZ

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** load-balancer (traffic spread) · cap-and-tradeoffs
- **Combines with:** **load-balancer** · **health concepts in architecture-patterns**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
