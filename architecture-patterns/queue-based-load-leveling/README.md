# Queue-Based Load Leveling

| | |
|--|--|
| **Family** | Messaging / scale |
| **Intent** | Buffer work on a queue so consumers process at a steady rate under spikes. |
| **Also known as** | Load leveling |
| **WAF pillars (source map)** | Reliability, Cost Optimization, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Ingress spikes (uploads, webhooks, report requests) exceed what processors can finish in real time. Synchronous handling times out or autoscales wastefully.

Forces: acceptable lag; poison messages; duplicate delivery; cost of always-on peak capacity.

## Naive approach and why it fails

- Autoscale application servers on every spike with heavy inline work — cost and cold starts.
- Drop or timeout requests under load — user-visible failure for work that could wait.

## Solution

Accept work quickly onto a durable queue; process at a steady consumer rate (scale consumers independently). Return 202/accepted with a status URL when the user must track progress (Asynchronous Request-Reply). Pair with Competing Consumers for throughput and Idempotent Consumer for at-least-once buses.

## Analogy

A ticket window takes coats into a cloakroom faster than attendants hang them — the queue is the cloakroom rail; attendants work at a sustainable pace.

## Structure

| Participant | Role |
|-------------|------|
| Producer / API | Enqueues; responds fast |
| Queue | Absorbs spikes |
| Consumers | Drain at controlled rate |

```mermaid
flowchart LR
  Spike[Spike ingress] --> API
  API --> Q[(Queue)]
  Q --> W1[Worker]
  Q --> W2[Worker]
  W1 --> Downstream
  W2 --> Downstream
```

## Use when

- Burst uploads/orders
- Downstream has hard RPS limits
- Decouple producers from consumers

## Avoid when

- Need sync answers with no lag
- Queue without lag SLOs/alerts

## Simpler alternative first

1. Rate Limiting at edge
2. Fast autoscale if cold-start allows

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Any durable queue; Laravel queues; SQS — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Any durable queue; Laravel queues; SQS — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Throttling · Competing Consumers
- **Combines with:** **Competing Consumers** · **Priority Queue** · **Circuit Breaker**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
