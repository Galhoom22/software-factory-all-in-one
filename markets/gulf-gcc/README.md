# Gulf (GCC)

| | |
|--|--|
| **Market** | Gulf Cooperation Council countries |
| **Covers** | Saudi Arabia, the United Arab Emirates (federal law plus the financial free zones), Qatar, Kuwait, Bahrain, Oman |
| **Last checked** | 2026-11-30, UAE rules on children 2026-12-24, Saudi consumer law, e-invoicing and breach deadlines 2026-12-25 — verify every fact on the official source before use |

Open only after [`07-judgment/markets.md`](../../07-judgment/markets.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack). Legal content is a starting list for a qualified lawyer, not legal advice. **Six countries, six legal systems**: classify every capability per country, and inside the UAE check whether the business sits onshore or in a free zone with its own rules.

## Market snapshot

- Near-universal internet use (Saudi Arabia is reported at the 99 % cap, DataReportal *Digital 2027: Saudi Arabia*) and among the highest smartphone and card usage in the world.
- High average income, strong spending on convenience, delivery, entertainment and premium services; currencies pegged to the US dollar (the Kuwaiti dinar to a basket).
- Large expatriate populations, the majority of residents in the UAE, Qatar and Kuwait; Saudi Arabia has the largest citizen market and an active localisation (Saudisation) policy.
- Governments drive digital transformation: national digital identity, e-government, e-invoicing and cloud rules shape B2B and B2G software.

## Target audience

- **Citizens** — Arabic first, value local brands, family decisions, premium and fast service; women are a large and growing share of online buyers and of the workforce.
- **Expatriates** — English first (plus South Asian, Filipino and other languages), wide income range from executives to low-wage workers who send money home.
- **Businesses and government** — procurement through formal tenders and local partners, expect Arabic and English, local data hosting, local invoicing and support during local working hours.
- **Trust signals that work** — a local commercial registration and address, government or bank partnerships, phone wallets and local debit schemes, fast delivery, Arabic customer service.

## Language, culture and design

- Arabic (Gulf dialects in casual copy, Modern Standard Arabic for formal text) and English; full right-to-left support with [`languages/arabic/`](../../languages/arabic/README.md).
- Weekend is Friday–Saturday in most GCC countries; the UAE moved its government week to Monday–Friday with a short Friday in 2022. Ramadan and the two Eids change usage, shopping and support peaks; the Hijri calendar appears in government and HR contexts.
- Imagery and copy respect local norms: modest dress, no alcohol, gambling or romantic content in marketing, no content mocking religion, rulers or national symbols.
- National ID and residency-permit numbers are common identifiers; handle them as sensitive personal data.

## Payments and pricing

- Cards, local debit schemes, wallets on phones, instant bank transfers and buy-now-pay-later are widely used; cash on delivery persists for some segments. Providers per country: [`payment-gateways.md`](../../07-judgment/payment-gateways.md) § Saudi Arabia, § United Arab Emirates, § Kuwait, Qatar, Bahrain, Oman.
- Price in local currency; premium positioning works; VAT-inclusive prices are expected for consumers.

## Laws by area

