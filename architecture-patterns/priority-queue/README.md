# Priority Queue

| | |
|--|--|
| **Family** | Messaging |
| **Intent** | Process higher-priority messages before lower-priority ones. |
| **Also known as** | — |
| **WAF pillars (source map)** | Reliability, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

FIFO queues starve urgent work behind bulk jobs.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- One FIFO queue
- Separate apps without priority

## Solution

Priority queues or multiple queues with weighted consumers; define starvation policy.

## Analogy

ER triage: critical patients before paperwork visits.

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

- SLA tiers
- Interactive vs batch
- Paid vs free tenants carefully

## Avoid when

- All work equal
- Priority inversion without monitoring

## Simpler alternative first

1. Two queues: urgent and bulk
2. Separate worker pools

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | SQS fair queues / priority; Redis ZSET; Laravel multiple queues — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | SQS fair queues / priority; Redis ZSET; Laravel multiple queues — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Rate Limiting · Throttling
- **Combines with:** **Competing Consumers** · **Queue-Based Load Leveling**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/priority-queue | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
