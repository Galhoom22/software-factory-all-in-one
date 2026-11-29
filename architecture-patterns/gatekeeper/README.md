# Gatekeeper

| | |
|--|--|
| **Family** | Security / edge |
| **Intent** | Validate and sanitize requests on a hardened host before they reach trusted internals. |
| **Also known as** | — |
| **WAF pillars (source map)** | Security, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Public internet traffic hits private services directly; attack surface is huge.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Expose every microservice; validate deep inside each.

## Solution

Dedicated gatekeeper validates authz, schema, size; only then forwards to private hosts.

## Analogy

Museum bag check at the entrance — galleries stay beyond the checkpoint.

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

- Zero-trust edge
- Untrusted clients
- Need a single policy enforcement point

## Avoid when

- Private network only with no public edge
- API gateway already enforces the same checks

## Simpler alternative first

1. Framework middleware on one public API
2. WAF + auth at CDN

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | API gateway; Laravel middleware stack; reverse proxy — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | API gateway; Laravel middleware stack; reverse proxy — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Gateway Offloading (features to gateway) · Ambassador (egress)
- **Combines with:** **Gateway Routing** · **Gateway Offloading** · **Valet Key**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/gatekeeper | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
