# Sidecar

| | |
|--|--|
| **Family** | Deployment / edge |
| **Intent** | Attach a helper process beside the main app for cross-cutting duties. |
| **Also known as** | Sidekick container |
| **WAF pillars (source map)** | Security, Operational Excellence |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Cross-cutting features pollute app code or cannot be updated independently.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Bake everything into the app binary
- Remote calls for every log line

## Solution

Colocate sidecar sharing fate/network; app talks via localhost; ship sidecar updates separately when safe.

## Analogy

A motorcycle sidecar: same trip, separate seat and toolkit.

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

- Mesh proxies
- Log shippers
- Auth adapters language-agnostic

## Avoid when

- Library middleware is enough
- Sidecar resource cost dominates

## Simpler alternative first

1. Shared library
2. Ambassador as library

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | k8s sidecars; service mesh; Compose side services — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | k8s sidecars; service mesh; Compose side services — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Ambassador · Gateway Offloading
- **Combines with:** **Ambassador** · **Health Endpoint Monitoring**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/sidecar | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
