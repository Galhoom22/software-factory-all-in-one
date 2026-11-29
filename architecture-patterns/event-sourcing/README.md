# Event Sourcing

| | |
|--|--|
| **Family** | Data |
| **Intent** | Persist state as an append-only stream of domain events; rebuild views by replaying. |
| **Also known as** | — |
| **WAF pillars (source map)** | Reliability, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

You need audit, time-travel, or rebuildable projections; current-state rows erase history.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Overwrite rows; maintain ad-hoc audit tables that drift.

## Solution

Store events as source of truth; project read models; snapshots optional for speed.

## Analogy

A bank ledger of postings, not a sticky note of “current balance only.”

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

- Strong audit/compliance history
- Multiple projections from one stream
- Complex domain with clear events

## Avoid when

- Simple CRUD
- Team lacks event-versioning discipline
- Queries need ad-hoc joins across all history without projections

## Simpler alternative first

1. Audit log table + current state
2. CQRS without event store

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | EventStoreDB / Postgres event tables; Laravel event sourcing packages carefully — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | EventStoreDB / Postgres event tables; Laravel event sourcing packages carefully — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** CQRS (often paired) · Publisher-Subscriber (distribution)
- **Combines with:** **CQRS** · **Materialized View** · **Idempotent Consumer**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
