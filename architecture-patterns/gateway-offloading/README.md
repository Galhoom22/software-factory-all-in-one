# Gateway Offloading

| | |
|--|--|
| **Family** | Gateway |
| **Intent** | Move shared concerns (TLS, auth, logging, compression) into the gateway. |
| **Also known as** | Offloading |
| **WAF pillars (source map)** | Reliability, Security, Cost Optimization, Operational Excellence, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Every service reimplements cross-cutting edge features inconsistently.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Copy TLS and auth into each service.

## Solution

Gateway terminates TLS, applies shared filters; services focus on domain.

## Analogy

Airport security and baggage screening happen once before every gate.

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

- Many services share edge policies
- Central cert management
- Consistent audit logs

## Avoid when

- One service only
- Business rules pushed into the gateway

## Simpler alternative first

1. Shared library middleware
2. Service mesh policy

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | API gateways; ingress controllers; Laravel middleware at edge app — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | API gateways; ingress controllers; Laravel middleware at edge app — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Gatekeeper (trust boundary emphasis) · Ambassador (egress)
- **Combines with:** **Gateway Routing** · **Gateway Aggregation** · **Rate Limiting**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-offloading | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
