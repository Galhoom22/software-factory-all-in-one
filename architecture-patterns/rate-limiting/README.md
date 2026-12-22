# Rate Limiting

| | |
|--|--|
| **Family** | Resilience / abuse |
| **Intent** | Cap how fast a client or tenant can consume an API to protect the system. |
| **Also known as** | Rate limit |
| **WAF pillars (source map)** | Reliability |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Abusive or buggy clients exhaust shared capacity.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Infinite capacity assumption
- Only scale out

## Solution

Token bucket / sliding window limits; Return 429 with retry hints; Per-key budgets

## Analogy

A turnstile admits one person per click — crowds wait their turn.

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

- Public APIs
- Multi-tenant fairness
- Protect expensive AI/payment calls

## Avoid when

- Internal trusted low-QPS tools
- Limits so low they break real users without tiers

## Simpler alternative first

1. WAF rules
2. Gateway Offloading quota

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | API gateway policies; Laravel RateLimiter; Redis counters — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | API gateway policies; Laravel RateLimiter; Redis counters — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Throttling (often server-side shedding) · Circuit Breaker
- **Combines with:** **Gateway Offloading** · **Bulkhead** · **Queue-Based Load Leveling**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/rate-limiting-pattern | 2026-12-22 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
