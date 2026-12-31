# Egypt

| | |
|--|--|
| **Market** | Egypt |
| **Covers** | Egypt (consumer and business products) |
| **Last checked** | 2026-11-30, data protection 2026-12-24, media licence 2026-12-25, job platforms 2026-12-31 — verify every fact on the official source before use |

Open only after [`07-judgment/markets.md`](../../07-judgment/markets.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack). Legal content is a starting list for a qualified lawyer, not legal advice.

## Market snapshot

- About 99 million internet users, roughly 82 % of the population, and cellular connections equal to about 107 % of the population at the end of 2026 (DataReportal, *Digital 2027: Egypt*). Usage is overwhelmingly on phones.
- A young population, the largest Arabic-speaking market, concentrated in Greater Cairo, Alexandria and the Delta; quality of connectivity and logistics drops outside the large cities.
- The Egyptian pound (EGP) has been devalued repeatedly since 2022; prices in foreign currency feel expensive and change, and price sensitivity is high across most consumer segments.
- A large informal economy and many people without a bank card, alongside fast growth of mobile wallets and the national instant-payment network.

## Target audience

- **Young urban consumers** — phone-first, social-media and messaging-first, price-sensitive, comparison shoppers, respond to offers and bundles.
- **Families** — decisions shared; a parent often pays for children and older relatives; trust in recommendations from people they know.
- **Small businesses and shops** — run on the phone and the dominant messaging app, cash-heavy, little time for setup; value simple tools that save money or bring customers.
- **Professionals and companies (B2B)** — expect Arabic and English, invoices that meet the tax authority's e-invoice rules, local support, and sales by relationship.
- **Trust signals that work** — cash on delivery or pay-after-service, a reachable phone or messaging number, real local reviews, a physical address, a known partner or bank.

## Language, culture and design

- Arabic first, right-to-left, with Egyptian colloquial Arabic for friendly consumer copy and Modern Standard Arabic for formal and legal text; English for many B2B and tech audiences. Follow [`languages/arabic/`](../../languages/arabic/README.md).
- Eastern Arabic or Western digits: choose per audience and keep consistent; phone numbers in local and international format (`+20`).
- The Friday–Saturday weekend for government and many businesses; Ramadan shifts activity to late evening and changes delivery and support peaks; both Islamic and Coptic holidays matter.
- Addresses are often descriptive (landmarks, building, floor, apartment); let users drop a map pin and add directions.

## Payments and pricing

- Expect **cash on delivery**, mobile wallets run by telecom operators and banks, the national instant-payment network, the national debit card scheme, cash-payment networks at retail outlets, and cards for a smaller, wealthier segment. Providers and their coverage: [`payment-gateways.md`](../../07-judgment/payment-gateways.md) § Egypt.
- Price in EGP for consumers, with small, frequent payments (weekly, prepaid packs, pay-per-use) often beating monthly subscriptions; free tiers that prove value first.
- Recheck prices after currency moves; never show a price you cannot honour at checkout.

## Laws by area

