# Scheduler Agent Supervisor

| | |
|--|--|
| **Family** | Coordination |
| **Intent** | A scheduler kicks work, agents do it, a supervisor monitors and recovers. |
| **Also known as** | — |
| **WAF pillars (source map)** | Reliability, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Distributed multi-step tasks fail silently without ownership of recovery.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Cron only
- No supervisor

## Solution

Scheduler creates jobs; agents execute; supervisor tracks leases/timeouts and retries/compensates.

## Analogy

A film shoot: AD schedules, camera crews shoot, producer reshoots missed takes.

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

- Long distributed tasks
- Need explicit recovery
- Agents may crash mid-work

## Avoid when

- Simple queue consumers with retries enough
- Overbuilt for one cron

## Simpler alternative first

1. Queue + Retry + alerts
2. Saga orchestrator

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Job schedulers + workers + monitoring; k8s CronJobs carefully — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Job schedulers + workers + monitoring; k8s CronJobs carefully — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Leader Election · Saga orchestration
- **Combines with:** **Leader Election** · **Health Endpoint Monitoring** · **Compensating Transaction**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