| Area | Law or regime | What it means for software | Authority |
|------|---------------|----------------------------|-----------|
| Personal data — Saudi Arabia | Personal Data Protection Law (issued 2021, amended, in force with its implementing regulations) | Lawful basis and consent, purpose limits, data-subject rights, breach notification to the authority within 72 hours of becoming aware when the breach can cause harm, records of processing, strict cross-border transfer rules, registration duties for some controllers. | Saudi Data and AI Authority |
| Personal data — UAE (onshore) | Federal Decree-Law No. 45 of 2021 (in force from 2 January 2022) | Consent-based processing with listed exceptions, rights, breach notification, transfer rules; check the status of its executive regulations. | UAE Data Office |
| Personal data — UAE free zones | Financial free zones have their own data-protection laws and commissioners | A company registered there follows the free zone's law instead of the federal one. | The free zone's data commissioner |
| Personal data — Qatar, Bahrain, Oman, Kuwait | Qatar Law No. 13 of 2016; Bahrain Law No. 30 of 2018; Oman Royal Decree No. 6 of 2022; Kuwait's data-privacy regulation from the telecom regulator | Similar consent, rights and transfer duties; each has its own regulator and details. | National regulators |
| Children online — UAE | Federal Decree-Law No. 26 of 2025 on child digital safety (in force since 1 January 2026, with one year to comply); Cabinet Resolution No. 106 of 2026 on social media (its own dates and supervisor: reported in force since 30 June 2026 under the National Media Authority; confirm both) | Every platform that serves users in the UAE, also from abroad: age checks that fit its risk class, private settings by default, parental controls, time limits, easy reporting, and immediate reports of child sexual abuse material. No data of a child under 13 without a parent's proven consent, and never for targeted advertising. No personal social-media account under 15; do not plan on a parent's consent to lift it. | Telecommunications and Digital Government Regulatory Authority, Child Digital Safety Council |
| Cybercrime and content | Each country's cybercrime law (for example Saudi Arabia's Anti-Cyber Crime Law and the UAE's Federal Decree-Law No. 34 of 2021) | Criminal liability for content that offends religion, public morals, national unity, rulers or privacy, for defamation and for unlicensed publication; platforms must remove unlawful content and cooperate with authorities. | Public prosecution, telecom and media regulators |
| Media and advertising | Media laws require licences for some online media and for paid influencer advertising in several countries | Influencer and advertising features need the advertiser's licence checks; news and streaming services may need media licences. | National media regulators |
| E-commerce and consumers | Saudi E-Commerce Law (2019), until the Consumer Protection Law published on 27 November 2026 replaces it 180 days later (about 26 May 2027; businesses then have up to one year to adjust; whoever sells a contract that renews by itself must say so, and the consumer may refuse the renewal, Article 30); consumer-protection laws elsewhere (for example UAE Federal Law No. 15 of 2020 and, for selling through websites, apps and social media, Federal Decree-Law No. 14 of 2023, which also reaches many free-zone sellers) | Seller identity, full price, delivery, cancellation and return rules, Arabic contract language in many cases. | Ministries of commerce, consumer-protection authorities |
| Tax and e-invoicing | VAT in Saudi Arabia, the UAE, Bahrain and Oman (Kuwait and Qatar had not introduced it when checked); Saudi Arabia's mandatory e-invoicing in phases; UAE e-invoicing between businesses and to government from 1 January 2027 for a yearly revenue of AED 50 million or more, from 1 July 2027 for other businesses; Oman's e-invoicing from 1 April 2027 for yearly supplies above OMR 5 million, from 1 October 2027 for other VAT taxpayers | VAT registration, VAT-inclusive consumer pricing, compliant invoice data and integration with the tax authority's systems (in the UAE through an accredited service provider, appointed by 30 October 2026 for AED 50 million or more and by 31 March 2027 for other businesses). | Tax authorities |
| Cloud and residency | National cybersecurity and cloud frameworks; sector rules for government, health and finance | Government, critical and regulated-sector data often must stay in the country on approved cloud providers. | National cybersecurity authorities, sector regulators |
| Financial services | Central-bank and financial-regulator licensing; virtual-asset regimes differ by country and free zone | Payments, wallets, lending, insurance, investment and crypto need licences or licensed partners. | Central banks, capital-market authorities, virtual-asset regulators |
| Telecom | Telecom regulators license telecom and internet-calling services | Internet calling and SMS services may be restricted or need licences. | National telecom regulators |

## Restricted and licensed activities

| Activity | Class | Note |
|----------|-------|------|
| Gambling, betting, lotteries with stakes (outside the UAE) | Prohibited | No-go for consumer apps. |
| Commercial gaming in the UAE | Licensed | Only through the federal commercial-gaming licensing regime; blocked until the licence is confirmed. |
| Alcohol sales | Prohibited in Saudi Arabia and Kuwait; licensed elsewhere | Age and licence checks where licensed. |
| Alcohol advertising | Prohibited | The UAE bans it in any form, direct or indirect; plan none in any Gulf country. |
| Dating, romantic matchmaking | Restricted, high legal and ethical risk | Extramarital and same-sex relations are criminalised in several countries; user safety risk is severe. |
| LGBT content and communities | Prohibited in several countries | Users can face prosecution; assess the risk to users. |
| Content offending religion, rulers or national symbols | Prohibited | Moderation policy and local review for user-generated content. |
| Internet calling apps | Licensed / Restricted | Check the telecom regulator per country. |
| Crypto-assets | Licensed (UAE onshore and free zones); elsewhere from licensed to prohibited, country by country | Per-country verdict required. |
| Payments, wallets, lending, buy-now-pay-later | Licensed | Central-bank or financial-regulator licence or licensed partner. |
| Telemedicine and health records | Licensed / Restricted | Health-authority licences (federal and emirate level in the UAE); local hosting for health data in many cases. |
| Ride-hailing and delivery with drivers | Licensed | Transport-authority licensing per country or emirate. |
| Influencer marketing | Licensed | Advertiser licences in several countries; do not assume that unpaid or gifted promotion is outside them. |
| Ordinary e-commerce, SaaS, education, productivity | Allowed | Data, consumer, tax and content rules apply. |

## Infrastructure and delivery

- Fast mobile and fibre networks; iOS has a large share among higher-income users; both platforms matter.
- Hyperscale cloud regions exist in several GCC countries; choose an in-country region when residency rules or customers require it.
- Delivery expectations are fast (same day or within hours in big cities); address quality is improving with national address systems.

## Ideas that fail here

- **Features built on prohibited activities** (betting, alcohol in Saudi Arabia or Kuwait, dating that exposes users) → illegal or dangerous → remove the feature for that market or choose another market.
- **One GCC-wide legal assumption** → a rule legal in Dubai can be a crime in Riyadh → classify per country and free zone.
- **English-only for a citizen audience** → low trust and conversion → Arabic first with English.
- **Hosting regulated data abroad** → blocked government, health and finance deals → in-country region from the start.
- **Marketing imagery copied from Western campaigns** → offence and takedowns → local creative review.

