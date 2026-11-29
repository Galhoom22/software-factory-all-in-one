# DNS

| | |
|--|--|
| **Family** | Edge |
| **Kind** | concept |
| **Intent** | Use DNS as the first routing and discovery layer — with TTL and failure awareness. |
| **WAF pillars (lens)** | Reliability, Performance Efficiency |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Hard-coded IPs and tiny TTLs fight change; huge TTLs slow failover.

## Naive approach and why it fails

- Skip DNS strategy
- TTL of 0 everywhere

## Solution

Name services with DNS; choose TTL for change vs cache; use health-aware routing when the platform offers it; understand recursive resolvers and cache poisoning basics.

## Analogy

Phone book for the internet — stale pages mean wrong numbers.

## Use when

- Public entry
- Service discovery at org edge

## Avoid when

- DNS as only load balancer for sticky app state

## Simpler alternative first

1. Platform DNS + one load balancer

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** load-balancer · cdn
- **Combines with:** **cdn** · **load-balancer** · **multi-region-scale**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
