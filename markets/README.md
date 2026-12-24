# Markets library

On-demand reference for **launch markets**: who the audience is, how they pay and decide, what the law classifies as allowed, licensed, restricted or prohibited, which ideas fail there, best practices, common mistakes and a launch checklist. Prose is original, **English only** (SF-21) and **forever-generic**: no company, brand or product names; local services are described by role ("the national instant-payment network", "the dominant messaging app").

Every pack carries dated facts. Laws change: verify each one on the official source before it enters a product, and treat legal output as a draft for a qualified lawyer in that market.

## How to load

1. Open [`07-judgment/markets.md`](../07-judgment/markets.md) first. It runs the market-fit, legal and ethics checks and names the packs.
2. Open **at most 1–3** packs, one per launch market.
3. Distil what applies into the product's BRD (audience), COMPLIANCE (laws with IDs) and DECISIONS (verdicts); never paste or link a pack as a requirement (SF-35).

Siblings: [`payment-gateways.md`](../07-judgment/payment-gateways.md) (providers per country) · [`languages/`](../languages/README.md) (locale craft) · [`business-domains/`](../business-domains/README.md) (industry verticals).

## Index

| Pack | Market | Intent |
|------|--------|--------|
| [`egypt/`](egypt/README.md) | Egypt | Price-sensitive, mobile-first, Arabic-first users who trust cash and messaging; personal-data, cybercrime, central-bank and telecom licensing rules. |
| [`gulf-gcc/`](gulf-gcc/README.md) | Saudi Arabia, UAE, Qatar, Kuwait, Bahrain, Oman | High-income, near-universal internet, Arabic and English, strict content and data-residency rules that differ by country and free zone. |
| [`united-states/`](united-states/README.md) | United States | A federal patchwork: sector privacy laws, state privacy and AI laws, strict consent for calls and texts, litigation risk on accessibility and auto-renewal. |
| [`europe/`](europe/README.md) | European Union, EEA, United Kingdom, Switzerland | Rights-first regulation: GDPR, consumer withdrawal rights, cookie consent, accessibility, platform and AI rules, with the UK and Switzerland separate. |
| [`india/`](india/README.md) | India | UPI-first, INR, DPDP Act 2023, a national ban on online games with stakes; phone-first mass market. |

**Count:** 5 packs.

## Applying a pack

Each pack is **one file**: a dated market snapshot, the target audience, language and culture, payments and pricing, laws by area, restricted and licensed activities, infrastructure and delivery, ideas that fail here, best practices, common mistakes, a launch readiness checklist, kit homes and sources. What every pack shares lives here once.

1. **Verify before you copy.** Each law you keep is checked on the official source; write the check date next to its COMPLIANCE row. Then search for what the pack cannot know: laws passed or in force since its last check that touch the product (children, user content, AI, payments, subscriptions, games, data). Add what you find to the pack upstream.
2. **Classify every capability** against the pack's restricted-activities table; any Prohibited row is a No-go for that capability in that market.
3. **Write audience segments** from the pack's audience section, adjusted with the product's own research.
4. **Turn "ideas that fail here" into questions** for the person when the product matches one.
5. **Carry best practices into PRD and DESIGN, common mistakes into tests and review items, and the launch checklist into the actor's integration-test evidence.**

**Common misuse:** quoting a pack as legal advice, treating a region as one country, skipping verification because the pack "already says so", designing around a prohibition.

**Review checklist:** verdict per market recorded · every capability classified per market · laws verified with dates · lawyer review planned · no brand or company names copied into the product's rules.
