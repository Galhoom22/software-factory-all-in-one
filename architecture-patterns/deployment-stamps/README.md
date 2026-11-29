# Deployment Stamps

| | |
|--|--|
| **Family** | Deployment / scale |
| **Intent** | Deploy independent copies of the stack (stamps) for scale, isolation, or regions. |
| **Also known as** | Scale units / stamps |
| **WAF pillars (source map)** | Operational Excellence, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

A single deployment cannot scale, update, or isolate tenants safely.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Vertical scale forever
- One cluster for the world

## Solution

Stamp = complete vertical slice; route tenants/regions to stamps; deploy/upgrade per stamp.

## Analogy

Franchise kitchens: each location is a full kitchen, not one mega-kitchen for every city.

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

- Multi-region active footprints
- Tenant isolation by stamp
- Blast-radius control for releases

## Avoid when

- Single-region MVP with tiny traffic
- Shared DB across stamps defeats the pattern

## Simpler alternative first

1. Horizontal pods in one cluster
2. Sharding inside one deployment

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Terraform modules per stamp; separate envs; Geode when any-node serves any client — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Terraform modules per stamp; separate envs; Geode when any-node serves any client — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Geode (any node serves any region traffic) · Sharding (data partitions)
- **Combines with:** **Geode** · **Gateway Routing** · **Health Endpoint Monitoring**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/deployment-stamps | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
