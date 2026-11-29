# Throttling

| | |
|--|--|
| **Family** | Resilience / capacity |
| **Intent** | Deliberately limit resource consumption so the system stays within safe capacity. |
| **Also known as** | Load shedding |
| **WAF pillars (source map)** | Reliability, Security, Cost Optimization, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Uncontrolled load causes total outage instead of graceful degradation.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Accept all work
- Only scale reactively

## Solution

Reject/slow excess (shed load); protect critical paths; communicate limits.

## Analogy

A nightclub capacity count — when full, the door stops entry so exits stay safe.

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

- Protect databases
- Shared CPU
- Multi-tenant fairness

## Avoid when

- Idle systems
- Throttling without user-visible strategy

## Simpler alternative first

1. Rate Limiting at edge
2. Queue-Based Load Leveling

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Concurrency limits; gateway quotas; Laravel middleware — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Concurrency limits; gateway quotas; Laravel middleware — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Rate Limiting · Circuit Breaker
- **Combines with:** **Bulkhead** · **Priority Queue** · **Queue-Based Load Leveling**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
