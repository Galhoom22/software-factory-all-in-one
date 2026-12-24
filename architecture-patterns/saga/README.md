# Saga

| | |
|--|--|
| **Family** | Consistency |
| **Intent** | Coordinate a sequence of local transactions across services with compensations on failure. |
| **Also known as** | Long-running transaction (distributed) |
| **WAF pillars (source map)** | Reliability |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

A business action spans multiple services or databases (reserve inventory, charge card, schedule shipment). Classic ACID across those boundaries is unavailable or toxic (2PC latency, availability coupling).

Forces: eventual consistency vs user-visible partial states; compensation safety; idempotent steps; who owns the workflow (orchestrator vs choreography).

## Naive approach and why it fails

- Distributed two-phase commit across every service — availability and ops cost explode.
- Fire steps with no undo plan — operators clean up by hand after every partial failure.
- One giant shared database “so we can transaction” — fake distribution; coupling returns.

## Solution

Model the action as a sequence of **local transactions** plus either:

- **Orchestration:** a supervisor advances steps and triggers compensations on failure, or
- **Choreography:** each service emits events; peers react (see Choreography pack).

Every step must be idempotent or guarded; every forward step that can fail mid-flight needs a compensating action (see Compensating Transaction). Persist saga state so restarts resume instead of double-charging.

## Analogy

A multi-city trip: book flight, then hotel, then transfer. If the hotel fails after the flight is held, the agent cancels the flight hold — not by inventing a global “trip lock” across airlines and hotels.

## Structure

| Participant | Role |
|-------------|------|
| Orchestrator (optional) | Drives steps and compensations |
| Participants | Local transactions + compensate |
| Saga store | Durable progress / correlation id |

```mermaid
sequenceDiagram
  participant O as Orchestrator
  participant A as Service A
  participant B as Service B
  O->>A: T1
  A-->>O: ok
  O->>B: T2
  B-->>O: fail
  O->>A: compensate T1
```

## Use when

- Orders across inventory/payment/shipping
- Multi-service workflows
- Need partial undo

## Avoid when

- Single DB transaction enough
- Compensations undefined

## Simpler alternative first

1. Modular monolith transaction
2. Outbox + eventual sync without multi-step undo

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Temporal/Cadence-style; custom orchestrator; Laravel workflow packages carefully — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Temporal/Cadence-style; custom orchestrator; Laravel workflow packages carefully — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Choreography (style) · Compensating Transaction (mechanism)
- **Combines with:** **Compensating Transaction** · **Idempotent Consumer** · **Publisher-Subscriber**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/saga | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
