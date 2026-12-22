# Load balancer

| | |
|--|--|
| **Family** | Edge |
| **Kind** | concept |
| **Intent** | Spread traffic across instances; terminate TLS; health-check backends (L4/L7). |
| **WAF pillars (lens)** | Reliability, Performance Efficiency, Security |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Clients hitting one app host create hot spots and single points of failure.

## Naive approach and why it fails

- DNS round-robin only
- No health checks

## Solution

Put L4 or L7 LB in front; configure health checks; scale horizontally; offload TLS when appropriate. Know sticky sessions are a smell for stateless apps.

## Analogy

Airport security lines opening more lanes when queues grow.

## Use when

- Any multi-instance web/API
- Blue/green or canary

## Avoid when

- LB as a substitute for fixing statefulness

## Simpler alternative first

1. Platform managed LB

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** reverse-proxy · dns
- **Combines with:** **availability-patterns** · **application-layer** · **reverse-proxy**

## Practice rules

- **Algorithms:** round robin is a simple default; least-connections fits when requests vary in cost.
- **L4 vs L7:** L4 routes by IP/port (fast); L7 can route by path/host (e.g. `/api` vs static).
- **Health checks** must remove dead backends; sticky sessions fight horizontal scale — prefer shared session state.

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/load-balancing-overview | 2026-12-22 |
| Topic map: scaling page of Owner-handed five-page system-design cheat sheet (owner-handed; original prose here) | 2026-12-05 |
