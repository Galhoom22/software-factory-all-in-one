# Claim Check

| | |
|--|--|
| **Family** | Messaging |
| **Intent** | Send a small claim (token) on the bus and store the large payload elsewhere. |
| **Also known as** | Claim-check pattern |
| **WAF pillars (source map)** | Reliability, Security, Cost Optimization, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Huge messages clog the bus, blow size limits, or leak sensitive payloads into logs.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Put entire PDFs/blobs in every queue message.

## Solution

Upload payload to durable store; publish claim id + metadata; consumers fetch by claim.

## Analogy

Coat-check ticket: the ticket is small; the coat stays in the closet until claimed.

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

- Payloads exceed bus limits
- Many consumers should not all receive the bytes
- Need retention separate from message TTL

## Avoid when

- Messages are already small
- Store and bus share one tightly coupled product with no size issue

## Simpler alternative first

1. Pass URL to existing object storage
2. Compress if still under limits

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | S3/R2/local disk + queue; Laravel Storage + jobs — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | S3/R2/local disk + queue; Laravel Storage + jobs — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Valet Key (client direct access) · Competing Consumers
- **Combines with:** **Competing Consumers** · **Asynchronous Request-Reply** · **Quarantine**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/claim-check | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
