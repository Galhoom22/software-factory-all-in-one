# Asynchronism

| | |
|--|--|
| **Family** | Messaging |
| **Kind** | concept |
| **Intent** | Decouple producers from consumers with queues/tasks so spikes and slow work do not block users. |
| **WAF pillars (lens)** | Reliability, Performance Efficiency, Cost Optimization |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Sync pipelines timeout under load; users wait on email/PDF/AI.

## Naive approach and why it fails

- Everything sync
- Fire-and-forget with no durability

## Solution

Queue durable work; return quickly; process with workers; make consumers idempotent. Prefer platform queues. Pair architecture-patterns queue-based-load-leveling / competing-consumers.

## Analogy

Coat check: drop the bag, get a ticket, pick up later.

## Use when

- Uploads, emails, reports, webhooks

## Avoid when

- Queue for every DB write

## Simpler alternative first

1. Sync until p95 forces otherwise

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** communication (protocols) · latency-vs-throughput
- **Combines with:** **design-method** · **activity-feed** · **web-crawler**

## Practice rules

- **Queue between accept and do.** API replies fast; workers pull at their capacity so a spike fills the queue instead of melting CPUs ([Azure Queue-Based Load Leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling) (checked 2026-12-05)).
- **Expect every message at least once.** Handlers are **idempotent** (idempotency keys / skip already-done work). Send **permanent** failures to a **dead-letter** queue on the first failure; bound **transient** retries and dead-letter when the limit is exhausted — do not retry forever.
- Retry only **transient** errors with **exponential backoff + jitter**; always set timeouts. Pair architecture-patterns `retry` · `idempotent-consumer` · `circuit-breaker`.

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
| Topic map: traffic-spikes page of Owner-handed five-page system-design cheat sheet (owner-handed; original prose here) | 2026-12-05 |
