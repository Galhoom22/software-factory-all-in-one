# Sharding

| | |
|--|--|
| **Family** | Data / scale |
| **Intent** | Split data into horizontal partitions (shards) by a key for scale and isolation. |
| **Also known as** | Horizontal partitioning |
| **WAF pillars (source map)** | Reliability, Cost Optimization |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

One store hits storage/IOPS/size limits or noisy-neighbor effects.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Vertical scale only
- Random split without key strategy

## Solution

Choose shard key; route reads/writes; plan rebalancing and cross-shard queries carefully.

## Analogy

A library opens branch rooms by last-name ranges instead of one endless shelf.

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

- Multi-tenant by tenant id
- Huge datasets
- Regional affinity

## Avoid when

- Data fits comfortably
- Cross-shard queries dominate

## Simpler alternative first

1. Read replicas
2. Archival tiers
3. CQRS

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Postgres partitioning; Vitess-style; app-level routers — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Postgres partitioning; Vitess-style; app-level routers — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Deployment Stamps · Index Table
- **Combines with:** **Index Table** · **CQRS** · **Cache-Aside**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
