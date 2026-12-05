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

## Practice rules

- **Fail small:** after repeated dependency failures, open a **circuit breaker** (stop calling for a cool-down) — open via [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) → [`circuit-breaker`](../../architecture-patterns/circuit-breaker/README.md).
- **Load shedding / graceful degradation:** drop or simplify low-priority work (analytics) so checkout/auth stay up; serve stale cache or a simplified page only for data that can safely be stale. Authorization and other security-sensitive decisions **fail closed** when dependencies fail, unless a separately approved policy permits bounded staleness.
- Rehearse failover; untested HA is hope.

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| Topic map: traffic-spikes page of Owner-handed five-page system-design cheat sheet (owner-handed; original prose here) | 2026-12-05 |
| https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker | 2026-12-05 |
