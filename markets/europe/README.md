# Europe

| | |
|--|--|
| **Market** | Europe |
| **Covers** | The European Union and the European Economic Area (shared EU law plus national law), the United Kingdom and Switzerland (separate regimes) |
| **Last checked** | 2026-11-30, consumer and product rules 2026-12-24, AI, data, cloud, credit and UK rules 2026-12-25 — verify every fact on the official source before use |

Open only after [`07-judgment/markets.md`](../../07-judgment/markets.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack). Legal content is a starting list for a qualified lawyer, not legal advice. EU regulations apply directly in every member state; directives are transposed into national law with local differences; the UK and Switzerland follow their own statutes.

## Market snapshot

- High internet and card use, a large single market of 27 member states with 24 official languages, plus the UK and Switzerland.
- Strong consumer and privacy rights that users know and use; regulators fine large and small companies.
- Payment habits differ sharply by country (cards, local bank-transfer methods, wallets, invoices); see [`payment-gateways.md`](../../07-judgment/payment-gateways.md) § Europe and the United Kingdom.

## Target audience

- **Consumers** — privacy-conscious, expect clear prices including VAT, easy withdrawal and refunds, local language and local payment methods.
- **Businesses** — expect a data-processing agreement, EU or UK data hosting options, VAT-correct invoices (and e-invoices where mandated), and procurement security questionnaires.
- **Public sector** — accessibility, data protection and open-procurement rules; often local-language only.
- **Trust signals that work** — transparent company details, local language support, recognised local payment methods, clear privacy choices without dark patterns.

## Language, culture and design

- Localise per country: language, date and number formats (day/month/year, decimal comma in many countries), currency placement, address formats; follow [`languages/`](../../languages/README.md) packs.
- Consent and cookie choices must be as easy to refuse as to accept; no pre-ticked boxes.
- Accessibility is a legal duty for many consumer products and services, not only a good practice.

## Payments and pricing

- Show consumer prices including VAT; strong customer authentication applies to most online card payments; local methods matter (bank-transfer schemes, wallets, invoices in some countries).
- Subscriptions are common; cancellation and renewal rules are strict in several countries and in the UK.

## Laws by area

