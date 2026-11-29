# Application layer

| | |
|--|--|
| **Family** | Compute |
| **Kind** | concept |
| **Intent** | Structure app services (including when microservices and service discovery earn their keep). |
| **WAF pillars (lens)** | Operational Excellence, Reliability, Cost Optimization |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Distributed monoliths appear when services are cut by fashion, not by change boundaries.

## Naive approach and why it fails

- Microservices on day one
- One giant process forever with no modules

## Solution

Prefer modular monolith until team/scale forces. If services: clear APIs, discovery, independent deploy, no shared DB as integration. Service discovery via DNS/platform — not ad-hoc IPs.

## Analogy

Open-plan office with clear teams vs cubicle maze with no doors.

## Use when

- Scaling teams/deploy cadence
- Independent failure domains

## Avoid when

- Service per table

## Simpler alternative first

1. Modular monolith

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** architecture-patterns gateway/BFF · communication
- **Combines with:** **design-method** · **relational-and-nosql** · **asynchronism**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
