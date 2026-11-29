# Gateway Aggregation

| | |
|--|--|
| **Family** | Gateway |
| **Intent** | Aggregate several backend calls into one client round-trip at the gateway. |
| **Also known as** | API composition |
| **WAF pillars (source map)** | Reliability, Security, Operational Excellence, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Chatty clients make many sequential calls over high latency links.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Mobile app calls N services serially.

## Solution

Gateway issues parallel/sequential backend calls and returns one response.

## Analogy

A hotel concierge gathers tickets, maps, and keys into one envelope for the guest.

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

- Mobile/high-latency clients
- BFF needs composition
- Backends are fine-grained

## Avoid when

- Aggregation hides ownership and creates a god gateway
- Client can call one coarse API already

## Simpler alternative first

1. BFF module
2. GraphQL gateway if already standard

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | API gateway policies; Nest/Laravel aggregators — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | API gateway policies; Nest/Laravel aggregators — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Gateway Routing · Backends for Frontends
- **Combines with:** **Gateway Routing** · **Gateway Offloading** · **Cache-Aside**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
