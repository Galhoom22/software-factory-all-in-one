# NPHIES insurance integration

| | |
|--|--|
| **Kind of project** | Connect an existing medical system (clinic, hospital, pharmacy, lab or optical system) to NPHIES, Saudi Arabia's national platform for health-insurance exchange, so it can check eligibility, request prior authorization, submit claims and handle the follow-ups |
| **Typical stack asked for** | C# on ASP.NET Core (the listing seen named "C# web"); the exchange itself is stack-neutral FHIR R4 over mutually authenticated HTTPS |
| **Last checked** | 2026-12-02 — verify every external fact on the official source before quoting or building |

Open only after [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) classifies a listing as this kind. Facts about the exchange come from the official NPHIES FHIR implementation guide (Healthcare Financial Services IG, edition 1, version 1.0.0, STU, on FHIR R4 4.0.1, package `nphies-fs#1.0.0`, generated 2025-12-03 and marked as a development build). The guide says it has never been formally published, so confirm each rule against the edition the client's conformance environment enforces.

## What clients ask for

- "Connect our ready medical system to NPHIES; only the integration is missing."
- "Someone who understands insurance procedures, the API and its responses."
- Variants to expect: one transaction only (usually eligibility), the full revenue cycle (eligibility → prior authorization → claim → payment reconciliation), or fixing rejections in an integration someone else started.

## Listings seen

| Month | Platform | Type | Budget band | Duration band | Stack | Outcome |
|-------|----------|------|-------------|---------------|-------|---------|
| 2026-12 | [Mostaql](../../platforms/mostaql/README.md) | Fixed | USD 2,000–3,000 | 4–5 weeks | C# web | Harvest only (kit seeded from it) |

**Patterns in the competing proposals on that listing** (summarised, no names): the strongest openings named FHIR, offered a free step-by-step integration plan before any commitment, or named the real risk — a message that reaches the exchange can still be rejected because a local service was mapped to the wrong code, and "sent" is not "paid". Several were honest about never having connected to this exchange and explained how they would close the gap. Weak ones opened with a biography, listed unrelated web stacks, or proposed a language the client did not ask for.

## What the client actually needs

- **The real work is not "an API call".** It is: the provider's onboarding and certificate, mapping the system's own services, drugs and diagnoses to the codes the exchange binds, building FHIR message bundles that pass validation, handling deferred answers by polling, and keeping a durable log of every message for audit and resubmission.
- **The one risk that decides success:** claims rejected or reduced for coding and data reasons, which delays the clinic's cash. The integration succeeds when payers accept clean claims, not when the HTTP call returns 200 (the exchange returns HTTP 200 even for business errors; error handling page).
- **Dependencies only the client controls:** the provider's licence and registration with the exchange, the X.509 certificate the exchange issues to each party (message exchange page, Message Transport), access to the test and conformance environments, and the payer contracts. Each one is a written condition with a date in the proposal.

## Questions to ask before quoting

1. Which transactions are in scope: eligibility only, or prior authorization, claims, information submission and requests, cancel and status, payment reconciliation? Which claim types (institutional, professional, pharmacy, oral, vision)? Each adds profiles and test cases.
2. Is the provider already registered with the exchange, and does it hold its certificate and test-environment access? If not, who applies and by when?
3. How does the system store services, drugs and diagnoses today, and does a mapping to the exchange's code systems (SBS from ACHI, SFDA medication codes, ICD-10-AM) already exist? Unmapped catalogues are hidden effort that the quote must include.
4. What is the system's stack and version, its database, and how will code be delivered (repository access, a separate module, a service the system calls)?
5. Who signs off acceptance, and against which test cases — the exchange's conformance cases, or the clinic's real workflows in the test environment?

## Estimate and plan

The kit's first estimate — engineering judgment from the guide's scope, not measured on a delivered project — for one experienced developer with AI assistance, assuming the client's onboarding and certificate are ready and the code mappings exist; add the mapping work separately when they do not. Calibrate after each project and correct this table.

| Step | Delivers | Effort |
|------|----------|--------|
| 1. Discovery | Agreed scope, transaction list, test cases, access to the code and the test environment, data flow diagram | 1–2 days |
| 2. Connectivity | Mutual-TLS client with the issued certificate, `$process-message` call, message log table, a passing round trip in the test environment | 1–2 days |
| 3. Eligibility | Request bundle from the system's patient and coverage data, response parsing into the system, offline-reference fallback | 2 days |
| 4. Prior authorization | Five profile builders as needed, `preAuthRef` stored per authorization, add / change / cancel flows with stable item sequence | 3–5 days |
| 5. Claims | Claim builders, episode and patient-invoice identifiers, `preAuthRef` carried into the claim, cancel-then-resubmit and `related` resubmission | 3–5 days |
| 6. Follow-ups | Polling worker, information submission and requests with attachments, status check, payment reconciliation | 3–4 days |
| 7. Conformance and handover | Conformance test cases passed, error dashboard, runbook, handover session | 2–3 days |

