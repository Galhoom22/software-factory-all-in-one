# Circuit Breaker

| | |
|--|--|
| **Family** | Resilience |
| **Intent** | Stop calling a failing dependency for a cool-down so the system fails fast and recovers. |
| **Also known as** | — |
| **WAF pillars (source map)** | Reliability, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

A dependency (payment API, email provider, search cluster) starts failing or slowing. Callers keep hammering it: thread pools fill, user latency spikes, cascading timeouts appear in unrelated features that share the same process or connection pool.

Forces: fail fast vs retry forever; cool-down vs permanent blackhole; shared fate of colocated workloads; observability of open/half-open state.

## Naive approach and why it fails

- Retry harder on every failure until the dependency recovers — amplifies load (retry storm).
- Catch and ignore errors — silent data loss and no operator signal.
- Global process-wide timeout with no isolation — one bad dependency freezes the whole app.

## Solution

Wrap outbound calls in a breaker that tracks recent failures (or latency). **Closed:** calls flow. **Open:** fail fast for a cool-down without touching the dependency. **Half-open:** allow a probe; success closes, failure re-opens. Combine with bounded retries *inside* closed/half-open only, and with Bulkhead so one dependency cannot exhaust all workers.

## Analogy

A building electrical breaker trips when a circuit overloads. You do not keep flipping appliances on the dead circuit hoping they work — you wait, inspect, then carefully re-energize.

## Structure

| Participant | Role |
|-------------|------|
| Caller | Feature code that needs the dependency |
| Breaker | Tracks outcomes; gates calls by state |
| Dependency | External or internal service |
| Ops | Metrics/alerts on open duration and probe failures |

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Open: failure threshold
  Open --> HalfOpen: cool-down elapsed
  HalfOpen --> Closed: probe success
  HalfOpen --> Open: probe failure
```

## Use when

- Remote dependencies with cascading risk
- Fail-fast UX is better than hanging
- You have a fallback or degraded mode

## Avoid when

- Local in-process calls
- Failures are always transient and Retry alone is enough
- Breaker hides systemic bugs without alerts

## Simpler alternative first

1. Timeouts + Retry with budget
2. Bulkhead limits

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | HTTP client policies; resilience libraries; mesh outlier detection — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | HTTP client policies; resilience libraries; mesh outlier detection — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Retry (keep trying) · Rate Limiting (protect capacity intentionally)
- **Combines with:** **Retry** · **Bulkhead** · **Health Endpoint Monitoring**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
