# Judgment — markets, audiences and the law (will this work *there*, and is it allowed?)

**Last checked:** 2026-11-30. Laws, regulators and market facts change every year. Every legal or market fact taken from this guide or a [`markets/`](../markets/README.md) pack is verified on the official source for that country before it enters a product document, and legal conclusions are drafts for a qualified lawyer in that market, never legal advice.

Software that wins in one country fails or breaks the law in another. A card-only subscription struggles where most people pay cash; a dating or betting feature can be a crime in one market and a licensed business in the next; a newsletter sign-up that is fine in one country needs prior written consent for text messages in another. This guide is the **selector**: for each launch market it runs a **market-fit check**, a **legal check** and an **ethics check**, warns the person plainly when the idea does not fit, and opens only the matching market packs. The whole tree stays closed, and a pack is never pasted into a product (SF-35).

Open it in **planning** as soon as `my-project-requirements.md` names a market or an audience ([`01-STEPS.md`](../01-STEPS.md) step 1 and step 8), whenever a market is added, and in **implementation** when a change adds data collection, messaging, payments, AI decisions, content or an age group. Kit language: English only (SF-21).

Siblings: payment providers per country → [`payment-gateways.md`](payment-gateways.md). Locale craft (script, direction, plurals) → [`languages.md`](languages.md). What kind of business it is → [`business-domains.md`](business-domains.md). Refusing and the risk cycle → [`compliance-ethics-risk.md`](compliance-ethics-risk.md), which stays always on.

## Which pack

| The product launches in or targets … | Open |
|--------------------------------------|------|
| Egypt | [`egypt/`](../markets/egypt/README.md) |
| India | [`india/`](../markets/india/README.md) |
| Saudi Arabia, the United Arab Emirates, Qatar, Kuwait, Bahrain, Oman | [`gulf-gcc/`](../markets/gulf-gcc/README.md) |
| The United States (any state) | [`united-states/`](../markets/united-states/README.md) |
| The European Union, the European Economic Area, the United Kingdom, Switzerland | [`europe/`](../markets/europe/README.md) |
| Any other country | No pack yet: run § Any market without a pack, and propose a pack upstream from [`markets/_pack-template/`](../markets/_pack-template/README.md) when the market recurs |

A product with several markets opens one pack per market (at most three per pass); its rules are the **union** of the strictest ones, unless the product deliberately ships a different flow per market.

## 1. Market-fit check (mandatory per launch market)

Score each factor **Fits**, **Adapt** or **Blocks**, with one line of evidence (a pack line, an official statistic, a competitor that exists or failed).