A full-cycle integration on a ready system takes about 15–23 working days, about 3 to 4.5 weeks at five working days a week. A 30-calendar-day duration holds 20–22 weekdays before holidays (count the actual dates, then subtract holidays), so the upper end does not fit: quote the full cycle inside a 30-day duration only when the scoped estimate plus a stated contingency fits the actual working days of those dates; otherwise agree a smaller scope, milestones or a longer duration before promising a date. Eligibility alone takes about 5 working days.

## Ready building blocks

- **One gateway client.** A single class sends a message bundle to the exchange's `$process-message` endpoint over mutually authenticated HTTPS with the party's certificate, and returns the response bundle; nothing else in the system talks to the exchange (message structure and message exchange pages). Endpoint URLs come from configuration per environment, never from code.
- **A FHIR model library instead of hand-written JSON.** For .NET, the HL7 FHIR R4 model package `Hl7.Fhir.R4` from the Firely SDK; pin the current version and check its licence on the package page when the project starts.
- **Builders per profile, fed by the system's own data.** One builder per transaction profile (eligibility request, each prior-authorization and claim type, communication, poll, status, cancel), each validated against the guide's profiles before sending.
- **A durable message log.** Store every request and response bundle with its `MessageHeader.id`, the focal resource's business identifier, the event code, the outcome and timestamps. It powers audit, resubmission, polling targets and idempotent retries.
- **Idempotent retry by resending the same message.** A duplicate is the same `MessageHeader.id`, focal-resource identifier and body, and `Claim.identifier` (system and value) must be unique (message exchange page, Duplicate Checking). A retry therefore resends the logged bundle unchanged, with the same `Bundle.id` and `MessageHeader.id`; a new attempt gets new identifiers. The answer to a retry is the most recent response the exchange has stored, or a `queued` response when the receiver has not answered yet, so the integration accepts either and keeps polling or checking status until the final answer arrives.
- **A polling worker.** Deferred prior-authorization and claim responses, information requests and payment reconciliations arrive only by polling: a `Task` with code `poll`, an optional `Task.focus.identifier` for one message, `count` up to 100 and include or exclude message types (polling use case). A claim response returned in the same session may itself carry an information request (`CommunicationRequest`) — the claim response bundle allows one and the workflow returns "additional information requests" — so handle information requests in real-time responses as well as in polled messages (claims and information request use cases).
- **A code-mapping table** from the system's catalogue to the bound code systems, with a reviewer and an effective date per row.
- **Synthetic test fixtures** only: the guide forbids real patient or confidential data in the testing and conformance environments and requires masked or dummy data (message structure page, Endpoint Operation: Process Message).

## Best practices

1. **Check eligibility first and carry its result.** Checking first is advice, not a precondition; when a check was performed before the authorization or claim, the request must include its evidence — the eligibility response, or the offline reference and date when it was checked by phone or portal (prior authorization and eligibility use cases).
2. **Keep item sequence numbers stable** across a prior authorization, its changes and the claim; a change sends a new request with the `preAuthRef` and **all** services still to be performed, including those already approved and those completed (with their `servicedDate`); a service removed from the plan is left out, and the others keep their sequence numbers. To change an item's quantity or details: if none of it was provided, drop that item and add the changed service as a new item with a new sequence number; if part of it was provided, reduce the item to the provided quantity with its `servicedDate` and add a new item for the remainder (prior authorization use case, Changing the List of Services).
3. **Treat claims as immutable.** A claim the exchange answered with errors is not cancelled: correct it and submit it again (error handling and cancel use case). To correct the content of a claim that was accepted without errors (a wrong code, a missing service), first cancel it with a `cancel-request` naming its identifier in `Task.focus`, then submit a new claim (claims use case). Resubmission is a separate path for a claim the payer partially approved or rejected: a new claim with `Claim.related.claim` pointing to the original and relationship `prior`, including all services and the supporting information (claims use case).
4. **Use the episode identifier consistently** on every claim in one episode of care, and the patient-invoice identifier on each item (claims use case).
5. **Respect the limits:** at most 10 MB per message, 200 claims per batch, all claims in a batch to one payer, and at most 100 messages per poll (message exchange and batch claims pages).
6. **Read errors by rule type.** Error codes take the form `RR-NNNNN`, where the prefix names the rule type: business and validation, data type, binding or cardinality (error handling page). Map each code to a message a billing clerk can act on; the full list is the guide's Business and Validation Rules spreadsheet.
7. **Fall back by status check, not by guessing.** When a final answer is overdue, send a `status-check`; status requests are not queued and fail immediately when undeliverable (status use case).