| Area | Law or regime | What it means for software | Authority |
|------|---------------|----------------------------|-----------|
| Personal data | Personal Data Protection Law No. 151 of 2020 | Consent or another lawful basis, purpose limits, data-subject rights, breach notification, extra rules for sensitive data (health, financial, biometric, children, religious and political views) and for marketing; cross-border transfer and licensing duties. Its executive regulations came at the end of 2025 and their year of grace has run out, so plan as if every duty is in force: a licence or permit from the Center for the kinds of processing it names, among them sensitive data, direct electronic marketing and transfers abroad. Confirm the product's licence class with the Center or a lawyer before launch. | Personal Data Protection Center |
| Cybercrime and content | Anti-Cyber and Information Technology Crimes Law No. 175 of 2018 | Duties on service providers to retain user and traffic data and cooperate with authorities; criminal liability for content and for sites that harm national security or public morals; blocking of websites. | Public prosecution, telecom regulator |
| Press and media | Law No. 180 of 2018 | A site or app that carries press, media or advertising content under a name of its own is founded or run only with a licence from the Council; without one it can be blocked. Personal accounts and blogs with 5,000 followers or more fall under its content rules too. | Supreme Council for Media Regulation |
| Children on social media | Joint decision of the media and telecom regulators, reported in September 2026 | Reported terms: no personal account under 13; from 13 to under 15 only in a safe mode that is on by default and that the child cannot switch off alone; age checks that collect little data; a review of existing accounts; a way to appeal; about three months to comply, so already due or nearly. Read the decision itself before you build a social feature: its text could not be opened here. | Supreme Council for Media Regulation, National Telecom Regulatory Authority |
| Consumer protection | Consumer Protection Law No. 181 of 2018 | Clear Arabic information about the seller, the product, the full price and delivery; return and exchange rights for goods; rules for distance selling and advertising. | Consumer Protection Agency |
| Jobs and recruitment | Labour Law No. 14 of 2025, Articles 40 to 52 | Placing Egyptians in jobs, at home or abroad, through websites, pages or electronic platforms needs a licence of the Ministry of Labour (Article 52; for up to a year, fee between EGP 1,000 and 10,000), unless a licensed agency does it. Placement bodies may take money from the employer; a worker may not be charged for being placed, except that a licensed agency may take up to 1 % of the first year's wage (Article 43). Whether a board that only shows advertisements "places" people is not said: ask a lawyer before the first paid vacancy. | Ministry of Labour |
| Electronic signature | Electronic Signature Law No. 15 of 2004 | Legal weight of e-signatures depends on licensed certification; plain click-to-accept may not be enough for some contracts. | Information Technology Industry Development Agency |
| Banking and payments | Central Bank and Banking System Law No. 194 of 2020 | Payment services, e-money and wallets need a central-bank licence or a licensed partner; issuing, trading or promoting crypto-assets without a licence is prohibited. | Central Bank of Egypt |
| Non-bank finance | Consumer Finance Law No. 18 of 2020 and the non-bank finance rules | Consumer lending, buy-now-pay-later and microfinance need a licence. | Financial Regulatory Authority |
| Telecom | Telecommunication Regulation Law No. 10 of 2003 | Telecom services (including some internet calling services) and certain equipment need licences; check before offering calling, SMS gateways or connectivity. | National Telecom Regulatory Authority |
| Tax | Value Added Tax Law No. 67 of 2016 and the tax authority's e-invoice and e-receipt systems | VAT on most goods and services (standard rate 14 % at the time of checking); B2B e-invoices and B2C e-receipts must be issued through the tax authority's systems; foreign digital-service sellers may have to register. | Egyptian Tax Authority |
| Ride-hailing | Law No. 87 of 2018 on passenger land transport using information technology | Ride-hailing platforms need a licence and must meet data and driver requirements. | Ministry of Transport |

## Restricted and licensed activities

| Activity | Class | Note |
|----------|-------|------|
| Gambling and betting with stakes | Prohibited | Do not build for Egyptian users. |
| Crypto-asset trading, issuing or promotion | Licensed | Banned without a central-bank licence: the plan stays blocked until the licence or licensed route is confirmed in writing; building it without one is a crime. |
| Payments, wallets, stored value | Licensed | Through a licensed bank or payment provider. |
| Lending, buy-now-pay-later, microfinance | Licensed | Financial Regulatory Authority licence or licensed partner. |
| Ride-hailing | Licensed | Passenger-transport licence; driver vetting. |
| Delivery with drivers | Restricted until checked | The ride-hailing law covers passengers, not parcels or food; ask a lawyer which transport, postal or trade licence applies. |
| Telemedicine, online pharmacy, medical advice | Licensed | Ministry of Health rules; pharmacies and practitioners licensed. |
| Internet calling and SMS gateways | Licensed / Restricted | Check the telecom regulator before building. |
| Dating and matchmaking | Restricted (high ethical risk) | Public-morals provisions are enforced against users; LGBT users face prosecution. Build only with strong safety and privacy, and assess the risk to users. |
| News, media, advertising-content, political or religious platforms | Licensed / Restricted | A licence from the media council first (see *Press and media* above); then content liability and blocking risk: moderation and a local legal review. |
| Drone delivery or drone imagery | Licensed / Restricted | Requires approvals. |
| Alcohol sales online | Restricted | Licensed sellers only; age checks. |
| Job boards, recruitment and matching people with employers | Licensed | Ministry of Labour (see *Jobs and recruitment* above); a fee from the person looking for work is the riskiest part. |
| Ordinary e-commerce, SaaS, education, productivity | Allowed | Consumer, data and tax rules apply. |

## Infrastructure and delivery

- Mostly Android, many low- and mid-range phones with limited storage and memory; optimise app size, battery and data use; support older Android versions.
- Mobile data is paid per gigabyte for many users: compress images, cache, avoid autoplay video, offer a lite mode.
- Logistics: courier networks cover the large cities well; cash collection, failed deliveries and returns are common, so design for them.
- Hosting: check whether the product's sector or the data law requires local hosting or a transfer licence before choosing a region.

