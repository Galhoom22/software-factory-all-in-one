# Idempotent Consumer

| | |
|--|--|
| **Family** | Messaging / reliability |
| **Intent** | Process the same message multiple times with the same effect as once. |
| **Also known as** | Idempotent receiver |
| **WAF pillars (source map)** | Reliability |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

At-least-once delivery redelivers; naïve consumers double-charge or double-write.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Assume exactly-once
- No dedupe store

## Solution

Idempotency keys / dedupe table / natural keys; acknowledge after durable effect.

## Analogy

A turnstile ignores a second tap of the same ticket barcode.

## Structure

| Participant | Role |
|-------------|------|
| Client / producer | Initiates work or reads |
| Pattern components | See Mermaid — names vary by pattern |
| Downstream dependency | Service, store, bus, or legacy system |

```mermaid
flowchart LR
  Client -->|request or event| Pattern
  Pattern -->|controlled effect| Downstream
  Pattern -.->|signals / metrics| Ops[Ops observability]
```

## Use when

- Queues with at-least-once
- Payment webhooks
- Retries across Crash

## Avoid when

- Operations already naturally idempotent and cheap
- Exactly-once platform guarantee you truly have

## Simpler alternative first

1. Unique DB constraints
2. Upserts

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Idempotency middleware; Laravel unique job + cache locks — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Idempotency middleware; Laravel unique job + cache locks — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Retry (producer/client) · Compensating Transaction
- **Combines with:** **Competing Consumers** · **Saga** · **Outbox**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/idempotent-consumer | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
