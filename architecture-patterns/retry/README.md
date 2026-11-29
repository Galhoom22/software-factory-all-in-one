# Retry

| | |
|--|--|
| **Family** | Resilience |
| **Intent** | Re-attempt operations that fail from transient faults, with backoff and limits. |
| **Also known as** | Transient fault handling |
| **WAF pillars (source map)** | Reliability |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Blips (network, throttles) cause unnecessary user-visible failures.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Fail once
- Retry storms without jitter

## Solution

Detect transient errors; exponential backoff + jitter; cap attempts; idempotent ops.

## Analogy

Redialing a busy phone line a few times — not calling a disconnected number forever.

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

- HTTP 429/503
- Deadlocks
- Brief network glitches

## Avoid when

- Logic bugs
- Non-idempotent posts without keys
- Retry without Circuit Breaker on persistent fail

## Simpler alternative first

1. Framework HTTP retry defaults
2. Queue automatic retry

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Guzzle/Laravel HTTP retries; AWS SDK retries; poly policies — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Guzzle/Laravel HTTP retries; AWS SDK retries; poly policies — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Circuit Breaker · Compensating Transaction
- **Combines with:** **Circuit Breaker** · **Idempotent Consumer** · **Bulkhead**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/retry | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
