# Anti-Corruption Layer

| | |
|--|--|
| **Family** | Integration / migration |
| **Intent** | Translate between a modern model and a legacy (or foreign) model so legacy shapes do not leak. |
| **Also known as** | ACL |
| **WAF pillars (source map)** | Operational Excellence |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

New domains import legacy DTOs and names, freezing the new design to the old system.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Call legacy APIs directly from new use-cases; rename fields ad hoc.

## Solution

A thin translation boundary maps legacy ↔ modern contracts; only the ACL knows both.

## Analogy

A customs form converts units and labels so warehouse inventory never stores foreign SKUs.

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

- Strangler migration with ongoing dual systems
- Vendor SDK shapes must not enter the domain
- Two bounded contexts speak incompatible languages

## Avoid when

- One mapping function at the composition root is enough
- Systems share the same ubiquitous language already
- You only need a façade for a subsystem — see Facade (GoF)

## Simpler alternative first

1. One adapter class
2. OpenAPI codegen behind a port

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Ports/adapters; Laravel AntiCorruption services; Node mappers — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Ports/adapters; Laravel AntiCorruption services; Node mappers — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Adapter (GoF — one interface wrap) · Strangler Fig (migration strategy)
- **Combines with:** **Strangler Fig** · **Messaging Bridge** · **Gateway Offloading**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
