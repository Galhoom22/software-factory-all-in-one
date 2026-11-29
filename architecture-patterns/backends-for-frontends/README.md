# Backends for Frontends

| | |
|--|--|
| **Family** | API / UX |
| **Intent** | Give each frontend (web, mobile, partner) its own backend shape instead of one crowded API. |
| **Also known as** | BFF |
| **WAF pillars (source map)** | Reliability, Security, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

One public API serves every client and accumulates mobile-only and web-only fields and auth modes.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Giant “god API” with feature flags per client type.

## Solution

Separate BFF services (or modules) tailored to each UI; they call shared domain services.

## Analogy

Airport check-in desks for economy vs lounge: same airline, different counters and forms.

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

- Mobile needs different payloads/auth than web
- Partner API must not expose internal aggregates
- Release cadences differ per client

## Avoid when

- One SPA with one API is enough
- BFFs duplicate domain rules instead of composing
- You only need Gateway Routing to existing services

## Simpler alternative first

1. Query params / sparse fieldsets on one API
2. GraphQL with client-specific queries (when already chosen)

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Next.js route handlers as BFF; Laravel API modules per channel — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Next.js route handlers as BFF; Laravel API modules per channel — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** API Gateway (routing) · Anti-Corruption Layer (legacy translation)
- **Combines with:** **Gateway Aggregation** · **Gateway Offloading** · **CQRS (read models)**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
