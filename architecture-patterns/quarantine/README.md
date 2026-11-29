# Quarantine

| | |
|--|--|
| **Family** | Security / supply |
| **Intent** | Hold external assets until they pass agreed quality/security checks. |
| **Also known as** | — |
| **WAF pillars (source map)** | Security, Operational Excellence |

Open only after [`07-judgment/architecture-patterns.md`](../../07-judgment/architecture-patterns.md) names this pack. How to apply any pack (steps, tests, trade-offs, review checklist) is in [the library README](../README.md#applying-a-pack).

## Problem and forces

Untrusted uploads or dependencies enter production paths unchecked.

Forces typically include reliability under partial failure, operable complexity, cost of idle capacity, and security boundaries for untrusted clients or partners.

## Naive approach and why it fails

- Serve uploads immediately
- npm install without review gates

## Solution

Landing zone → scan/validate → promote; reject or isolate failures.

## Analogy

Customs holds parcels for inspection before they enter the warehouse floor.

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

- User uploads
- Third-party artifacts
- Model/prompt packs from outside

## Avoid when

- Fully trusted internal artifacts with other controls
- Checks that never promote (dead quarantine)

## Simpler alternative first

1. Sync antivirus on upload
2. CI dependency scanning

## Platform-native first

| Platform | Prefer this first |
|----------|-------------------|
| Laravel / PHP | Object storage lifecycle; CI gates; Laravel upload pipelines — see `technologies/laravel/`, `technologies/php/` |
| Node / JavaScript | Object storage lifecycle; CI gates; Laravel upload pipelines — see `technologies/javascript/`, `technologies/nextjs/` when SSR/BFF |
| Cloud / edge | Managed queues, gateways, identity, and health probes before bespoke clusters |

## Relations

- **Confused with:** Gatekeeper · Valet Key
- **Combines with:** **Claim Check** · **Valet Key** · **Health Endpoint Monitoring**

## Sources

| Source | Checked |
|--------|---------|
| https://learn.microsoft.com/en-us/azure/architecture/patterns/quarantine | 2026-11-28 |
| Microsoft Learn — Cloud design patterns catalog | 2026-11-28 |