## Best practices

1. **Classify per country, not per region** — the legal table is kept per country and per free zone.
2. **Arabic and English as equals** — both complete, right-to-left tested, with Gulf-appropriate tone.
3. **Local presence** — commercial registration, local partners for regulated activity, local support hours and holidays.
4. **Residency by design** — in-country hosting options and data-flow maps ready for regulated customers.
5. **Premium, fast service** — delivery speed, polished UX and responsive support are part of the product.
6. **Moderation and safety** — user-generated content has a policy, reporting and fast takedown aligned with local law.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Treating the GCC as one market | Illegal features in some countries | Per-country legal classification |
| Launching a regulated feature without a licence or partner | Blocked app, fines, criminal exposure | Licence route as a blocking question |
| Storing government or health data outside the country | Lost tenders, regulatory orders | In-country cloud region and data map |
| Ignoring e-invoicing and VAT integration | Invalid invoices, penalties | Tax-authority integration in the B2B scope |
| Western marketing creative unchanged | Offence, takedowns, reputation damage | Local creative and legal review |
| Weak Arabic | Citizens choose a local competitor | Native Arabic copy and RTL testing |

## Launch readiness checklist

- [ ] Verdict, audience segments and per-country capability classes recorded.
- [ ] No Prohibited capability enabled in any market where it is prohibited.
- [ ] Data law per country (and free zone) checked: basis, transfers, residency, registration.
- [ ] Licences or licensed partners for every regulated capability.
- [ ] VAT and e-invoicing obligations implemented per country.
- [ ] UAE: age checks, defaults and reporting for children fit the platform's risk class.
- [ ] Arabic and English complete; content and marketing reviewed for local norms.
- [ ] Moderation policy and takedown process for user content.

## Kit homes

- [`payment-gateways.md`](../../07-judgment/payment-gateways.md) · [`languages/arabic/`](../../languages/arabic/README.md) · [`compliance-ethics-risk.md`](../../07-judgment/compliance-ethics-risk.md) · [`test-environments.md`](../../07-judgment/test-environments.md) (choosing regions).

## Sources

| Source | Checked |
|--------|---------|
| UAE data protection laws (Federal Decree-Law No. 45 of 2021, in force 2 January 2022) — https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws | 2026-11-30 |
| UAE government portal, children's digital safety — https://u.ae/en/information-and-services/social-affairs/Priority-groups/children/Childrens-digital-safety | 2026-12-24 |
| UAE Ministry of Finance, e-invoicing dates as amended in 2026 — https://mof.gov.ae/en/news/ministry-of-finance-announces-targeted-amendments-to-einvoicing-system-decisions/ | 2026-12-24 |
| UAE Ministerial Decision No. 244 of 2025, e-invoicing phases — https://mof.gov.ae/wp-content/uploads/2025/09/Ministerial-Decision-No.-244-of-2025-on-the-Implementation-of-the-Electronic-Invoicing-System.pdf | 2026-12-25 |
| UAE Federal Decree-Law No. 14 of 2023 on trading by modern technological means — https://www.moet.gov.ae/documents/20121/0/Federal+Decree-Law+No.+14+of+2023+on+Trading+by+Modern+Technological+Means.pdf | 2026-12-25 |
| UAE national advertising guide (alcohol) — https://assets.u.ae/api/public/content/895e103ca19241ba9cf15cbad70e86de | 2026-12-25 |
| Saudi Consumer Protection Law, Articles 30 and 76 (Arabic, official gazette) — https://www.uqn.gov.sa/decisions-and-regulations/4002491 | 2026-12-25 |
| Saudi Cabinet decision on that law, one year to adjust — https://www.uqn.gov.sa/decisions-and-regulations/4002488 | 2026-12-25 |
| Saudi data-protection implementing regulation, Article 24 — https://sdaia.gov.sa/en/SDAIA/about/Documents/ImplementingRegulation.pdf | 2026-12-25 |
| Oman Tax Authority Decision 189/2026, Article 3 (gazette text) — https://qanoon.om/p/2026/ta20260189/ | 2026-12-25 |
| Saudi Personal Data Protection portal (law issued 2021) — https://dgp.sdaia.gov.sa/wps/portal/pdp/home | 2026-11-30 |
| DataReportal, *Digital 2027: Saudi Arabia* — https://datareportal.com/reports/digital-2027-saudi-arabia | 2026-12-22 |
| Saudi Central Bank — https://www.sama.gov.sa/en-US/Pages/default.aspx | 2026-11-30 |

Also official, not confirmed automatically; verify before relying: UAE Cabinet Resolution No. 106 of 2026 (uaelegislation.gov.ae), each country's data-protection regulator, cybercrime law text, media regulator, tax authority and the free zones' data-protection laws.
