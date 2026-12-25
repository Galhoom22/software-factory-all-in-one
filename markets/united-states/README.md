# United States

| | |
|--|--|
| **Market** | United States |
| **Covers** | The fifty states, the District of Columbia; territories need their own check |
| **Last checked** | 2026-11-30, laws on children and intimate images 2026-12-24, subscriptions, fees, automated decisions, bulk data, health records, stablecoins and cannabis 2026-12-25 — verify every fact on the official source before use |

Open only after [`07-judgment/markets.md`](../../07-judgment/markets.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack). Legal content is a starting list for a qualified lawyer, not legal advice. **Federal law plus fifty state laws**: a feature can be legal in one state and restricted in the next.

## Market snapshot

- Very high internet, smartphone and card use; the largest software market and the most competitive one, with high customer-acquisition costs.
- Subscriptions and self-serve SaaS are normal; buyers expect free trials, transparent pricing and easy cancellation.
- English first; a large Spanish-speaking population and many other languages; accessibility expectations backed by litigation.
- A litigation-heavy environment: class actions over privacy, accessibility, auto-renewal and text messages are common.

## Target audience

- **Consumers** — expect instant, polished, self-serve products; card and phone-wallet payments; strong reactions to hidden fees and hard-to-cancel subscriptions.
- **Small businesses** — buy online with a card, value integrations with the tools they already use, low setup time.
- **Enterprises** — security reviews, independent audit reports, single sign-on, data-processing terms, procurement cycles of months.
- **Regulated buyers** (health, finance, education, government) — sector law drives the contract (business associate agreements, student-data agreements, government security authorisations).

## Language, culture and design

- US English (dates month/day/year, imperial units, `$` before the amount); Spanish for many consumer products.
- Accessibility to WCAG 2.2 AA as the working target; captions, keyboard access and screen-reader support are expected, and inaccessible sites attract lawsuits.
- Plain-language legal text; clear, specific consent screens.

## Payments and pricing

- Cards, phone wallets and bank transfers; buy-now-pay-later for retail; invoices and ACH for B2B. Providers: [`payment-gateways.md`](../../07-judgment/payment-gateways.md) § United States and Canada.
- Prices shown before tax (sales tax added at checkout, varying by state and locality) for most consumer goods; subscriptions monthly or annual with trials.

## Laws by area

| Area | Law or regime | What it means for software | Authority |
|------|---------------|----------------------------|-----------|
| Unfair or deceptive practices | FTC Act § 5 and FTC rules | No deceptive claims, fake reviews, hidden fees or dark patterns; honour privacy promises; reasonable data security. Hotels, short-term rentals and live-event tickets: the total price with every mandatory fee wherever a price is shown (16 CFR Part 464). | Federal Trade Commission, state attorneys general |
| Consumer privacy (state) | California Consumer Privacy Act as amended by the CPRA, and a growing list of state comprehensive privacy laws | Notices, rights to know, delete and correct, the right to opt out of sale or sharing and of targeted advertising, honouring opt-out signals, contracts with service providers, sensitive-data limits. Check the current list of states and thresholds. | State attorneys general, California Privacy Protection Agency |
| Children | Children's Online Privacy Protection Rule (the 2025 amendments bind since 22 April 2026) and state children's online-safety laws | Verifiable parental consent before collecting data from children under 13; a written retention policy in the online notice; limits on advertising; in California, from 1 January 2027, an app asks the operating system or app store for the user's age bracket and then counts as knowing it (Digital Age Assurance Act, amended in 2026: read the current text); several states add age-assurance and design duties for minors. | FTC, state attorneys general |
| Health data | HIPAA (covered entities and their business associates); state consumer health-data laws; the FTC Health Breach Notification Rule | Agreements before handling protected health information; consumer health apps outside HIPAA still face state and FTC rules. A patient's request for their records: answered within 15 calendar days instead of 30, by 19 July 2027 at the latest. | HHS Office for Civil Rights, FTC, states |
| Financial data and services | Gramm-Leach-Bliley Act; Fair Credit Reporting Act; Equal Credit Opportunity Act; state money-transmitter licensing; federal money-services registration | Safeguards for financial data; rules for background and credit checks; fair-lending explanations for credit decisions; licences to move money. | FTC, CFPB, state regulators, FinCEN |
| Student data | FERPA and state student-privacy laws | School contracts control use; no selling or advertising with student data. | Department of Education, states |
| Calls and texts | Telephone Consumer Protection Act and FCC rules | Prior express written consent for automated marketing calls and texts, opt-out handling, quiet hours; statutory damages per message. | FCC, private lawsuits |
| Email | CAN-SPAM Act | Accurate headers, a physical address, a working unsubscribe honoured promptly. | FTC |
| Biometrics | State biometric laws (some with private rights of action) | Written notice and consent before collecting face or fingerprint templates; retention schedules. | States, private lawsuits |
| Auto-renewal | Restore Online Shoppers' Confidence Act (federal: every online subscription or trial that renews); state automatic-renewal laws | All material terms before billing details are taken, express consent before the first charge, a simple way to stop the charges; many states add reminders and online cancellation as easy as sign-up. | FTC, state attorneys general |
| Accessibility | Americans with Disabilities Act (web guidance from the Department of Justice) and Section 508 for federal buyers | Accessible websites and apps; WCAG as the practical benchmark. | Department of Justice, courts |
| Sales tax | State sales-tax laws: physical-presence nexus and economic-nexus thresholds | Register, collect and remit in every state where you have a physical presence (an office, staff, stock) and in states where sales pass the threshold; digital goods taxed differently by state. | State revenue departments |
| Imports | Customs duty from the first dollar | The duty-free entry of parcels up to $800 is suspended for goods of all countries, and the law ends it on 1 July 2027: a shop that ships into the country includes the duty in the total before payment or says who pays it. | Customs and Border Protection |
| Sanctions and export | OFAC sanctions; export controls on encryption | Block sanctioned countries and persons; check encryption export classification for distributed software. | Treasury (OFAC), Commerce (BIS) |
| Bulk sensitive data | Justice Department rule, 28 CFR Part 202 | No sale of large sets of Americans' genomic, biometric, location, health, financial or identifier data to China, Cuba, Iran, North Korea, Russia, Venezuela or persons tied to them, and no licensed access or other data brokerage either. Vendors, hosting or staff there only with the required security measures, and never with access to bulk genomic or other human 'omic data or samples (§ 202.303), unless the rule or a licence allows it. It starts at 100 people for genomic data and 1,000 people or devices for biometrics and location. | Department of Justice |
| AI | State AI and automated-decision laws, FTC enforcement on AI claims, sector rules | Disclose AI use where required, avoid discriminatory automated decisions, substantiate AI claims. From 1 January 2027, for decisions on jobs, housing, education, finance or healthcare: California asks for a notice, an opt-out and access to information; Colorado (SB 26-189) for a notice, an explanation within 30 days of an adverse outcome, correction and human review. Check current state laws. | FTC, states |
| Intimate images without consent | TAKE IT DOWN Act (enforced since 19 May 2026) | A service whose main purpose is content from its users: a plain, easy-to-find way to ask for removal, also for people without an account; the image and its known identical copies are gone within 48 hours of a valid request. Images made with AI count. Civil penalties for each violation. | FTC |
| User content | Section 230; DMCA notice-and-takedown | Broad protection for hosting user content, but a registered agent and a takedown process are needed for copyright safe harbour. | Courts, Copyright Office |

