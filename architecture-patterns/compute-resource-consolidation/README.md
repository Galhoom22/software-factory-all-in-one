# Compute Resource Consolidation

| | |
|--|--|
| **Family** | Cost / ops |
| **Intent** | Run multiple tasks in one compute unit when isolation cost exceeds the benefit. |
| **Also known as** | Packing / consolidation |
| **WAF pillars (source map)** | Cost Optimization, Operational Excellence, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Many tiny services each pay idle compute and ops tax.

## Naive approach and why it fails

- Microservice per function regardless of load.

## Solution

Colocate related workloads in one process/container/VM with clear module boundaries.

## Analogy

A food-truck kitchen shares one grill for several menu items instead of three trucks.

## Use when

- Low traffic modules
- Cost pressure on many idle instances
- Team owns a modular monolith well

## Avoid when

- Hard isolation or scale axes differ wildly
- Blast radius requires Bulkhead/stamps
- Compliance mandates separate hosts

## Simpler alternative first

1. Keep separate services if already healthy
2. Serverless with scale-to-zero

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Modular monolith; multi-command workers; k8s multi-container carefully — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Modular monolith; multi-command workers; k8s multi-container carefully — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |

## Relations

- **Confused with:** Sidecar (companion process) · Bulkhead (isolate, opposite pressure)
- **Combines with:** **Pipes and Filters** · **External Configuration Store**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/compute-resource-consolidation | 2026-11-28 |
