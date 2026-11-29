# Valet Key

| | |
|--|--|
| **Family** | Security / data access |
| **Intent** | Issue a restricted time-bound token so clients upload/download directly to a resource. |
| **Also known as** | Pre-signed URL / SAS |
| **WAF pillars (source map)** | Security, Cost Optimization, Performance Efficiency |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Proxying large blobs through the app burns bandwidth and becomes a bottleneck.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- App streams every file
- Public buckets

## Solution

App authorizes then mints scoped key; client talks to storage; key expires.

## Analogy

A valet key starts the car but does not open the glove box.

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

- Uploads/downloads
- CDN private objects
- Reduce app egress

## Avoid when

- Tiny files where proxy is fine
- Tokens without scope/expiry

## Simpler alternative first

1. App proxy with auth
2. Static Content Hosting for public assets

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | S3 pre-signed URLs; Azure SAS conceptually; Laravel temporary URLs — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | S3 pre-signed URLs; Azure SAS conceptually; Laravel temporary URLs — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Federated Identity · Claim Check
- **Combines with:** **Static Content Hosting** · **Quarantine** · **Gatekeeper**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
