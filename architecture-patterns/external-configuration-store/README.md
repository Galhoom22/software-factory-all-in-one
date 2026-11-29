# External Configuration Store

| | |
|--|--|
| **Family** | Ops |
| **Intent** | Keep configuration outside the deploy package so settings change without rebuilds. |
| **Also known as** | Externalized config |
| **WAF pillars (source map)** | Operational Excellence |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Config baked into images forces redeploy for every toggle; environments drift in code.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Hardcode
- Ship .env inside the artifact only

## Solution

Central store (or platform config) with hierarchy, secrets separation, and refresh strategy.

## Analogy

Theater lighting cues live on the board, not painted onto the stage set.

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

- Feature flags / dynamic limits
- Many environments
- Secrets must not sit in images

## Avoid when

- Truly static build-time constants
- Store becomes an undocumented second database of business rules

## Simpler alternative first

1. Env vars at deploy
2. Platform secrets manager only

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel config + secrets manager; 12-factor env; Consul/App Config-style stores — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel config + secrets manager; 12-factor env; Consul/App Config-style stores — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Feature flag products · Sidecar that only injects files
- **Combines with:** **Gatekeeper** · **Deployment Stamps**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/external-configuration-store | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
