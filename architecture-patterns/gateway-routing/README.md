# Gateway Routing

| | |
|--|--|
| **Family** | Gateway |
| **Intent** | Expose one entry URL and route to the correct service by path, host, or headers. |
| **Also known as** | API gateway routing |
| **WAF pillars (source map)** | Reliability, Operational Excellence, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Clients must know many service addresses and versions.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Hardcode URLs in apps
- DNS sprawl

## Solution

Gateway maps routes to backends; clients see a stable façade.

## Analogy

A building lobby directory sends visitors to the right floor from one entrance.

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

- Microservice edge
- Blue/green or version routing
- Hide topology from clients

## Avoid when

- Single service
- Routing logic encodes deep business rules

## Simpler alternative first

1. Reverse proxy config
2. Platform ingress

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Nginx/Traefik/API gateway; Laravel route prefixes in a gateway app — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Nginx/Traefik/API gateway; Laravel route prefixes in a gateway app — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Strangler Fig (migration routing) · Backends for Frontends
- **Combines with:** **Gateway Aggregation** · **Gateway Offloading** · **Strangler Fig**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-routing | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
