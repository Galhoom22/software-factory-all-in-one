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

## Naive approach and why it fails

- All run it
- Manual primary

## Solution

Consensus/lease-based election; leader does coordinated work; re-elect on failure.

## Analogy

A hiking group picks one navigator; if they drop out, the group elects another.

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

## Relations

- **Confused with:** Scheduler Agent Supervisor · Bulkhead
- **Combines with:** **Health Endpoint Monitoring** · **Scheduler Agent Supervisor**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/leader-election | 2026-11-28 |
