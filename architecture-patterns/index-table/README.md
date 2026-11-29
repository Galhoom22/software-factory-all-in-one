# Index Table

| | |
|--|--|
| **Family** | Data |
| **Intent** | Maintain secondary indexes (tables) for query fields the primary store cannot filter efficiently. |
| **Also known as** | Secondary index table |
| **WAF pillars (source map)** | Reliability, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Primary key access is fine; queries by other attributes scan or fan out painfully.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Full scans
- Duplicate entire entities per query

## Solution

Separate index records mapping attribute → primary key(s); update indexes on write.

## Analogy

A library card catalog by author and by subject pointing to the same shelf code.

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

- Key-value / document stores without rich secondary indexes
- Known query patterns

## Avoid when

- Relational DB already indexes the columns
- Unbounded fan-out indexes

## Simpler alternative first

1. Native DB indexes
2. Search engine for text

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Elastic/OpenSearch; DynamoDB GSIs conceptually; Postgres indexes first — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Elastic/OpenSearch; DynamoDB GSIs conceptually; Postgres indexes first — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Materialized View · Sharding
- **Combines with:** **Sharding** · **CQRS** · **Cache-Aside**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/index-table | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