## Common mistakes

- **Counting HTTP 200 as success** — business rejections also return 200 → read the response bundle's outcome and errors every time.
- **Retrying with new identifiers** — creates a second claim or authorization → resend the logged bundle unchanged for a retry.
- **Leaving code mapping to the end** — hidden effort, and codes the payer cannot read put every claim at risk of rejection → price and schedule it in discovery.
- **Expecting polling to recover eligibility** — eligibility and status answers are not stored for polling; resend the same transaction (message exchange page, Message Transmission).
- **Editing a submitted claim** — claims cannot change → correct and resubmit a claim the exchange answered with errors; cancel an accepted claim before submitting its corrected version.
- **Real patient data in the test environment** — forbidden by the guide → synthetic fixtures only.
- **A go-live date that ignores onboarding** — the certificate and registration are the client's path → make each a dated condition.

## Acceptance checklist

- [ ] Every in-scope transaction passes in the test or conformance environment with synthetic data, with logged request and response bundles as evidence.
- [ ] A retry of a timed-out request resends the same logged message (same `Bundle.id` and `MessageHeader.id`), and the system handles both a `queued` answer and the later stored response without failing solely because the answer is `queued` or a replay of a stored response; validation and business errors in the stored response are still handled and reported.
- [ ] Deferred answers arrive through the polling worker and update the system.
- [ ] Every error code returned in testing shows an actionable message to the billing user.
- [ ] Certificates and endpoints come from configuration per environment; no secret is in the code or the repository.
- [ ] The code-mapping table covers every service, drug and diagnosis the clinic bills in testing.
- [ ] Runbook: certificate renewal, environment switch, reading the message log, resubmitting a rejected claim.

## Proposal angle

- **Opening:** the client's goal (the ready system gains insurance transactions) and the real risk (clean, correctly coded claims that payers accept, not just a working connection).
- **Free deliverable:** a one-page integration plan naming the transactions, the data each one needs from the system, and the client's onboarding steps.
- **Questions:** the five above, shortened to the two or three that change the price.
- **Proof:** delivered FHIR or payer integrations; when this exchange is new to the sender, say so and show the plan instead.

## Kit homes

- [`07-judgment/integration-engineering.md`](../../../07-judgment/integration-engineering.md) — the external-partner checklist this project fills.
- [`business-domains/healthtech-medical/`](../../../business-domains/healthtech-medical/README.md) — health data isolation, audit and clinical safety.
- [`markets/gulf-gcc/`](../../../markets/gulf-gcc/README.md) — Saudi personal-data law and market context.
- [`07-judgment/data-protection.md`](../../../07-judgment/data-protection.md) — inventory, encryption, log hygiene and breach response for health data.
- [`technologies/aspnet-core/`](../../../technologies/aspnet-core/README.md) and [`technologies/csharp/`](../../../technologies/csharp/README.md) — the stack craft when the client's system is .NET.

## Sources

| Source | Checked |
|--------|---------|
| NPHIES FHIR implementation guide, home, `portal.nphies.sa/ig/index.html` — edition, version, FHIR R4, use-case list | 2026-12-02 |
| NPHIES IG, message structure, `portal.nphies.sa/ig/message-structure.html` — `$process-message`, event codes, focal resources, no real data in test environments | 2026-12-02 |
| NPHIES IG, message exchange, `portal.nphies.sa/ig/message-exchange.html` — certificates and mutual TLS, limits, duplicate checking, retransmission | 2026-12-02 |
| NPHIES IG, error handling, `portal.nphies.sa/ig/error-handling.html` — HTTP 200 for business errors, `RR-NNNNN` codes | 2026-12-02 |
| NPHIES IG, conformance, `portal.nphies.sa/ig/conformance.html` — R4, code systems | 2026-12-02 |
| NPHIES IG use cases — eligibility, prior authorizations, claims, claim batch, polling, status, cancel, information submission and request, payment reconciliation (`usecase-*.html` pages) | 2026-12-02 |
| NuGet package page for `Hl7.Fhir.R4` (Firely SDK) | 2026-12-02 |
| The Mostaql listing behind the Listings seen row, read directly on the platform — only the coarse bands in that row are kept (link withheld: it identifies a client, SF-40) | 2026-12-02 |
