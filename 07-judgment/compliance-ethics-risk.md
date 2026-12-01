# Judgment — Compliance, ethics, and risk

Absorb **regulatory compliance**, **professional ethics**, and **risk management** as judgment only. Map them onto product `docs/COMPLIANCE.md`, `docs/SECURITY.md`, Governing Product Rules, FEATURE_SDLC risk depth, and the day pipeline — never invent a second legal bible or a parallel “GRC department” process in the planning repo.

**Prefer these sources (re-check when advice conflicts):**

1. Product `COMPLIANCE.md` + `SECURITY.md` + Governing Product Rules (binding for *this* product)
2. [IEEE-CS / ACM Software Engineering Code of Ethics](https://www.computer.org/education/code-of-ethics) (public interest first; refuse unethical asks)
3. Official market regulators for launch markets (e.g. GDPR / ICO privacy-by-design, national data-protection laws in each launch market, sector rules when applicable)
4. Risk process primers: identify → assess → treat → monitor ([IBM risk management overview](https://www.ibm.com/think/topics/risk-management); software-project framing such as project / technical / business risk)
5. Compliant SDLC craft: compliance is a **floor**; risk judgment closes gaps standards have not named yet ([Sonar — software regulatory compliance / compliant SDLC](https://www.sonarsource.com/resources/library/software-regulatory-compliance-a-developers-guide-to-compliant-sdlc/))

Optional study only (not a required vendor): general SE risk articles (e.g. GeeksforGeeks risk-management overview) — discard anything that conflicts with (1)–(5).

## Problem this prevents

Agents that only “ship the feature” when the owner asks for something that:

- Violates privacy, consumer, payment, marketing, accessibility, or AI rules in target markets
- Conflicts with professional ethics (deception, unsafe approval, undisclosed danger, fabricating claims)
- Creates unmanaged project / technical / business / compliance / reputational risk

…leave the next product exposed to fines, bans, breaches, and lost trust. Candor (SF-07) without this map is vague; this file names **what** to refuse and **how** to propose safer alternatives.

## Three lenses (keep distinct)

| Lens | Meaning | Floor vs ceiling |
|------|---------|------------------|
| **Compliance** | Demonstrate adherence to applicable laws, contracts, and frameworks for the product’s markets | Floor — must meet |
| **Ethics** | Professional obligations beyond the letter of one statute (public interest, honesty, privacy respect, refuse unethical work) | Ceiling of character — may block even if “legal grey” |
| **Risk management** | Identify → assess (likelihood × impact) → treat (avoid / reduce / share / transfer / accept) → monitor | Closes gaps compliance has not listed yet |

Do **not** treat “we passed a checklist” as “no residual risk.” Do **not** invent fake certifications (SOC 2 / ISO 27001) in product claims.

## Ethics — adopt (IEEE-CS/ACM spirit, forever-generic)

| Obligation | Agent behavior |
|------------|----------------|
| **Public interest first** | Refuse features that foreseeably harm users’ privacy, safety, livelihood claims, or access without a safer design |
| **No deception** | No fabricated social proof, fake ATS guarantees, invented reviews, misleading pricing, or dishonest telemetry |
| **Competence & honesty** | State limits; do not approve or document software as safe/compliant without evidence |
| **Confidentiality** | Never commit real PII/secrets; strip personal data before external AI; fictional fixtures only |
| **Disclose danger** | If a design is likely to fail, overspend, violate IP/privacy law, or create grave risk — document and tell the owner **before** building |
| **Refuse unethical asks** | Managers/owners must not be obeyed when the ask conflicts with this code; propose an ethical alternative |

## Compliance — adopt (engineering-shaped)

| Practice | Pass when |
|----------|-----------|
| **Markets first** | Product COMPLIANCE lists launch markets (e.g. each launch country or region, EU/UK, global baseline) and maps laws → UI/API obligations; each capability is classified Allowed, Licensed, Restricted or Prohibited per market with [`markets.md`](markets.md), and any Prohibited row is a No-go that is never designed around |
| **Privacy by design** | Collect only what the product needs; lawful basis / consent where required; retention + deletion; transfer mechanisms documented |
| **Secure / compliant SDLC** | Secrets out of git; dependency and vulnerability awareness; change evidence via CI/PR; no “ship now, patch forever” for known critical issues without a plan |
| **Payments / marketing / a11y / AI** | Hosted checkout only when charging; honest marketing; WCAG bar from COMPLIANCE; AI consent + no fabrication rules enforced |
| **Evidence** | Red-line IDs cited when refusing or when shipping a compliance-touching change |

Compliance ≠ risk: meeting GDPR text does not excuse ignoring a clear abuse path the statute never named.

## Risk management — adopt (lightweight, every non-trivial ask)

When the owner proposes a feature, shortcut, vendor, or workflow change that could bite:

1. **Identify** — name the risk class: project (schedule/cost/people), technical (design/security/data), business (nobody wants it / wrong market), compliance/legal, cyber, reputational, AI/model, third-party/vendor.
2. **Assess** — rough likelihood × impact (Low / Med / High is enough unless the product already has a risk register).
3. **Treat** — prefer, in order when sensible: **avoid** (do not build) → **reduce** (safer design) → **share/transfer** (insured vendor, MoR payments) → **accept** only with explicit owner acknowledgment of residual risk.
4. **Monitor** — if accepted or reduced, say what proof (tests, CI, audit log, counsel check) watches it.

**Day / FEATURE placement:** high-stakes paths (auth, money, PII, irreversible delete, AI on personal data, cross-border transfer) already pause for owner decisions — treat unnamed high risks the same way.

### The product risk register (every product, kept current)

The quick loop above is for one ask. The product also keeps a **risk register** in its BRD § Risks, because NIST's Cybersecurity Framework 2.0 expects risk decisions to rest on an established strategy: risk management objectives agreed by stakeholders, risk appetite and tolerance stated, response options defined, communication lines that include suppliers and third parties, and a **standardised method for calculating, documenting, categorising and prioritising risks** (GOVERN, outcomes GV.RM-01 to GV.RM-07); results are shared through risk registers and progress reports, and oversight reviews them to adjust the strategy (GV.OV) ([NIST CSF 2.0](https://doi.org/10.6028/NIST.CSWP.29)).

1. **Set appetite first.** One line per area saying what the product will not accept (for example "no unencrypted personal data at rest", "no single point of failure for payments"). It turns "is this risky?" into "is this inside our appetite?" (GV.RM-02).
2. **Cover every category,** not only security. Walk this list at kickoff, at each actor's design review, and before launch:

| Category | Typical risks |
|----------|---------------|
| Security and data protection | A data leak, account takeover, ransomware, insider misuse — controls in [`data-protection.md`](data-protection.md) and [`threat-modeling.md`](threat-modeling.md) |
| Privacy and legal / compliance | Processing without a lawful basis, a missed breach-notice deadline, a feature prohibited in a launch market ([`markets.md`](markets.md)) |
| Operational and availability | Outage, lost data, no tested restore, one person who knows the system ([`incident-response.md`](incident-response.md)) |
| Third party and supply chain | A vendor, processor, payment provider or package fails, changes terms or is compromised (GV.SC) |
| Financial | Running costs, chargebacks, fraud, refunds, currency exposure ([`payments.md`](payments.md)) |
| AI and model | Wrong or harmful output, data leaving through prompts, a provider retiring a model ([`ai-engineering.md`](ai-engineering.md)) |
| Delivery and project | Scope creep, a key dependency late, the team too small for the plan |
| Market and business | Nobody needs it, a competitor, the wrong market fit |
| Reputational and ethical | A feature that misleads or harms people, even when legal |
| Opportunity (positive risk) | A chance that is worth taking deliberately (GV.RM-07) |

3. **Write each risk as cause → event → consequence** ("because backups are only online, ransomware could encrypt them, so we lose all customer data").
4. **Score it with one method** for the whole product: likelihood (1 Rare – 5 Almost certain) × impact (1 Negligible – 5 Severe) = score 1–25; **High** at 15 or more, **Medium** 6–14, **Low** 5 or less. Assess with a structured method such as NIST's ([SP 800-30 Rev. 1](https://csrc.nist.gov/pubs/sp/800/30/r1/final), the current edition) rather than gut feel; a product that already has a scale keeps it.
5. **Treat it:** avoid, reduce, share or transfer, or accept — acceptance of a High risk is the owner's explicit, dated decision in DECISIONS, never the agent's.
6. **Give every risk an owner, a proof and a review date.** The proof is what shows the treatment works (a test, a gate, a drill, a contract clause).
7. **Review** the register at every actor milestone and after every incident; close risks only with evidence.

The register lives in the product's private planning repository. It never holds secrets, exploit details for open issues or real personal data.

## Candor reply shape (compliance / ethics / risk)

When the owner asks for something that fails these lenses:

1. **No** / not as asked (or **blocked** if red-line).
2. **Why** — which law/ethics principle/risk class (cite COMPLIANCE ID or ethics principle when possible).
3. **Better scenario** — one concrete safer alternative (different UX, consent step, hosted vendor, delay until license, fiction-only data, etc.).
4. Wait for the owner’s choice — except absolute red lines (never implement).

## Forbid

| Forbid | Why |
|--------|-----|
| Blindly implementing an owner ask that violates COMPLIANCE / SECURITY / ethics | SF-07 + this judgment |
| Claiming SOC 2 / ISO / “fully compliant worldwide” without evidence | Deception |
| Collecting “nice to have” PII or sending raw personal documents to third parties without stripping/consent | Privacy-by-design failure |
| Skipping risk talk on money / PII / AI / irreversible actions because “it’s a small change” | Risk acceptance by silence |
| Dumping full ISO/COSO manuals into the planning repo | Judgment only; product COMPLIANCE stays the SoT |

## Related homes

- Templates: `templates/docs/COMPLIANCE.md`, `templates/docs/SECURITY.md`, `templates/docs/OWNER_STANDING.md` § Candor
- Method: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md), [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md)
- Sibling: [`markets.md`](markets.md) (market fit, laws per country, ethics check, the plain warning), [`payments.md`](payments.md), [`booking.md`](booking.md), [`api-readiness.md`](api-readiness.md), Candor (SF-07)
