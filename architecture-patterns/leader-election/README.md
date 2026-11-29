# Leader Election

| | |
|--|--|
| **Family** | Coordination |
| **Intent** | Elect one instance to coordinate shared work so followers do not conflict. |
| **Also known as** | — |
| **WAF pillars (source map)** | Reliability |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Multiple instances must not all run the same singleton task (scheduler, partition owner).

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- All run it
- Manual primary

## Solution

Consensus/lease-based election; leader does coordinated work; re-elect on failure.

## Analogy

A hiking group picks one navigator; if they drop out, the group elects another.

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

- Cluster-wide schedulers
- Partition owners
- Singleton processors in a fleet

## Avoid when

- Stateless horizontally scaled workers
- Managed schedulers already elect

## Simpler alternative first

1. Managed singleton job
2. DB advisory lock

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | k8s leader election; Redis locks; etcd/ZooKeeper carefully — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | k8s leader election; Redis locks; etcd/ZooKeeper carefully — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Scheduler Agent Supervisor · Bulkhead
- **Combines with:** **Health Endpoint Monitoring** · **Scheduler Agent Supervisor**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/leader-election | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
