# Publisher-Subscriber

| | |
|--|--|
| **Family** | Messaging |
| **Intent** | Publish events to many subscribers without the publisher knowing recipients. |
| **Also known as** | Pub/Sub |
| **WAF pillars (source map)** | Reliability, Security, Cost Optimization, Operational Excellence, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Producers hard-code lists of consumers; adding a listener requires editing the producer.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Direct calls to each consumer
- Shared DB as signal

## Solution

Topic/bus; subscribers attach independently; delivery semantics documented.

## Analogy

A newsletter: writers publish once; readers subscribe or unsubscribe freely.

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

- Domain events
- Fan-out notifications
- Decoupled integrations

## Avoid when

- Need request/response to one consumer
- Strict sync consistency

## Simpler alternative first

1. In-process events
2. Observer (GoF) in one process

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel events/queues; SNS/SQS; Redis pub/sub carefully — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel events/queues; SNS/SQS; Redis pub/sub carefully — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Observer (in-process) · Competing Consumers (competing on one queue)
- **Combines with:** **Idempotent Consumer** · **Claim Check** · **Choreography**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
