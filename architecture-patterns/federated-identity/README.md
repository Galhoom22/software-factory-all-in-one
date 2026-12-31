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

## Naive approach and why it fails

- Roll your own password DB without expertise.

## Solution

OIDC/SAML (or platform auth) issues tokens; app authorizes on claims/roles.

## Analogy

A venue trusts stadium season-pass scanners instead of issuing its own IDs at every door.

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

## Relations

- **Confused with:** Gatekeeper (request sanitize) · Valet Key (resource token)
- **Combines with:** **Gatekeeper** · **Backends for Frontends**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/federated-identity | 2026-11-28 |
