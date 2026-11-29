# Choreography

| | |
|--|--|
| **Family** | Messaging / workflow |
| **Intent** | Let services react to events to complete a business flow without a central orchestrator. |
| **Also known as** | Event-driven choreography |
| **WAF pillars (source map)** | Operational Excellence, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

A central orchestrator becomes a bottleneck and knows every step of every flow.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- One workflow engine hard-codes every transition and owns all callbacks.

## Solution

Services publish domain events; peers subscribe and act; overall progress emerges from reactions.

## Analogy

Street musicians each cue the next song from what they hear — no conductor on a podium.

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

- Loosely coupled services own their reactions
- Flows change often at the edges
- You accept eventual consistency

## Avoid when

- Compliance needs a single auditable state machine
- Saga orchestration is clearer for compensations
- Team cannot observe the distributed flow

## Simpler alternative first

1. In-process method calls in a modular monolith
2. Orchestrated Saga / workflow engine

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel events; message bus; domain events outbox — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel events; message bus; domain events outbox — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Publisher-Subscriber (transport) · Saga (consistency pattern) · Scheduler Agent Supervisor
- **Combines with:** **Publisher-Subscriber** · **Compensating Transaction** · **Idempotent Consumer**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/choreography | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
