# Reverse proxy

| | |
|--|--|
| **Family** | Edge |
| **Kind** | concept |
| **Intent** | Terminate client connections at a proxy that forwards to backends — caching, compression, TLS, routing. |
| **WAF pillars (lens)** | Security, Performance Efficiency, Reliability |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

App processes handle TLS, compression, and static files poorly under load.

## Naive approach and why it fails

- Expose app servers directly to the internet

## Solution

Nginx/Caddy/Envoy/API gateway as reverse proxy; compare with load balancer (LB focuses on distribution; reverse proxy on request handling features). Often one product does both.

## Analogy

Reception desk that greets visitors and calls the right office.

## Use when

- TLS termination
- Path routing
- Static + app combo

## Avoid when

- Giant unowned proxy config

## Simpler alternative first

1. Managed gateway

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** load-balancer
- **Combines with:** **cdn** · **security-basics** · **application-layer**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