| Factor | Ask |
|--------|-----|
| **Problem and demand** | Do people here have this problem, and how do they solve it today (an informal workaround, a local app, nothing)? |
| **Willingness and ability to pay** | Price relative to local income; who pays (the user, the employer, the family); is a subscription normal here or is one-time or pay-per-use expected? |
| **Payment rails** | Can the target audience actually pay this way (cards, wallets, instant transfers, cash on delivery, bank transfer, invoices)? See [`payment-gateways.md`](payment-gateways.md). |
| **Trust** | What makes people trust a new service here (cash on delivery, a phone number, local reviews, a known brand, a physical address, a regulator's licence)? |
| **Language and culture** | Interface languages and dialect, text direction, imagery, humour, gender norms, religious calendar and holidays, names and address formats. |
| **Devices and connectivity** | Typical phone class and operating system, data costs, network quality outside the capital, desktop share for B2B. |
| **Channels** | How users discover and talk to a business here (search, social, messaging apps, marketplaces, agents, sales teams). |
| **Operations** | Delivery, addresses, customer support hours and language, local partners needed. |
| **Competition and local alternatives** | Who already serves this audience, and why would they switch? |
| **Law** | Result of § 2: any **Prohibited** or unmet **Licensed** row blocks. |

**Verdict per market:** **Go** (no Blocks), **Adapt** (Blocks that a written change removes; list the changes), **No-go** (a Block that no reasonable change removes, including any Prohibited legal row). An Adapt or No-go is reported to the person before planning continues.

## 2. Legal check (mandatory per launch market)

List every capability the product has (from the requirements: accounts, payments, messaging, content, AI, location, minors, health, finance …) and classify each one in each market:

| Class | Meaning | What the agent does |
|-------|---------|---------------------|
| **Allowed** | Ordinary rules apply (privacy, consumer, tax, accessibility). | Add the rules to COMPLIANCE and SECURITY with IDs. |
| **Licensed** | Legal only with a licence, a registration, a local entity, a licensed partner or a regulator's approval. | Blocking question: who holds the licence or partner? Plan stays Adapt until answered. |
| **Restricted** | Legal with heavy conditions (data residency, content filtering, age verification, prior consent, local representative). | Each condition becomes a requirement and a test; cost and timeline noted. |
| **Prohibited** | A crime or banned activity in that market. | **No-go** for that capability in that market. The agent never designs a way around it. |

Then check the data laws for the whole product in each market: lawful basis or consent, children's data, sensitive data, cross-border transfer and residency, breach notification, data-subject rights, retention, registration or a local representative. The packs list each market's laws by area.

## 3. Ethics check (always, even where the law allows it)

Refuse or redesign, with Candor (SF-07), anything that:

- deceives or pressures users (fake scarcity, hidden fees, confirm-shaming, cancellation mazes, fake reviews or social proof);
- exploits vulnerable audiences (children, people in debt, people with addictions, patients, people in crisis);
- profiles, scores or makes significant decisions about people without transparency and a human path to appeal;
- surveils users, workers or family members beyond a clear, stated purpose;
- puts users at risk from their own government, family or community where that risk is foreseeable (sensitive identities, political or religious speech, location);
- shifts legal risk onto users without telling them (they become the unlicensed seller, driver, lender or advertiser).

Ethics findings are reported exactly like legal ones, with a safer alternative.

## How to warn the person

Say it early, plainly, once, in the person's words, before more planning work:

```text
Market check — <market>: <Go | Adapt | No-go>
Why: <the factor or law, in one or two sentences, naming the law or regulator>
What would make it work: <the change, the licence, the partner, or another market>
Recommendation: <one choice and its reason>
Verify with: <official source> and a qualified lawyer in <market> before launch
```

Never soften a Prohibited row into "risky". Never bury a No-go in a long document. If the person still wants a Prohibited capability in that market, refuse it (SF-07) and continue with the rest of the plan.

## Target audience (record it, then design for it)

For each market, write 1–3 audience segments in the product's BRD: who they are (age band, role, income band), their device and connectivity, their language and script, how they pay, what makes them trust a service, where they hear about products, and what they use today. Every later choice (price, payment methods, onboarding, copy, support channel) cites a segment. A product "for everyone" is a product for no one; ask a blocking question when the requirements do not say who.

## Record it in the product

Write the **Market** line in `requirements.md` § 1 and the details in BRD (audience), COMPLIANCE (laws, with each market's rows and IDs) and DECISIONS (verdicts and adaptations):

```text
Market decision
Markets:          <country or region list>
Verdicts:         <market: Go | Adapt (changes) | No-go (reason)>
Audience:         <segment per market, one line each>
Legal classes:    <capability × market: Allowed / Licensed / Restricted / Prohibited>
Licences needed:  <licence or partner, owner, status>
Verified on:      <official sources and dates>; lawyer review: <pending | done, date>
```

## Any market without a pack

1. Find the official sources: the national data-protection authority, the consumer-protection authority, the central bank or financial regulator, the telecom regulator, the tax authority, the e-commerce or digital-economy law, the cybercrime law.
2. Run §§ 1–3 with those sources; mark every unverified fact as unverified.
3. Use the closest pack only as a list of questions to ask, never as that country's law.
4. Recommend a local lawyer review before launch.

## Adopt

| Idea | Lands in |
|------|----------|
| Market-fit verdict per launch market before features | `requirements.md` § 1 · BRD · DECISIONS |
| Capability × market legal classes | COMPLIANCE · SECURITY · SRS NFRs |
| Audience segments drive price, payments, onboarding and support | BRD · PRD · DESIGN |
| Strictest-rule union for multi-market products | COMPLIANCE |
| Plain early warning with a safer alternative | The conversation · DECISIONS |

## Forbid

| Do not | Why |
|--------|-----|
| State a law from memory or from a pack without checking the official source | Laws change; a wrong rule is worse than none |
| Design a workaround for a Prohibited capability | Breaks the law and Candor (SF-07) |
| Assume one country's habits (cards, subscriptions, English) hold elsewhere | The most common cause of market failure |
| Treat the Gulf, Europe or "the Arab world" as one legal system | Each country (and some free zones) has its own law |
| Copy a pack's tables into the product unchanged | The product's COMPLIANCE owns its rules with its own IDs |
| Present the analysis as legal advice | It is a draft for a qualified lawyer |

## Worked scenarios

### 1) Sports-betting app for the Gulf

```text
Market check — Saudi Arabia: No-go
Why: gambling is prohibited; the capability is the product's core.
What would make it work: a free-to-play prediction game with no stakes or prizes of value, after a local legal review; or other markets with a licensing regime.
```

### 2) Card-only monthly subscription for Egyptian consumers

```text
Market check — Egypt: Adapt
Why: price sensitivity and a large share of users without a card make a card-only subscription a weak fit.
What would make it work: wallet and instant-transfer payments, prepaid passes or a lower local tier, a free tier that proves value first.
```

### 3) Marketing text messages in the United States

```text
Market check — United States: Adapt (legal)
Why: automated marketing texts need the recipient's prior express written consent under the federal telephone consumer law, with heavy per-message penalties.
What would make it work: an explicit, unchecked opt-in, stored proof of consent, STOP handling, quiet hours.
```

## Day workflow hook

When a day's change adds data collection, a new message channel, a payment method, an AI decision, user-generated content or a new age group, re-run § 2 for that capability in every launch market and update COMPLIANCE in the same change.

## Sources

| Source | Checked |
|--------|---------|
| EU AI Act application timeline — https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai | 2026-12-22 |
| UAE data protection laws — https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws | 2026-11-30 |
| California Consumer Privacy Act — https://oag.ca.gov/privacy/ccpa | 2026-11-30 |
