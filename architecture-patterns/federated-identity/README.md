# Federated Identity

| | |
|--|--|
| **Family** | Security / identity |
| **Intent** | Delegate authentication to an external identity provider; app consumes claims. |
| **Also known as** | Federation / external IdP |
| **WAF pillars (source map)** | Reliability, Security, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

App-built login duplicates MFA, recovery, and compliance work poorly.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Roll your own password DB without expertise.

## Solution

OIDC/SAML (or platform auth) issues tokens; app authorizes on claims/roles.

## Analogy

A venue trusts stadium season-pass scanners instead of issuing its own IDs at every door.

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

- Enterprise SSO
- Social login
- Multiple apps one identity

## Avoid when

- Offline device with no IdP reachability plan
- Over-federating for a tiny internal tool with platform auth already

## Simpler alternative first

1. Framework first-party auth
2. Managed auth service

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Laravel Socialite / Sanctum+OIDC; NextAuth/Auth.js; platform IAM — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Laravel Socialite / Sanctum+OIDC; NextAuth/Auth.js; platform IAM — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Gatekeeper (request sanitize) · Valet Key (resource token)
- **Combines with:** **Gatekeeper** · **Backends for Frontends**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/federated-identity | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
