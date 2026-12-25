# Health and medical

| | |
|--|--|
| **Vertical** | Health and medical (electronic health records, hospital and clinic systems, appointment scheduling, telemedicine, pharmacy and prescriptions, lab results, patient apps) |
| **Typical sub-domains** | Patient identity, scheduling, clinical record, orders and prescriptions, results, billing and insurance claims, consent, messaging, audit |
| **Intent** | Keep health data isolated, minimal and audited, and keep clinical workflows safe when the software is wrong or offline. |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| Scheduling | Core in clinic and booking products | The product competes on access and fewer no-shows |
| Clinical record | Core in record systems | The product is the system of record |
| Consent and access audit | Supporting, but never thin | — (it is a legal duty either way) |
| Insurance claims, billing | Supporting | The product is a revenue-cycle tool |
| Video calls, SMS, identity | Generic | Rarely; adopt providers that sign the required data-processing agreements |

## Core entities

- **Patient** — identity with a stable internal ID; matching duplicates is a clinical-safety task, never automatic merging on name and birth date alone.
- **Practitioner and organisation** — who may see and act on which patients, per facility.
- **Encounter / appointment** — the visit or booked slot, its status, its location or video link, the practitioner.
- **Clinical document and observation** — notes, diagnoses, vitals, results: versioned, attributed to an author, never silently overwritten.
- **Order and prescription** — what was ordered, by whom, dose, route, frequency, status, the pharmacy it went to.
- **Consent** — what the patient allowed, for what purpose, when, and its withdrawal.
- **Access log entry** — who viewed or changed which record, when, from where, and why (purpose of use).

## Critical workflows and invariants

1. **Scheduling** — a slot is booked once (no double-booking of a practitioner or room); cancellation and rescheduling follow the clinic's policy snapshot; reminders never include clinical details in the notification text.
2. **Record changes** — append a new version with author and time; a correction strikes through and references the original; deletion is restricted to legally allowed cases and logged.
3. **Break-glass access** — emergency access outside the normal grant is allowed, flagged, justified in text and reviewed afterwards.
4. **Prescriptions** — a prescription is signed by an authorised prescriber; controlled substances follow the market's extra rules; interaction and allergy checks warn but never block silently.
5. **Results** — abnormal results reach a responsible clinician with acknowledgement tracking; a result without an owner is an alert.
6. **Downtime** — clinics keep working when the system is down: a printable schedule, read-only cached views, and a reconciliation path after recovery.

## Compliance and security traps

- **Health data is special-category personal data** in many regimes (for example HIPAA protected health information in the United States, special-category data under GDPR in the EU). Requirements include a lawful basis or consent, the minimum necessary data, access controls, audit controls, encryption, breach notification and data-processing agreements with every processor that touches it. Verify the current text for each market; national health-data laws often add data-residency rules.
- **Processors** — email, SMS, video, analytics and AI providers must sign the agreement the law requires (a business associate agreement under HIPAA) before they receive health data; many do not offer one on free tiers.
- **Analytics and AI** — no health data in product analytics, error trackers or AI prompts unless the processor is covered and the data is minimised; strip identifiers before any external processing.
- **Medical-device rules** — software that diagnoses, recommends treatment or calculates doses may be regulated as a medical device. Decide the intended use early; it is a blocking question. In the EU, software that holds patient records has rules of its own with dates ([`markets/europe/`](../../markets/europe/README.md), *Health records*).
- **Notifications** — lock-screen text and email subjects must not reveal diagnoses or appointment types.
- **Insider snooping** — staff viewing records of colleagues or famous patients; detect with access-log review.

## Scaling and concurrency bottlenecks

- **Morning booking rush** — many patients race for the same released slots; use the booking craft: hold with time-to-live, recheck, atomic confirm.
- **Record size** — imaging and documents are large; store files in object storage with signed, short-lived URLs, metadata in the database.
- **Interoperability load** — integrations with other systems via HL7 FHIR or older messaging arrive in bursts; queue and process idempotently by message ID.
- **Audit volume** — every read is logged; write the access log to an append-only store sized and indexed for investigations.

## Never do / must do

