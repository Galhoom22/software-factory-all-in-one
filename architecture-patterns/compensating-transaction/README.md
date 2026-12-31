# Compensating Transaction

| | |
|--|--|
| **Family** | Consistency |
| **Intent** | Undo or neutralize prior steps when a multi-step distributed operation fails midway. |
| **Also known as** | Compensation |
| **WAF pillars (source map)** | Reliability |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Distributed steps cannot share a classic ACID transaction; partial success leaves garbage.

## Naive approach and why it fails

- Hope all steps succeed
- Manual ops cleanup

## Solution

Define an inverse or neutralizing action per step; run compensations in reverse on failure.

## Analogy

A travel agent cancels the hotel if the flight booking fails after hold.

## Use when

- Saga steps across services
- Money movement with reversible holds
- Eventually consistent workflows

## Avoid when

- Single-database transaction is enough
- Steps are not safely reversible — redesign
- Compensation is more dangerous than accepting the partial state with alerts

## Simpler alternative first

1. One DB transaction
2. Outbox + retry until success without undo

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Saga libraries; explicit compensate methods; Laravel job chains with failure handlers — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Saga libraries; explicit compensate methods; Laravel job chains with failure handlers — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |

## Relations

- **Confused with:** Retry (forward) · Idempotent Consumer
- **Combines with:** **Saga** · **Idempotent Consumer** · **Scheduler Agent Supervisor**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction | 2026-11-28 |
