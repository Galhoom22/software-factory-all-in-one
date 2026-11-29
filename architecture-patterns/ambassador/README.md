# Ambassador

| | |
|--|--|
| **Family** | Integration / edge |
| **Intent** | Put network and cross-cutting client concerns in a helper beside the consumer. |
| **Also known as** | Client proxy / sidekick |
| **WAF pillars (source map)** | Reliability, Security |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Every service duplicates retries, TLS, logging, and auth headers when calling peers.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Copy HTTP client boilerplate into each service; drift and missed security headers.

## Solution

An ambassador process or library owns outbound calls; the consumer talks locally to the helper.

## Analogy

A press secretary takes questions for a speaker so the speaker never dials reporters one by one.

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

- Many consumers share the same outbound policy
- You need one place to rotate credentials for egress
- Local language SDKs cannot express mesh policy

## Avoid when

- A single HTTP call with framework middleware is enough
- You need request routing for many backends — prefer Gateway Routing
- Sidecar already covers the same concerns in your mesh

## Simpler alternative first

1. Shared HTTP client module
2. Service-mesh sidecar without a custom ambassador

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel HTTP client middleware; Node fetch wrappers; mesh sidecars — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel HTTP client middleware; Node fetch wrappers; mesh sidecars — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Sidecar (colocated companion with broader duties) · Gatekeeper (ingress sanitize)
- **Combines with:** **Retry** · **Circuit Breaker** · **Rate Limiting**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/ambassador | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
