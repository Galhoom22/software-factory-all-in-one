# Strangler Fig

| | |
|--|--|
| **Family** | Migration |
| **Intent** | Incrementally replace a legacy system by routing slices to new services until the old can die. |
| **Also known as** | Strangler pattern |
| **WAF pillars (source map)** | Reliability, Cost Optimization, Operational Excellence |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

A legacy system must be replaced, but a big-bang cutover is too risky (data, traffic, team knowledge). New work must ship while old paths still serve users.

Forces: dual-running cost; routing correctness; shared data traps; team skill split; rollback.

## Naive approach and why it fails

- Rewrite everything offline for months, then flip DNS — years of dark code, one catastrophic night.
- Freeze the legacy forever and bolt features on the side — technical debt compounds.

## Solution

Put a routing façade (gateway, reverse proxy, or BFF) in front. Migrate **vertical slices** (one capability at a time) to the new system. Route those slices to new; leave the rest on legacy. Expand until legacy is empty, then remove the façade’s legacy branches. Pair with Anti-Corruption Layer so legacy models do not infect the new domain.

## Analogy

A strangler fig grows around a host tree, taking over canopy by canopy until the host is gone — not by chopping the whole forest overnight.

## Structure

| Participant | Role |
|-------------|------|
| Façade / gateway | Chooses legacy vs new per route or feature flag |
| Legacy | Shrinking surface |
| New system | Growing surface |
| ACL | Translates at the boundary |

```mermaid
flowchart LR
  Client --> Facade
  Facade -->|slice migrated| New
  Facade -->|slice pending| Legacy
  New -.->|ACL| Legacy
```

## Use when

- Legacy modernization
- Risk-managed cutovers
- Parallel run

## Avoid when

- Greenfield with no legacy
- Forever dual-running without an end plan

## Simpler alternative first

1. Branch-by-abstraction inside one repo
2. Anti-Corruption Layer only

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Gateway Routing rules; feature flags; Laravel route proxies — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Gateway Routing rules; feature flags; Laravel route proxies — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Anti-Corruption Layer · Gateway Routing
- **Combines with:** **Anti-Corruption Layer** · **Gateway Routing** · **Deployment Stamps**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
