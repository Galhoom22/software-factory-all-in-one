# Messaging Bridge

| | |
|--|--|
| **Family** | Integration |
| **Intent** | Connect incompatible messaging systems through an intermediary bridge. |
| **Also known as** | Bridge |
| **WAF pillars (source map)** | Cost Optimization, Operational Excellence |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Team A’s bus cannot talk to Team B’s bus (protocols, clouds, on-prem).

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Dual-write from producers
- Point-to-point adapters everywhere

## Solution

Bridge consumes from one system and publishes to the other with mapping and durability.

## Analogy

A railroad gauge-change facility moves cargo between incompatible tracks.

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

- Cloud ↔ on-prem messaging
- Vendor bus migration
- Partner integrations

## Avoid when

- Same bus technology already
- Simple HTTP callback is enough

## Simpler alternative first

1. Anti-Corruption Layer over HTTP
2. One shared bus

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Kafka Connect-style bridges; queue workers that republish — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Kafka Connect-style bridges; queue workers that republish — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Anti-Corruption Layer · Ambassador
- **Combines with:** **Claim Check** · **Idempotent Consumer** · **Pipes and Filters**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/messaging-bridge | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