| Area | Law or regime | What it means for software | Authority |
|------|---------------|----------------------------|-----------|
| Personal data | General Data Protection Regulation (EU) 2016/679; UK GDPR with the Data Protection Act 2018 and the Data (Use and Access) Act 2025; Swiss revised Federal Act on Data Protection | Lawful basis per purpose, transparency, data-subject rights, data-protection impact assessments for high-risk processing, processor contracts, breach notification to the authority within 72 hours where required, international transfer mechanisms, EU fines up to €20 million or 4 % of global turnover, whichever is higher; Swiss fines up to CHF 250,000, mainly on the responsible person. UK, since 19 June 2026: a way to complain about data use, with receipt confirmed within 30 days. | National data-protection authorities, UK Information Commission (the former ICO, since 30 September 2026), Swiss FDPIC |
| Cookies and electronic marketing | ePrivacy Directive (national laws); UK PECR | Prior consent for non-essential cookies and similar tracking (UK exception since 5 February 2026: a service's own usage statistics and display preferences, with clear information and a simple, free way to object); consent or soft opt-in rules for marketing emails and texts. | Data-protection authorities |
| Consumer contracts | Consumer Rights Directive; Unfair Commercial Practices Directive; the Omnibus Directive updates; UK Consumer Contracts Regulations and the Digital Markets, Competition and Consumers Act 2024 | Pre-contract information, a withdrawal right for distance contracts (14 days in the EU and UK, with rules for digital content); in the EU, for contracts concluded online since 19 June 2026, a withdrawal function on the site or app itself (Directive (EU) 2023/2673, Article 11a: labelled "withdraw from contract here" or as clearly, easy to find for the whole withdrawal period, then a "confirm withdrawal" step, then a dated receipt by e-mail or another durable medium); honest discounts against the prior lowest price, genuine reviews, ranking transparency. UK subscription contracts made on or after 1 January 2027: key terms before the order, a reminder roughly every six months and before a trial turns into payment, 14 days to cancel after the start and again after a trial or a renewal for 12 months or more, and an exit online for whoever could join online. | Consumer-protection authorities, UK CMA |
| Platforms and content | Digital Services Act; UK Online Safety Act 2023 | Notice-and-action for illegal content, terms transparency, protection of minors, extra duties for marketplaces (trader traceability) and very large platforms; UK duties on user-to-user services and age assurance for harmful content. | Digital-services coordinators, the Commission, UK Ofcom |
| Artificial intelligence | EU AI Act (first eight prohibitions effective February 2025, a ninth from 2 December 2026, general-purpose AI rules from August 2025, most rules from 2 August 2026; the AI Omnibus, in force from 27 July 2026, moved the high-risk rules to 2 December 2027, or 2 August 2028 for AI inside regulated products) | Banned practices (for example social scoring and manipulative AI), transparency for chatbots and generated content (machine-readable marking of generated audio, images, video and text, since 2 December 2026 also in systems older than 2 August 2026), risk management and documentation for high-risk uses. | National market-surveillance authorities, the AI Office |
| Goods sold online | General Product Safety Regulation (EU) 2023/988, since 13 December 2024; Directive (EU) 2024/825, applied since 27 September 2026 | Every offer of a consumer product shows the maker's name with postal and electronic address, the responsible person in the EU when the maker is outside it, a picture, the type and identifier, and the warnings in the customer's language; a marketplace gives sellers fields for all of it, registers with the Safety Gate Portal and names contact points. Shops show the EU's harmonised notice on the two-year legal guarantee. No general green claim ("eco-friendly", "climate friendly") without recognised proof. | Market-surveillance and consumer authorities |
| Accessibility | European Accessibility Act (national laws, since 28 June 2025); UK Equality Act 2010 | Accessibility requirements for e-commerce, banking, e-books, transport ticketing and other consumer services and products; EU service providers with fewer than 10 people and at most €2 million turnover or balance sheet are exempt. UK: reasonable adjustments for disabled people from every service provider. | National authorities |
| Payments and finance | PSD2 (strong customer authentication), e-money and payment-institution licensing, MiCA for crypto-assets; Consumer Credit Directive (EU) 2023/2225, applied since 20 November 2026; Digital Operational Resilience Act (EU) 2022/2554, since 17 January 2025 | Licences or licensed partners for payments, e-money, crypto and lending; strong authentication on payments. A financial firm keeps a register of its technology suppliers and needs set clauses in their contracts, so whoever sells software to one is asked for them. | National financial regulators, central banks |
| Tax | EU VAT with the One-Stop Shop for cross-border consumer sales; national B2B e-invoicing mandates being phased in; customs duty on small parcels | Charge the customer's country VAT on digital services to consumers; issue compliant (e)invoices. Goods sent to EU consumers from outside in parcels of up to €150 are no longer free of duty: €3 for each item (by tariff class) since 1 July 2026, planned until 1 July 2028, so the total before payment includes it or says who pays it. | National tax authorities |
| Cybersecurity and product rules | NIS2 (essential and important entities); Cyber Resilience Act (products with digital elements; reporting since 11 September 2026, the main duties from 11 December 2027); Product Liability Directive (EU) 2024/2853 for products placed on the market after 9 December 2026, software and SaaS included | Security duties and incident reporting for covered sectors; security-by-design and vulnerability handling for software products sold in the EU, and for their makers a first warning within 24 hours of learning of an exploited vulnerability or severe incident, a full notice within 72 hours; liability without fault for defective software, missing security updates included. | National cybersecurity authorities |
| Health records | European Health Data Space Regulation (EU) 2025/327 | Software that stores or shows patient summaries, prescriptions, images, results or discharge reports for care counts as a health-record system: from 26 March 2029 (images, results and discharge reports from 26 March 2031) it needs the EU's exchange format, access logs and a CE marking. A wellness app that claims to work with such systems needs a label from 26 March 2029. | Digital-health and market-surveillance authorities |
| Platform work | Directive (EU) 2024/2831, national laws due by 2 December 2026 | For drivers, couriers and other people who get jobs through a platform: facts that show direction and control make them employees until the platform proves otherwise; no processing of emotions, private chats or data from off-duty time; they are told which automated systems decide about them, get an explanation and a human review, and only a person may suspend or close an account. | Labour and data-protection authorities |
| Data access | EU Data Act | Since 12 September 2025: users' access to data from connected products; a cloud service, SaaS included, must let its customer leave: at most two months' notice, normally at most 30 days to move, at least 30 more to fetch the data, then erasure, but only once the switch has succeeded; no switching charges from 12 January 2027. | National authorities |
| Geo-blocking | Geo-blocking Regulation | No unjustified discrimination by nationality or residence within the EU for online sales. | Consumer authorities |

## Restricted and licensed activities

| Activity | Class | Note |
|----------|-------|------|
| AI practices banned by the AI Act (social scoring, manipulative or exploitative AI, untargeted facial-image scraping, emotion recognition at work or school, with listed exceptions) | Prohibited | No-go. |
| AI that produces sexual or intimate images of real people without consent ("nudification"), or child sexual abuse material | Prohibited by the AI Act since 2 December 2026 | No-go. A product that edits or generates pictures of people must refuse these requests and test that it does. |
| High-risk AI (hiring, credit scoring, education access, essential services and others listed) | Restricted | Risk management, documentation, human oversight, registration. |
| Online gambling | Licensed per country | Each country licenses or bans; no EU-wide licence. |
| Payments, e-money, wallets | Licensed | Payment or e-money institution licence or a licensed partner; passporting within the EEA. |
| Crypto-asset services | Licensed | EU and EEA: MiCA authorisation (the transition for older providers ended on 1 July 2026). It does not cover the UK, whose own regime is expected on 25 October 2027 (current registration and advertising rules apply until then), or Switzerland. |
| Consumer lending, buy-now-pay-later | Licensed / Restricted | Since 20 November 2026 the EU credit rules also cover loans under €200 and buy-now-pay-later through a third party: information before the contract, a check of whether the person can pay it back, admission or registration of the lender. A shop's own free payment term of up to 50 days stays outside (14 days for large online sellers). UK: a third-party buy-now-pay-later lender needs FCA authorisation or a temporary permission since 15 July 2026; check the partner on the FCA register. |
| Telemedicine and health data | Licensed / Restricted | National health law; health data is special-category data; health-record software: see *Health records* above. |
| Ride-hailing and platform work | Licensed / Restricted | National and city licensing; worker status and automated decisions: see *Platform work* above. |
| Processing children's data | Restricted | Age of digital consent between 13 and 16 by country; UK age-appropriate design code. |
| Ordinary e-commerce, SaaS, education, productivity | Allowed | Data, consumer, tax and accessibility rules apply. |

## Infrastructure and delivery

- EU and UK cloud regions are widely available; many buyers require EU (or UK) hosting and a list of sub-processors.
- Transfers outside the EU or UK need an adequacy decision, standard contractual clauses or another valid mechanism, plus a transfer assessment.
- Cross-border delivery within the EU is common; returns logistics must support the withdrawal right.

## Ideas that fail here

- **Tracking-first business models without consent** → fines and blocked analytics → consent-based, privacy-preserving measurement.
- **Dark-pattern consent or cancellation** → enforcement under privacy and consumer law → refuse as easy as accept, cancel as easy as sign-up.
- **English-only for consumers outside the UK and Ireland** → low conversion → localise per launch country.
- **AI features that score or rank people without safeguards** → high-risk or prohibited under the AI Act → classify the use case first.
- **One payment method for the whole region** → many countries prefer local methods → local methods per launch country.

## Best practices

1. **Privacy by design and by default** — data minimisation, purpose-bound retention, rights requests automated, records of processing kept current.
2. **Honest consent** — a consent manager with equal refuse and accept, stored consent proofs, no tracking before consent.
3. **Localise per country** — language, formats, payment methods, tax and legal text.
4. **Accessibility as a requirement** — WCAG 2.2 AA (the harmonised European standard is aligned with WCAG) on all consumer flows.
5. **Transfer-ready architecture** — EU or UK hosting option, sub-processor list, transfer assessments.
6. **AI governance early** — classify every AI use case under the AI Act before building it.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Analytics or ads scripts firing before consent | Regulator fines and complaints | Consent manager blocking scripts until consent |
| No lawful basis or impact assessment for risky processing | Fines and orders to stop | Records of processing and impact assessments |
| Prices shown without VAT to consumers | Consumer-law breaches | VAT-inclusive consumer prices |
| Withdrawal and refund rules missing | Disputes and enforcement | Withdrawal function in the interface (EU, two steps and a receipt), refund flow and digital-content consent wording |
| Data sent to another region without a transfer mechanism | Unlawful transfers | Transfer mechanism and assessment per processor |
| Treating the UK as still under EU law | Wrong rules for UK users | Separate UK legal rows |
| AI hiring or scoring tools without high-risk controls | Unlawful high-risk AI | AI Act classification at design time |

## Launch readiness checklist

- [ ] Verdict, audience segments and capability classes recorded per launch country.
- [ ] Records of processing, lawful bases, impact assessments and processor agreements in place.
- [ ] Consent manager blocks non-essential tracking until consent; refusal is one click.
- [ ] Consumer information, VAT-inclusive prices, withdrawal and refund flows meet the consumer rules of each launch market (EU, UK or Swiss, as applicable); a site or app that sells to EU consumers has the online withdrawal function wherever the withdrawal right applies.
- [ ] Accessibility verified on consumer flows.
- [ ] Hosting region and international transfer mechanisms documented.
- [ ] Where the EU AI Act applies (EU users or EU market), every AI use case classified under it; elsewhere the local AI rules checked; transparency notices for chatbots and generated content.
- [ ] Licences or licensed partners for payments, credit, crypto or gambling where used.

## Kit homes

- [`payment-gateways.md`](../../07-judgment/payment-gateways.md) § Europe and the United Kingdom · [`languages/`](../../languages/README.md) · [`compliance-ethics-risk.md`](../../07-judgment/compliance-ethics-risk.md) · [`ai-engineering.md`](../../07-judgment/ai-engineering.md).

## Sources

| Source | Checked |
|--------|---------|
| EU AI Act regulatory framework and timeline — https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai | 2026-12-22 |
| Digital Services Act package — https://digital-strategy.ec.europa.eu/en/policies/digital-services-act-package | 2026-11-30 |
| European Accessibility Act — https://commission.europa.eu/strategy-and-policy/policies/justice-and-fundamental-rights/disability/union-equality-strategy-rights-persons-disabilities-2021-2030/european-accessibility-act_en | 2026-11-30 |
| EU Consumer Rights Directive overview — https://commission.europa.eu/law/law-topic/consumer-protection-law/consumer-contract-law/consumer-rights-directive_en | 2026-11-30 |
| Directive (EU) 2023/2673, the online withdrawal function (Article 11a of Directive 2011/83/EU) — https://eur-lex.europa.eu/eli/dir/2023/2673/oj/eng | 2026-12-24 |
| UK government guidance on the subscription contracts rules — https://assets.publishing.service.gov.uk/media/6b198c6032c9f5eec411ecb6/subscription-contracts-rules-guidance.pdf | 2026-12-24 |
| Cyber Resilience Act, reporting obligations — https://digital-strategy.ec.europa.eu/en/policies/cra-reporting | 2026-12-24 |
| Product Liability Directive (EU) 2024/2853 — https://eur-lex.europa.eu/eli/dir/2024/2853/oj/eng | 2026-12-24 |
| General Product Safety Regulation (EU) 2023/988, Articles 19 and 22 — https://eur-lex.europa.eu/eli/reg/2023/988/oj/eng | 2026-12-24 |
| Directive (EU) 2024/825, guarantee notice and green claims — https://eur-lex.europa.eu/eli/dir/2024/825/oj/eng | 2026-12-24 |
| Consumer Credit Directive (EU) 2023/2225, Articles 2 and 48 — https://eur-lex.europa.eu/eli/dir/2023/2225/oj/eng | 2026-12-24 |
| Digital Operational Resilience Act (EU) 2022/2554, Articles 28 and 30 — https://eur-lex.europa.eu/eli/reg/2022/2554/oj/eng | 2026-12-24 |
| European Health Data Space Regulation (EU) 2025/327, Article 105 — https://eur-lex.europa.eu/eli/reg/2025/327/oj/eng | 2026-12-24 |
| AI Act changes, Regulation (EU) 2026/1744 — https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng | 2026-12-25 |
| Data Act, Regulation (EU) 2023/2854, Articles 25 and 29 — https://eur-lex.europa.eu/eli/reg/2023/2854/oj/eng | 2026-12-25 |
| European Accessibility Act, Directive (EU) 2019/882 — https://eur-lex.europa.eu/eli/dir/2019/882/oj/eng | 2026-12-25 |
| GDPR, Article 83 — https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng | 2026-12-25 |
| Swiss regulator, criminal provisions — https://www.edoeb.admin.ch/en/criminal-law | 2026-12-25 |
| UK Data (Use and Access) Act 2025, sections 103 and 112, Schedule 12 — https://www.legislation.gov.uk/ukpga/2025/18/schedule/12 | 2026-12-25 |
| UK Information Commission, start date — https://www.legislation.gov.uk/uksi/2026/1015/made | 2026-12-25 |
| UK service providers and the Equality Act — https://www.gov.uk/guidance/accessibility-requirements-for-public-sector-websites-and-apps | 2026-12-25 |
| FCA, buy now pay later — https://www.fca.org.uk/firms/regulating-buy-now-pay-later | 2026-12-25 |
| FCA, new crypto-asset regime — https://www.fca.org.uk/firms/new-regime-cryptoasset-regulation | 2026-12-25 |
| ESMA, MiCA and the end of its transition — https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica | 2026-12-25 |
| Platform work Directive (EU) 2024/2831 — https://eur-lex.europa.eu/eli/dir/2024/2831/oj/eng | 2026-12-24 |
| Customs duty on parcels up to €150 — https://commission.europa.eu/news-and-media/news/ensuring-fairness-and-safety-eur3-customs-duty-low-value-parcels-2026-06-29_en | 2026-12-24 |

Also official, not confirmed automatically (the sites refused the check or returned an empty page); verify before relying: the successor of PSD2, still moving through the EU's institutions when checked, the UK regulator's own site (ico.org.uk), and the national laws transposing each directive.
