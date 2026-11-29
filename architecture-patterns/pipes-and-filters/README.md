# Pipes and Filters

| | |
|--|--|
| **Family** | Processing |
| **Intent** | Split processing into composable filters connected by pipes (channels). |
| **Also known as** | Pipeline |
| **WAF pillars (source map)** | Reliability |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Monolithic processors mix unrelated stages; reuse and scale-per-stage suffer.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- One giant function does validate → transform → enrich → store.

## Solution

Independent filters; messages flow through pipes; scale or swap stages independently.

## Analogy

An assembly line: each station does one job; belts move the unit forward.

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

- ETL/export pipelines
- Reusable stages
- Different scale per stage

## Avoid when

- Three-line transform
- Stages need huge shared transactional state

## Simpler alternative first

1. Function pipeline in-process
2. Middleware chain

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel pipelines; Node Transform streams; queue stage workers — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel pipelines; Node Transform streams; queue stage workers — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Choreography · Gateway Aggregation
- **Combines with:** **Competing Consumers** · **Claim Check** · **Pipes with Retry**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
