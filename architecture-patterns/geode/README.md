# Geode

| | |
|--|--|
| **Family** | Deployment / geo |
| **Intent** | Deploy backend nodes across geographies where each can serve requests from any region. |
| **Also known as** | — |
| **WAF pillars (source map)** | Reliability, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Users worldwide need low latency and regional survival without sticky single-home routing only.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- One region
- Active/passive DR only

## Solution

Replicated geodes; traffic managers; data strategies that allow multi-read or conflict rules.

## Analogy

Mirror telescopes: any dish can catch the signal depending on the sky.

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

- Global read-heavy workloads
- Regional failover active-active
- Latency budgets across continents

## Avoid when

- Strong single-primary writes without a conflict story
- Tiny local audience

## Simpler alternative first

1. CDN + one origin
2. Deployment Stamps with regional affinity

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Multi-region deploy; Cosmos/global DB patterns carefully; read replicas — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Multi-region deploy; Cosmos/global DB patterns carefully; read replicas — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Deployment Stamps (isolated copies) · Sharding
- **Combines with:** **Health Endpoint Monitoring** · **Gateway Routing** · **Cache-Aside**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/geodes | 2026-12-22 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
