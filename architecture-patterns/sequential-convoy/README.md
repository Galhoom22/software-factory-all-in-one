# Sequential Convoy

| | |
|--|--|
| **Family** | Messaging |
| **Intent** | Process related messages in order for one group without blocking unrelated groups. |
| **Also known as** | Message session / ordered convoy |
| **WAF pillars (source map)** | Reliability |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

FIFO-all-queue destroys throughput; unordered processing breaks entity invariants.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Global FIFO
- No ordering

## Solution

Partition by correlation key; preserve order within key; parallelize across keys.

## Analogy

Toll booths: cars in one lane keep order; other lanes move independently.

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

- Per-aggregate command streams
- Session-based processors
- IoT device twin updates

## Avoid when

- No ordering needs
- Single partition bottleneck

## Simpler alternative first

1. Single consumer for that key
2. DB constraints

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Kafka keys; SQS FIFO message groups; Redis streams — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Kafka keys; SQS FIFO message groups; Redis streams — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Competing Consumers · Pipes and Filters
- **Combines with:** **Competing Consumers** · **Idempotent Consumer** · **Saga**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/sequential-convoy | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
