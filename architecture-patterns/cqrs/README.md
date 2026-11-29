# CQRS

| | |
|--|--|
| **Family** | Data |
| **Intent** | Separate read models from write models when their shapes and scale diverge. |
| **Also known as** | Command Query Responsibility Segregation |
| **WAF pillars (source map)** | Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Write models optimized for invariants fight read models optimized for screens and reports. One schema forced to do both becomes slow, tangled, or unsafe.

Forces: consistency lag on reads; dual-model ownership; learning cost; when a modular monolith already separates commands/queries enough.

## Naive approach and why it fails

- One fat model for every screen and every write — N+1 and god services.
- Microservices “because CQRS” without a read/write pain — distribution without need.

## Solution

Separate **command** (change state under invariants) from **query** (read shaped projections). Sync projections via events, outbox, or async workers. Start in-process (two modules, one DB) before splitting networks. Pair with Materialized View / Event Sourcing only when earned.

## Analogy

A warehouse has a receiving dock (writes with checks) and a showroom (reads). You do not make shoppers walk the loading bay to see what’s in stock — you update the showroom displays from receiving events.

## Structure

| Participant | Role |
|-------------|------|
| Command side | Validates and persists writes |
| Query side | Serves read models |
| Projector | Updates reads from write events |

```mermaid
flowchart LR
  UI -->|command| Commands
  Commands --> WriteDB[(Write store)]
  WriteDB --> Projector
  Projector --> ReadDB[(Read models)]
  UI -->|query| Queries
  Queries --> ReadDB
```

## Use when

- Read/write load asymmetry
- Complex writes, simple high-QPS reads
- Event-sourced write side

## Avoid when

- CRUD app with symmetric needs
- Team cannot operate two models
- Premature split without measured pain

## Simpler alternative first

1. Read replicas
2. Materialized View / SQL view
3. Separate query DTOs without full CQRS

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel read models; projection workers; Eloquent for writes + query builders for reads — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel read models; projection workers; Eloquent for writes + query builders for reads — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Event Sourcing (how writes are stored) · Materialized View
- **Combines with:** **Event Sourcing** · **Materialized View** · **Publisher-Subscriber**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
