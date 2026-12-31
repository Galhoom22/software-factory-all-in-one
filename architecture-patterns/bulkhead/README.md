# Bulkhead

| | |
|--|--|
| **Family** | Resilience |
| **Intent** | Isolate resource pools so failure or saturation in one compartment does not sink the rest. |
| **Also known as** | Partition isolation |
| **WAF pillars (source map)** | Reliability, Security, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

One noisy dependency exhausts threads/connections and takes down unrelated features.

## Naive approach and why it fails

- One shared thread pool / DB pool for everything.

## Solution

Separate pools, queues, or compute units per critical compartment with independent limits.

## Analogy

Ship bulkheads keep a flooded compartment from sinking the whole hull.

## Use when

- Multi-tenant noisy neighbors
- Critical checkout must survive search outages
- Separate connection pools per dependency

## Avoid when

- Traffic is tiny and shared pools are fine
- Isolation cost exceeds blast-radius risk
- Circuit Breaker alone already sheds load

## Simpler alternative first

1. Timeouts + concurrency limits on one pool
2. Separate queue for the critical path only

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Separate queue workers; Redis connection pools; k8s resource quotas — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Separate queue workers; Redis connection pools; k8s resource quotas — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |

## Relations

- **Confused with:** Circuit Breaker (fail fast to a dependency) · Deployment Stamps (full stack copies)
- **Combines with:** **Circuit Breaker** · **Retry** · **Queue-Based Load Leveling**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead | 2026-11-28 |
