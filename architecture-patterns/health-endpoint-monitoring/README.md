# Health Endpoint Monitoring

| | |
|--|--|
| **Family** | Ops / reliability |
| **Intent** | Expose checks that probes can call to know if the instance should receive traffic. |
| **Also known as** | Health checks |
| **WAF pillars (source map)** | Reliability, Operational Excellence, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Load balancers keep sending traffic to broken instances; outages linger.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Process up = healthy
- No deep dependency checks

## Solution

Liveness vs readiness endpoints; check critical dependencies thoughtfully; alert on fail.

## Analogy

A pilot’s preflight checklist before passengers board — not just “engine makes noise.”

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

- Orchestrated platforms
- Dependency-sensitive apps
- Automated remediation

## Avoid when

- Health check that is heavier than real traffic
- Checking every dependency on every probe without timeouts

## Simpler alternative first

1. Platform default /healthz
2. Synthetic uptime checks only

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel health routes; k8s probes; Spring Actuator-style endpoints — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel health routes; k8s probes; Spring Actuator-style endpoints — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Quarantine (asset quality) · Circuit Breaker
- **Combines with:** **Circuit Breaker** · **Gateway Routing** · **Deployment Stamps**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/health-endpoint-monitoring | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
