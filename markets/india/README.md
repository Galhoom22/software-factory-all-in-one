# India

| | |
|--|--|
| **Market** | India |
| **Covers** | Republic of India (consumer and business products; state laws differ — verify the user's state) |
| **Last checked** | 2026-12-05, gaming and payment rules 2026-12-24, data protection, takedown and bulk messages 2026-12-25 — verify every fact on the official source before use |

Open only after [`07-judgment/markets.md`](../../07-judgment/markets.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack). Legal content is a starting list for a qualified lawyer, not legal advice.

## Market snapshot

- One of the world's largest internet and mobile populations; usage is overwhelmingly **phone-first**, with Android dominant for many segments.
- Currency: Indian rupee (INR). Price sensitivity is high in mass consumer segments; UPI and wallets carry a large share of online payments ([`payment-gateways.md`](../../07-judgment/payment-gateways.md) § India).
- Federal structure: many domains (including **betting and gambling**) are **state subjects** — a product that is fine in one state can be illegal in another ([PIB, Mar 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2115414)).
- Languages: Hindi and English are common for national products; many states expect a major regional language. Script and digit conventions vary; test on real devices.

## Target audience

- **Urban and semi-urban consumers** — phone-first discovery via search, short video and messaging; expect UPI at checkout; distrust opaque foreign-currency pricing.
- **Families and shared devices** — account sharing is common; design for privacy within households and clear age gates where required.
- **SMEs and sellers** — GST invoices, UPI collections, sales through the dominant messaging app; low tolerance for heavy onboarding.
- **Enterprise / B2B** — English + Hindi documentation, Indian entity for contracting and tax, data-processing terms under DPDP.
- **Trust signals** — local phone support, clear refunds, known payment brands, no surprise FX conversion.

## Language, culture and design

- Offer **English and at least one major Indian language** when the audience is mass-market; do not ship machine-only translation for legal or money flows.
- LTR scripts; support Devanagari and other Indic scripts without truncated UI.
- Festivals (Diwali, Eid, regional holidays) drive traffic spikes — plan capacity and campaigns honestly.
- Avoid imagery or claims that mislead on regulated categories (finance, health, gambling).

## Payments and pricing

- Default consumer rail: **UPI**, then cards, net banking and wallets. Merchants must not store raw card numbers — use network/gateway tokenisation (RBI). Recurring charges use e-mandate products with extra authentication above the regulator's threshold ([`payment-gateways.md`](../../07-judgment/payment-gateways.md) § India).
- Price in **INR** for India-resident users; show taxes (GST) clearly where applicable.
- No payments for online games with stakes: processing them is part of the ban (§ Laws by area). Other high-risk categories only with written provider underwriting ([`payment-gateways.md`](../../07-judgment/payment-gateways.md) decision rule 8).

## Laws by area

| Area | Law or regime | What it means for software | Authority |
|------|---------------|----------------------------|-----------|
| Personal data | Digital Personal Data Protection Act, 2023 (No. 22 of 2023) | Consent or other lawful bases for processing digital personal data; notice duties; Data Principal rights; Data Fiduciary obligations; applies also to processing outside India when offering goods/services to Data Principals in India. The Rules were notified on 14 November 2025 with eighteen months for phased compliance, so the main duties (notice, rights, security, children's data) bind from mid-May 2027; registration of consent managers came first. Design for them now, and re-check the dates before launch. A child is anyone under 18: a parent's verifiable consent, no tracking or behavioural monitoring, no targeted advertising, apart from exempted uses. After a breach, tell the people affected without delay, and the Board. Penalties reach INR 250 crore for weak security, INR 200 crore for an unreported breach or a broken duty to children. | MeitY; Data Protection Board (as notified) |
| IT / intermediaries | Information Technology Act, 2000 and rules (including intermediary guidelines as amended) | Due diligence for intermediaries. As amended on 10 February 2026: unlawful content comes down within 3 hours of a court order or a reasoned government notice, complaints have short deadlines (36 hours, 2 hours for sensitive content), and permitted AI-made content carries a clear label and traceable metadata. Staff a takedown route before launch. Traceability duties for large messaging services; cyber offences. | MeitY; CERT-In as applicable |
| Cyber incidents | CERT-In directions of 28 April 2022 under the Information Technology Act | Reported terms: listed incidents go to CERT-In within 6 hours of noticing them, and system logs are kept for 180 days within India's jurisdiction. Ask counsel before the only copy, or any copy, lies abroad. In force now, whatever the data-protection dates say; read the directions before you set log retention. | CERT-In |
| Online money games | **Promotion and Regulation of Online Gaming Act, 2025** and its Rules, 2026 (in force since 1 May 2026) | **Banned in the whole country**: any online game with stakes, whether of chance, skill or both, and also offering it from abroad to users in India, advertising it, and processing its payments. Offering or facilitating one: up to three years in prison, a fine up to one crore rupees, or both. E-sports must be registered; other social games without stakes are allowed, and some kinds may need registration. The ban is challenged before the Supreme Court (still open in its report of October 2026); treat it as in force until the court says otherwise. | Online Gaming Authority of India (MeitY) |
| Betting and gambling offline | Constitution Seventh Schedule — **State List** entry on betting and gambling; colonial **Public Gambling Act, 1867** adopted/adapted in several states; separate **state** gaming statutes | **State-by-state**, beside the national ban on online money games above. Central statements confirm states legislate and police illegal betting ([PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2115414)). Unauthorised betting/gambling offences also appear in newer criminal codes — verify current central and state text with counsel. | State legislatures and police; Home ministries |
| Payments | Reserve Bank of India directions (card storage, UPI, e-mandates) | No PAN storage on merchant systems; use licensed payment aggregators/gateways; mandate flows for recurring. | Reserve Bank of India |
| Consumer | Consumer Protection Act, 2019 and e-commerce rules as applicable | Fair disclosure, unfair trade practice bans, product liability and e-commerce duties. | Central Consumer Protection Authority / consumer commissions |
| Tax | GST law and rules | Digital supplies and marketplace operators may have registration and collection duties; design invoices for GST from day one. | GST authorities |
| Telecom / OTPs | TRAI and DoT rules as applicable | Before the first bulk message, one-time codes included: register the business, its sender header and each message template with a telecom operator. Consent and DND for commercial SMS and voice; transactional vs promotional classification. | TRAI / DoT |

## Restricted and licensed activities

| Activity | Class | Note |
|----------|-------|------|
| Online betting, gambling, fantasy games, rummy, poker or any other online game with stakes | **Prohibited** | No-go, for the game, its advertising and its payments alike. A state licence does not lift the national ban, and a game of skill is no exception. |
| E-sports and online social games without stakes | Restricted / Allowed | Register an e-sport; check whether the government has named the game's kind for registration; age checks, time limits and a complaint channel. |
| Payment aggregation / wallets | Licensed | Through RBI-authorised entities only. |
| Lending / BNPL / deposits | Licensed | RBI / other financial regulators; do not invent a bank. |
| Telemedicine / online pharmacy | Licensed | Professional and drug-control rules. |
| Crypto trading / promotion | Restricted / Licensed | Evolving central and tax rules — confirm before featuring. |
| Ordinary e-commerce, SaaS, education, productivity | Allowed | DPDP, consumer, GST and payment rules still apply. |

## Infrastructure and delivery

- Optimise for mid-range Android, intermittent connectivity and data cost; avoid huge first downloads.
- CDN and origin regions: no blanket “must host in India” for all products under DPDP text alone — check sector rules, the CERT-In log rule above and contracts; document the choice.
- Logistics for physical goods: COD remains relevant outside metros.

## Ideas that fail here

- **Card-only checkout** → many users abandon → UPI first.
- **USD-only pricing** → distrust and FX pain → INR.
- **Any online game with stakes** → a crime, blocked payments and a blocked site → a game without stakes, or another idea.
- **English-only mass-market app** → weak conversion in many regions → local language for core flows.
- **Storing card PANs “for convenience”** → RBI breach → tokens only.

## Best practices

1. **UPI-ready checkout** before polishing exotic methods.
2. **DPDP-ready notices and consent** — purpose-limited, withdrawable; plan for Board complaints.
3. **No stakes in any game** — also none by another name: entry fees, or points and items that can be turned into money, make it an online money game.
4. **GST invoice model** early for B2B and marketplaces.
5. **Honest performance on common Android devices** — Lite mode beats a showcase demo.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Reading a state law and missing the national ban on online money games | Prosecution, blocked site and payments | The law table above, first |
| Leaving DPDP for later because its main duties start in May 2027 | Scramble at enforcement | Design to the Act and its Rules now |
| Skipping UPI | Lost checkout | UPI as default method |
| Merchant category misrepresentation for payments | Account termination | Written MCC approval only |

## Launch readiness checklist

- [ ] Audience languages and INR pricing decided.
- [ ] UPI (or documented exception) in the payment plan; RBI tokenisation respected.
- [ ] DPDP notice/consent and retention mapped; counsel reviewed for the product's data types.
- [ ] No online game with stakes, entry fees or prizes that can be turned into money; other regulated capabilities classified per **state** where users live.
- [ ] Anyone under 18: parent's consent and no tracking. Takedown within 3 hours and the incident report within 6 hours have a named person.
- [ ] Sender, header and templates registered before the first one-time code goes out.
- [ ] GST / invoicing path decided for the entity.
- [ ] Support channel reachable in local hours (phone or messaging).

## Kit homes

- [`07-judgment/markets.md`](../../07-judgment/markets.md) · [`payment-gateways.md`](../../07-judgment/payment-gateways.md) · [`data-protection.md`](../../07-judgment/data-protection.md)
- [`freelance/projects/licensed-gambling-payment-integration/`](../../freelance/projects/licensed-gambling-payment-integration/README.md) when a listing asks for gambling payments: with players in India, refuse
- [`languages/`](../../languages/README.md) for locale craft

## Sources

| Source | Checked |
|--------|---------|
| Digital Personal Data Protection Act, 2023 (MeitY PDF / India Code) | 2026-12-05 |
| MeitY DPDPA page `meity.gov.in/dpdpa-2023` | 2026-12-05 |
| PIB — DPDP Rules, 2025 and their eighteen months (PRID 2190655) — https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190655 | 2026-12-24 |
| Digital Personal Data Protection Act, 2023, sections 2 and 9 — https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf | 2026-12-25 |
| PIB — data protection Rules explained: breach notice, penalties — https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf | 2026-12-25 |
| PIB — IT Rules as amended on 10 February 2026 (PRID 2295500) — https://www.pib.gov.in/PressReleasePage.aspx?PRID=2295500 | 2026-12-25 |
| TRAI — advice to senders of bulk messages — https://trai.gov.in/advice-to-senders | 2026-12-25 |
| CERT-In directions of 28 April 2022 — https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf | Not fetched (the site did not answer); verify before relying |
| PIB — Online Gaming Act, 2025: the ban, its penalties and the Rules (PRID 2256973) — https://www.pib.gov.in/PressReleasePage.aspx?PRID=2256973 | 2026-12-24 |
| Supreme Court of India — office report on the challenge to that Act, 5 October 2026 — https://api.sci.gov.in/officereport/2025/54686/54686_2025_2026-10-06.pdf | 2026-12-24 |
| PIB — betting and gambling as state subject; enforcement note (PRID 2115414) | 2026-12-05 |
| India Code — Public Gambling Act, 1867 | 2026-12-05 |
| India Code — Tamil Nadu Prohibition of Online Gambling and Regulation of Online Games Act, 2022 (example state statute) | 2026-12-05 |
| [`payment-gateways.md`](../../07-judgment/payment-gateways.md) § India (RBI UPI / card storage / e-mandate) | 2026-12-24 |
