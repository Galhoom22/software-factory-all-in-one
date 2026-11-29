# Security basics for system design

| | |
|--|--|
| **Family** | Security |
| **Kind** | concept |
| **Intent** | Bake authn/z, transport security, secrets, and least privilege into the design sketch — not as afterthought. |
| **WAF pillars (lens)** | Security, Reliability |

Open only after [`07-judgment/system-design.md`](../../07-judgment/system-design.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Designs that ignore trust boundaries ship open admin routes and plain-text secrets.

## Naive approach and why it fails

- Security later
- VPN as the only control

## Solution

TLS everywhere meaningful; authenticate every public API; authorize at the resource; store secrets outside images; validate input at edges. Point to product SECURITY docs and architecture-patterns gatekeeper/federated-identity when needed.

## Analogy

Locks on doors plus ID checks — not a sign saying 'please don't steal'.

## Use when

- Every public system
- Multi-tenant designs

## Avoid when

- Security theater without threat model

## Simpler alternative first

1. Platform IdP + managed secrets

## Platform-native first

| Stack | Prefer first |
|-------|----------------|
| Laravel / PHP | Queues, cache, HTTP client, Sanctum/Socialite, health routes — see `technologies/laravel/` |
| Node / Next | Platform queues, Redis, edge/CDN, Auth.js — see `technologies/javascript/`, `technologies/nextjs/` |
| Cloud | Managed LB, CDN, DB multi-AZ, object storage before bespoke clusters |

## Relations

- **Confused with:** reverse-proxy (TLS feature only)
- **Combines with:** **design-method** · **dns** · **application-layer**

## Sources

| Source | Checked |
|--------|---------|
| https://github.com/donnemartin/system-design-primer (topic inspiration — original prose here) | 2026-11-28 |
| Azure Well-Architected pillars (lens only) | 2026-11-28 |
