# Messaging Bridge

| | |
|--|--|
| **Family** | Integration |
| **Intent** | Connect incompatible messaging systems through an intermediary bridge. |
| **Also known as** | Bridge |
| **WAF pillars (source map)** | Cost Optimization, Operational Excellence |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Team A’s bus cannot talk to Team B’s bus (protocols, clouds, on-prem).

## Naive approach and why it fails

- Dual-write from producers
- Point-to-point adapters everywhere

## Solution

Bridge consumes from one system and publishes to the other with mapping and durability.

## Analogy

A railroad gauge-change facility moves cargo between incompatible tracks.

## Use when

- Cloud ↔ on-prem messaging
- Vendor bus migration
- Partner integrations

## Avoid when

- Same bus technology already
- Simple HTTP callback is enough

## Simpler alternative first

1. Anti-Corruption Layer over HTTP
2. One shared bus

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Kafka Connect-style bridges; queue workers that republish — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Kafka Connect-style bridges; queue workers that republish — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |

## Relations

- **Confused with:** Anti-Corruption Layer · Ambassador
- **Combines with:** **Claim Check** · **Idempotent Consumer** · **Pipes and Filters**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/messaging-bridge | 2026-11-28 |