## Ideas that fail here

- **Card-only monthly subscriptions for consumers** → a large share cannot or will not pay by card monthly → wallets, instant transfers, prepaid passes, cash collection.
- **Prices in US dollars** → feel expensive and unstable → EGP pricing reviewed after currency moves.
- **English-only or translated-by-machine Arabic** → low trust and comprehension → native Arabic copy, colloquial for consumers.
- **Heavy, desktop-first apps** → slow on typical phones and data plans → lightweight, mobile-first.
- **Email-only support** → users expect phone or messaging → a messaging support channel with Arabic agents.
- **Anything that needs a licence nobody on the team holds** (payments, lending, rides) → blocked at launch → a licensed partner from day one.

## Best practices

1. **Design for the phone and the price** — small app, offline tolerance, low data use, prices that fit weekly budgets.
2. **Offer the payment methods people use** — cash on delivery and wallets beside cards, with clear fees and confirmation by SMS or messaging.
3. **Earn trust visibly** — a real support number, Arabic support, clear return and refund terms, social proof only when real.
4. **Native Arabic UX** — right-to-left layouts tested on real devices, colloquial microcopy where it fits, both digit styles handled.
5. **Plan for failed deliveries and cash reconciliation** in operations and in the data model.
6. **Comply with e-invoicing from the start** for B2B products; it shapes the invoice data model.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Launching with cards only | Most of the audience cannot pay | Wallets, instant transfers and cash on delivery in scope |
| Pricing copied from another market | No conversions | Local price research; EGP tiers |
| Ignoring the data law because its regulations were missing for years | Fines, licence problems, lost B2B deals | Data map, consent records, transfer checks |
| Building a payments or lending feature without a licensed partner | Shut down at launch | Licence route as a blocking question |
| Desktop-first, heavy pages | High bounce on typical phones | Performance budget on a mid-range Android device |
| Machine-translated Arabic | Users distrust the product | Native copywriters and review |

## Launch readiness checklist

- [ ] Market-fit verdict and audience segments recorded in BRD and DECISIONS.
- [ ] Every capability classified (Allowed / Licensed / Restricted / Prohibited) and every licence owned or partnered.
- [ ] Data law: lawful bases, consents, sensitive-data rules, transfer and hosting decision checked with a lawyer.
- [ ] Media content: licence question answered. Social features: age bands and safe mode checked against the 2026 decision.
- [ ] Payment methods the audience uses are live, including cash or wallet paths.
- [ ] Arabic copy reviewed by a native speaker; RTL tested on mid-range Android phones.
- [ ] Tax: VAT and e-invoice or e-receipt obligations handled.
- [ ] Support reachable by phone or messaging in Arabic.

## Kit homes

- [`payment-gateways.md`](../../07-judgment/payment-gateways.md) § Egypt · [`languages/arabic/`](../../languages/arabic/README.md) · [`compliance-ethics-risk.md`](../../07-judgment/compliance-ethics-risk.md).
- [`business-domains/`](../../business-domains/README.md) — the vertical's own rules.

## Sources

| Source | Checked |
|--------|---------|
| DataReportal, *Digital 2027: Egypt* — https://datareportal.com/reports/digital-2027-egypt | 2026-12-22 |
| Press and media Law No. 180 of 2018, Articles 1, 6 and 19 (Arabic text) — https://www.wipo.int/wipolex/en/text/578755 | 2026-12-25 |
| Labour Law No. 14 of 2025 (official gazette, 3 May 2025, Arabic) — https://eta.gov.eg/sites/default/files/2026-03/law.no_.14.of_.2025.pdf | 2026-12-31 |
| Information Technology Industry Development Agency — https://itida.gov.eg/English/Pages/default.aspx | 2026-11-30 |

Also official, not confirmed automatically (the site refused the check or the page did not mention the law); verify before relying: the September 2026 decision on children's social-media accounts (tra.gov.eg; its terms are known here from a search extract of the regulator's announcement and from the press), the Central Bank of Egypt (cbe.org.eg), the Personal Data Protection Center (pdpc.gov.eg; the end of the grace period is known here from several law firms, not from the Center itself), the National Telecom Regulatory Authority, the Egyptian Tax Authority and the Consumer Protection Agency, plus the official gazette text of each law listed above.
