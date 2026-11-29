# Competing Consumers

| | |
|--|--|
| **Family** | Messaging / scale |
| **Intent** | Multiple workers pull the same queue so throughput scales with consumers. |
| **Also known as** | Competing consumers / queue workers |
| **WAF pillars (source map)** | Reliability, Cost Optimization, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

One worker cannot keep up with message arrival rate.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Single threaded consumer; backlog grows.

## Solution

N consumers race to lock/ack messages; scale horizontally; design for unordered processing unless sequenced.

## Analogy

Several cashiers take the next ticket from one shared dispenser.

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

- Embarrassingly parallel jobs
- Need elastic throughput
- Queue already buffers producers

## Avoid when

- Strict global ordering required without partitioning
- Work is not idempotent
- One consumer with vertical scale is enough

## Simpler alternative first

1. One worker + faster code
2. Partitioned queues per key

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel queue workers; SQS + autoscaling; Redis queues — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel queue workers; SQS + autoscaling; Redis queues — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Publisher-Subscriber (fan-out copy) · Sequential Convoy (order within group)
- **Combines with:** **Queue-Based Load Leveling** · **Idempotent Consumer** · **Priority Queue**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
