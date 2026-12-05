# India

| | |
|--|--|
| **Market** | India |
| **Covers** | Republic of India (consumer and business products; state laws differ — verify the user's state) |
| **Last checked** | 2026-12-05 — verify every fact on the official source before use |

Open only after [`07-judgment/markets.md`](../../07-judgment/markets.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack). Legal content is a starting list for a qualified lawyer, not legal advice.

## Market snapshot

- One of the world's largest internet and mobile populations; usage is overwhelmingly **phone-first**, with Android dominant for many segments.
- Currency: Indian rupee (INR). Price sensitivity is high in mass consumer segments; UPI and wallets carry a large share of online payments ([`payment-gateways.md`](../../07-judgment/payment-gateways.md) § India).
- Federal structure: many domains (including **betting and gambling**) are **state subjects** — a product that is fine in one state can be illegal in another ([PIB, Mar 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2115414)).
- Languages: Hindi and English are common for national products; many states expect a major regional language. Script and digit conventions vary; test on real devices.

## Target audience

- **Urban and semi-urban consumers** — phone-first discovery via search, short video and messaging; expect UPI at checkout; distrust opaque foreign-currency pricing.
- **Families and shared devices** — account sharing is common; design for privacy within households and clear age gates where required.
- **SMEs and sellers** — GST invoices, UPI collections, WhatsApp-driven sales; low tolerance for heavy onboarding.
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
- Gambling / high-risk MCC: only with written provider underwriting ([`payment-gateways.md`](../../07-judgment/payment-gateways.md) decision rule 8) and lawful licensing in each served state.

## Laws by area

| Area | Law or regime | What it means for software | Authority |
|------|---------------|----------------------------|-----------|
| Personal data | Digital Personal Data Protection Act, 2023 (No. 22 of 2023) | Consent or other lawful bases for processing digital personal data; notice duties; Data Principal rights; Data Fiduciary obligations; applies also to processing outside India when offering goods/services to Data Principals in India. Commencement is by government notification per provision — re-check what is in force before launch. | MeitY; Data Protection Board (as notified) |
| IT / intermediaries | Information Technology Act, 2000 and rules (including intermediary guidelines as amended) | Due diligence for intermediaries, content takedown and traceability duties where they apply; cyber offences. | MeitY; CERT-In as applicable |
| Betting and gambling | Constitution Seventh Schedule — **State List** entry on betting and gambling; colonial **Public Gambling Act, 1867** adopted/adapted in several states; separate **state** online-gaming statutes | Legality is **state-by-state**. Some states prohibit online gambling / real-money games of chance (and sometimes broader real-money play); a few license limited online gaming. Central statements confirm states legislate and police illegal betting ([PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2115414)). Unauthorised betting/gambling offences also appear in newer criminal codes — verify current central and state text with counsel. | State legislatures and police; Home ministries |
| Payments | Reserve Bank of India directions (card storage, UPI, e-mandates) | No PAN storage on merchant systems; use licensed payment aggregators/gateways; mandate flows for recurring. | Reserve Bank of India |
| Consumer | Consumer Protection Act, 2019 and e-commerce rules as applicable | Fair disclosure, unfair trade practice bans, product liability and e-commerce duties. | Central Consumer Protection Authority / consumer commissions |
| Tax | GST law and rules | Digital supplies and marketplace operators may have registration and collection duties; design invoices for GST from day one. | GST authorities |
| Telecom / OTPs | TRAI and DoT rules as applicable | Commercial SMS/voice consent and DND; transactional vs promotional classification. | TRAI / DoT |

## Restricted and licensed activities

| Activity | Class | Note |
|----------|-------|------|
| Online betting / gambling with stakes | Restricted → often **Prohibited** by state | Treat as **No-go** until counsel confirms licence or lawful exemption for **each** player state; never disguise MCC ([`payment-gateways.md`](../../07-judgment/payment-gateways.md) rule 8; freelance pack [`licensed-gambling-payment-integration`](../../freelance/projects/licensed-gambling-payment-integration/README.md)). |
| Real-money “skill” games | Restricted | State statutes diverge; some ban real-money online play broadly — verify before building. |
| Payment aggregation / wallets | Licensed | Through RBI-authorised entities only. |
| Lending / BNPL / deposits | Licensed | RBI / other financial regulators; do not invent a bank. |
| Telemedicine / online pharmacy | Licensed | Professional and drug-control rules. |
| Crypto trading / promotion | Restricted / Licensed | Evolving central and tax rules — confirm before featuring. |
| Ordinary e-commerce, SaaS, education, productivity | Allowed | DPDP, consumer, GST and payment rules still apply. |

## Infrastructure and delivery

- Optimise for mid-range Android, intermittent connectivity and data cost; avoid huge first downloads.
- CDN and origin regions: no blanket “must host in India” for all products under DPDP text alone — check sector rules and contracts; document the choice.
- Logistics for physical goods: COD remains relevant outside metros.

## Ideas that fail here

- **Card-only checkout** → many users abandon → UPI first.
- **USD-only pricing** → distrust and FX pain → INR.
- **National gambling product without state licences** → criminal and payment-block risk → state-by-state counsel or skip.
- **English-only mass-market app** → weak conversion in many regions → local language for core flows.
- **Storing card PANs “for convenience”** → RBI breach → tokens only.

## Best practices

1. **UPI-ready checkout** before polishing exotic methods.
2. **DPDP-ready notices and consent** — purpose-limited, withdrawable; plan for Board complaints.
3. **State map for anything gaming/betting** — one spreadsheet of states × allowed/licensed/banned before engineering.
4. **GST invoice model** early for B2B and marketplaces.
5. **Honest performance on common Android devices** — Lite mode beats a showcase demo.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Treating India as one gambling jurisdiction | Blocks, FIRs, gateway kills | State counsel + PIB/state statutes |
| Ignoring DPDP because “rules not fully notified” | Scramble at enforcement | Design to the Act; re-check commencement |
| Skipping UPI | Lost checkout | UPI as default method |
| Merchant category misrepresentation for payments | Account termination | Written MCC approval only |

## Launch readiness checklist

- [ ] Audience languages and INR pricing decided.
- [ ] UPI (or documented exception) in the payment plan; RBI tokenisation respected.
- [ ] DPDP notice/consent and retention mapped; counsel reviewed for the product's data types.
- [ ] Every regulated capability classified per **state** where users live (especially gaming/betting).
- [ ] GST / invoicing path decided for the entity.
- [ ] Support channel reachable in local hours (phone or messaging).

## Kit homes

- [`07-judgment/markets.md`](../../07-judgment/markets.md) · [`payment-gateways.md`](../../07-judgment/payment-gateways.md) · [`data-protection.md`](../../07-judgment/data-protection.md)
- [`freelance/projects/licensed-gambling-payment-integration/`](../../freelance/projects/licensed-gambling-payment-integration/README.md) when the listing is gambling payments
- [`languages/`](../../languages/README.md) for locale craft

## Sources

| Source | Checked |
|--------|---------|
| Digital Personal Data Protection Act, 2023 (MeitY PDF / India Code) | 2026-12-05 |
| MeitY DPDPA page `meity.gov.in/dpdpa-2023` | 2026-12-05 |
| PIB — betting and gambling as state subject; enforcement note (PRID 2115414) | 2026-12-05 |
| India Code — Public Gambling Act, 1867 | 2026-12-05 |
| India Code — Tamil Nadu Prohibition of Online Gambling and Regulation of Online Games Act, 2022 (example state statute) | 2026-12-05 |
| [`payment-gateways.md`](../../07-judgment/payment-gateways.md) § India (RBI UPI / card storage / e-mandate) | 2026-12-05 |