| Never | Must |
|-------|------|
| Share one database table of patients across clinics without tenant scoping | Every query scoped by organisation and by the user's grant |
| Put diagnoses or test names in push notifications, SMS or email subjects | Neutral text with a link to the authenticated app |
| Send health data to a provider without the required agreement | Agreement first, minimised data, documented purpose |
| Hard-delete clinical history | Versioned records, legally governed retention |
| Log record contents in application logs | Log IDs and actions only; contents stay in the record store |
| Merge duplicate patients automatically | A reviewed merge with an undo path |

## Best practices

1. **Clinical safety review** — before launch and for each risky change, list what happens if the software shows the wrong patient, a stale result or nothing at all, and design the mitigation (confirmation of identity, staleness labels, downtime procedure).
2. **Purpose-based access** — each grant names a purpose (treatment, billing, research); the access log records it; reports show unusual access patterns.
3. **Design with clinicians** — observe the real workflow; fewer clicks at the point of care, no alert fatigue (warnings that matter only), keyboard paths for staff.
4. **Standards at the edges** — use HL7 FHIR resources and standard code systems where integrations need them; keep the mapping layer tested with sample messages.
5. **Patient-friendly language** — appointment and result screens written for patients, in every interface language, accessible to WCAG 2.2 AA (older users, low vision).
6. **Evidence for compliance** — keep risk assessments, access reviews, backup restore tests and processor agreements as dated records; auditors ask for proof, not intentions.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Health data sent to analytics, logs or error trackers | A reportable breach | Allow-listed fields only; scrub logs; covered processors |
| Diagnosis or clinic type in SMS, email subjects or push text | Privacy breach on lock screens and shared devices | Neutral notification templates, tested |
| Clinic scoping done in the interface only | Cross-clinic data exposure | Scope in every query plus cross-tenant tests |
| No downtime plan | Clinic stops work during an outage | Printable schedules, read-only cache, recovery reconciliation |
| Treating a decision-support feature as plain software | Unapproved medical device on the market | Intended-use decision recorded early with a regulatory review |
| Automatic patient merges | Records of two people combined, clinical harm | Reviewed merges with undo |
| Free-tier providers without the required agreement | Unlawful processing | Agreements checked before any provider is chosen |

## Production readiness checklist

- [ ] Data map: every place health data is stored, processed or sent, each with its legal basis and agreement.
- [ ] Access log on every read and write of clinical data, with a review report.
- [ ] Cross-clinic and cross-patient access tests for every endpoint.
- [ ] Notification templates reviewed for leaked clinical details.
- [ ] Backup restore and downtime procedure rehearsed.
- [ ] Intended use and medical-device status decided and recorded by a qualified professional.
- [ ] Hosting region meets each market's residency rules.

## Architecture defaults

- **Modular monolith with one relational database**, encrypted at rest, hosted in a region that satisfies the markets' residency rules; scheduling, records, consent and audit as modules.
- Authorisation as a single policy module (role plus relationship to the patient plus purpose), enforced on every read.
- Adopt HL7 FHIR at integration boundaries rather than inventing a model, in the release the partner or regulator names: usually R4 (4.0.1), which the US certification criterion for patient and population APIs asks for; R5 is the newest published release, so choose it only when the other side asks for it. The internal model may stay simpler.
- Audit log append-only and separate from the clinical tables.

## Kit homes

- [`booking.md`](../../07-judgment/booking.md) — slots, holds, double-booking prevention.
- [`compliance-ethics-risk.md`](../../07-judgment/compliance-ethics-risk.md) · [`threat-modeling.md`](../../07-judgment/threat-modeling.md).
- [`ai-engineering.md`](../../07-judgment/ai-engineering.md) — when AI touches clinical text.
- [`proptech-travel/`](../proptech-travel/README.md) — calendar synchronisation patterns when practitioners sync outside calendars.

## Sources

| Source | Checked |
|--------|---------|
| HL7 FHIR (newest published release R5; R4 is 4.0.1) — https://hl7.org/fhir/ | 2026-11-30 |
| US certification standard for health APIs, 45 CFR 170.215 — https://www.ecfr.gov/current/title-45/section-170.215 | 2026-12-25 |
| Domain analysis and subdomain classes — https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis | 2026-11-30 |

Also official, not fetched automatically (the sites refused or returned an empty page); open them before relying on a detail: the HIPAA Security Rule at hhs.gov and the GDPR text on EUR-Lex (CELEX 32016R0679).