## Restricted and licensed activities

| Activity | Class | Note |
|----------|-------|------|
| Online gambling and sports betting | Licensed per state; prohibited in many states | Geolocation and age verification; sweepstakes rules differ by state. |
| Money transmission, wallets, open-loop stored value | Licensed | State licences or a licensed partner; federal registration. |
| Closed-loop gift cards and credit (redeemable only for the issuer's own goods) | Restricted | Often outside money-transmission licensing, but gift-card, escheat and federal prepaid rules apply; confirm per state. |
| Lending and credit decisions | Licensed / Restricted | State lending licences; fair-lending and credit-reporting rules. |
| Crypto-assets | Licensed / Restricted | State licences and federal securities and commodities rules; a payment stablecoin only from a permitted issuer (GENIUS Act, in effect by 18 January 2027). |
| Telehealth and prescribing | Licensed | Clinicians licensed in the patient's state; controlled-substance rules. |
| Cannabis | Adult use: prohibited federally, legal in some states. State-licensed medical: Licensed (federal Schedule III since 28 April 2026) | Payments and advertising are restricted even where state-legal; a medical seller needs the state licence and checks federal registration. |
| Firearms and ammunition sales | Restricted | Federal and state rules; most payment providers refuse them. |
| Marketing texts and calls | Restricted | Prior express written consent. |
| Collecting data from children under 13 | Restricted | Verifiable parental consent. |
| Uploads, messaging or image generation open to the public | Restricted | The 48-hour removal of intimate images above, and a test of the way in. |
| Ordinary e-commerce, SaaS, education, productivity | Allowed | Privacy, consumer, tax and accessibility rules apply. |

## Infrastructure and delivery

- Fast networks; iOS holds a large share of phones, so a native consumer app usually needs both platforms. Pick web, one platform or both from the target audience and requirements.
- Cloud regions in many states; residency is rarely required except by government and some regulated buyers (government security authorisation programmes), but see *Bulk sensitive data* above before you pick a vendor abroad.
- Address and ZIP-code validation, time zones from Eastern to Hawaii, and state-specific rules in checkout.

## Ideas that fail here

- **Hard-to-cancel subscriptions or hidden fees** → regulator action and class actions → online cancellation as easy as sign-up, all fees shown up front.
- **Marketing by text without written consent** → statutory damages per message → explicit opt-in records.
- **Inaccessible product** → lawsuits and lost enterprise and government deals → WCAG 2.2 AA from the first screen.
- **"Privacy policy says we can"** → state privacy laws still require opt-outs and limits → honour rights and opt-out signals.
- **Undifferentiated copies of existing products** → the most competitive market → a sharp niche and a clear reason to switch.

## Best practices

1. **Self-serve everything** — sign-up, trial, upgrade, cancellation and data requests without contacting support.
2. **Privacy rights as product features** — a rights request flow, opt-out of sale or sharing, honouring browser opt-out signals.
3. **Consent you can prove** — stored, timestamped consent for texts, calls, marketing and biometrics.
4. **Accessibility in the design system** — components that pass WCAG 2.2 AA by default and automated checks in CI.
5. **State-aware checkout** — sales tax, age and licensing checks by state where needed.
6. **Enterprise readiness** — single sign-on, audit logs, a security page and a data-processing agreement before selling up-market.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Texts sent without prior written consent | Statutory damages per message | Opt-in records, STOP handling, quiet hours |
| Cancellation only by phone or a maze | Regulator action, chargebacks | Online cancellation in the same channel as sign-up |
| Ignoring state privacy laws | Fines and enforcement | Rights flows, opt-out signals, vendor contracts |
| Collecting data from under-13s without consent | FTC penalties | Age screening and parental consent flow |
| No sales-tax collection after passing nexus thresholds | Back taxes and penalties | A tax service and nexus monitoring |
| Selling to sanctioned regions | Federal penalties | Sanctions screening at sign-up and payment |
| Inaccessible checkout or sign-up | Lawsuits | Accessibility tests on every critical flow |

## Launch readiness checklist

- [ ] Verdict, audience segments and capability classes recorded, including state-specific rows.
- [ ] Privacy notice, rights flows and opt-out of sale or sharing in place; opt-out signals honoured.
- [ ] Consent records for texts, calls, marketing and biometrics.
- [ ] User content: a removal request for intimate images works without an account and is handled within 48 hours.
- [ ] Children: age screening and parental consent if under-13s can use the product.
- [ ] Auto-renewal terms, reminders and online cancellation meet the federal act and state laws.
- [ ] WCAG 2.2 AA verified on critical flows.
- [ ] Sales tax and sanctions screening in place.
- [ ] Sector agreements (health, finance, education) signed where they apply.

## Kit homes

- [`payment-gateways.md`](../../07-judgment/payment-gateways.md) · [`compliance-ethics-risk.md`](../../07-judgment/compliance-ethics-risk.md) · [`seo-geo.md`](../../07-judgment/seo-geo.md).
- [`business-domains/`](../../business-domains/README.md) — sector-specific rules (health, finance, education).

## Sources

| Source | Checked |
|--------|---------|
| California Consumer Privacy Act (as amended by the CPRA) — https://oag.ca.gov/privacy/ccpa | 2026-11-30 |
| FTC privacy and security business guidance — https://www.ftc.gov/business-guidance/privacy-security | 2026-11-30 |
| FTC Children's Online Privacy Protection Rule — https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa | 2026-11-30 |
| FTC, complying with the TAKE IT DOWN Act — https://www.ftc.gov/business-guidance/resources/complying-take-it-down-act | 2026-12-24 |
| Suspension of the duty-free entry of small parcels — https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other | 2026-12-24 |
| Children's Online Privacy Protection Rule, 2025 amendments and compliance date — https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule | 2026-12-24 |
| Restore Online Shoppers' Confidence Act, 15 U.S.C. 8403 — https://www.govinfo.gov/content/pkg/USCODE-2023-title15/html/USCODE-2023-title15-chap110-sec8403.htm | 2026-12-25 |
| Rule on unfair or deceptive fees, 16 CFR Part 464 — https://www.ecfr.gov/current/title-16/part-464 | 2026-12-25 |
| Bulk sensitive data, 28 CFR Part 202 — https://www.ecfr.gov/current/title-28/part-202 | 2026-12-25 |
| California Privacy Protection Agency, automated decisions — https://cppa.ca.gov/faq.html | 2026-12-25 |
| Colorado SB 26-189 — https://leg.colorado.gov/bills/sb26-189 | 2026-12-25 |
| GENIUS Act, sections 3 and 20 — https://www.govinfo.gov/content/pkg/PLAW-119publ27/html/PLAW-119publ27.htm | 2026-12-25 |
| HIPAA Privacy Rule changes of November 2026 — https://www.federalregister.gov/documents/full_text/text/2026/11/19/2026-23429.txt | 2026-12-25 |
| Marijuana, partial move to Schedule III — https://www.federalregister.gov/documents/full_text/text/2026/04/28/2026-08176.txt | 2026-12-25 |
| Department of Justice, guidance on web accessibility and the ADA — https://www.ada.gov/resources/web-guidance/ | 2026-11-30 |

Also official, not confirmed automatically (the site refused the check); verify before relying: the FCC's telephone consumer protection rules (fcc.gov), HHS HIPAA pages (hhs.gov), California's Digital Age Assurance Act (AB 1043 and AB 1856, leginfo.legislature.ca.gov), and each state's privacy and auto-renewal statutes.
