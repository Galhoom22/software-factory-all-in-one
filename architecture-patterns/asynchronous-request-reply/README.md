# Asynchronous Request-Reply

| | |
|--|--|
| **Family** | Messaging / UX |
| **Intent** | Accept work quickly, process asynchronously, and give the client a clear way to learn the result. |
| **Also known as** | Async request-response |
| **WAF pillars (source map)** | Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Long backend work blocks HTTP until timeout; clients retry and duplicate work.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Keep the request open for minutes; increase timeouts everywhere.

## Solution

Return 202 + correlation id (or poll/webhook URL); process on a queue; publish completion.

## Analogy

A dry-cleaner ticket: you leave clothes, get a claim number, return later for the finished item.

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

- Exports, AI jobs, payments settlement
- Frontends need immediate acknowledgment
- Backend duration is unpredictable

## Avoid when

- Work finishes in tens of milliseconds
- Client can wait on a stream/WebSocket already in place
- Fire-and-forget with no need for a result

## Simpler alternative first

1. Sync endpoint
2. Queue job + email when done without a status API

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel queues + job status table; Node Bull/SQS + status route — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel queues + job status table; Node Bull/SQS + status route — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Publisher-Subscriber (broadcast) · Queue-Based Load Leveling (buffer only)
- **Combines with:** **Competing Consumers** · **Idempotent Consumer** · **Claim Check**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
