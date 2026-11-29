# Service communication

| | |
|--|--|
| **Family** | Networking |
| **Kind** | concept |
| **Intent** | Choose request/response vs messaging, and TCP/HTTP/RPC trade-offs for service calls. |
| **WAF pillars (lens)** | Reliability, Performance Efficiency, Security |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Chatty sync RPC meshes create latency and failure cascades; wrong protocol adds overhead.

## Naive approach and why it fails

- HTTP for huge binary streams without care
- Custom TCP everywhere

## Solution

Default HTTP/JSON or gRPC within the platform; use messaging for fan-out and decoupling. Know TCP vs UDP only when building protocols. Prefer idempotent APIs.

## Analogy

Phone call (sync) vs voicemail/mail (async) — different conversations.

## Use when

- Service APIs
- Event-driven designs

## Avoid when

- Exposing internal RPC to the public internet

## Simpler alternative first

1. In-process calls in a modular monolith

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** asynchronism · application-layer
- **Combines with:** **security-basics** · **load-balancer** · **architecture-patterns messaging packs**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
