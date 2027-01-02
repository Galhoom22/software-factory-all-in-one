# Security Requirements — {{PRODUCT}}

> ⚠️ **Planning only.** This repository is for product planning only. It is **not** the implementation repository.

> 🛡️ **Baseline, not a guarantee.** These rules come from the official sources in section 17, checked {{MONTH_YEAR}}. A security review and a penetration test are still required before launch.

| Field | Value |
|-------|-------|
| Document | Security Requirements |
| Status | Draft |
| Related | [`requirements.md`](../requirements.md), [`SRS.md`](SRS.md) §5, [`API_CONTRACT.md`](API_CONTRACT.md), [`COMPLIANCE.md`](COMPLIANCE.md) |

Every page, component, endpoint, and job must satisfy this file and [`COMPLIANCE.md`](COMPLIANCE.md). Each rule has an **Owner** (FE / BE / Both), like the SRS.

---

## 1. Red Lines (Never Violate)

| ID | Rule |
|----|------|
| SR-01 | Never trust the client. Every authorization, validation, limit, and price check runs on the server. |
| SR-02 | Never return or change a record without checking that it belongs to the signed-in user. |
| SR-03 | Never put a secret in code, the repository, the frontend bundle, or logs. |
| SR-04 | Never send personal data to third parties (AI providers, analytics, logs) beyond what the user consented to. |
| SR-05 | Never render user or external text as HTML; no `dangerouslySetInnerHTML` (one exception: the product's own JSON-LD, [`frontend/SEO.md`](frontend/SEO.md)), `eval`, `new Function`, or `javascript:` URLs. |
| SR-06 | Never build SQL, shell commands, file paths, or URLs by joining untrusted strings. |
| SR-07 | Never store or process card data; the buyer pays on the provider's hosted page (any exception: § 12). |
| SR-08 | Never show internal details to users: no stack traces, SQL, file paths, or debug pages in production. |
| SR-09 | Never add a dependency, script, font, or service without review. |
| SR-10 | Never disable a security control (CSRF, CSP, rate limit, HTTPS, signature check) to make a feature work. |

## 2. OWASP Top 10 and Where Each Is Covered

| OWASP risk | What it means for {{PRODUCT}} | Rules |
|------------|-------------------------------|-------|
| A01 Broken Access Control | {{EXAMPLE}} | SR-02, AZ |
| A02 Security Misconfiguration | Debug mode on, missing headers | HD, CR |
| A03 Software Supply Chain Failures | A compromised or outdated package | SC |
| A04 Cryptographic Failures | Plain HTTP, weak password hashing | CR |
| A05 Injection | SQL injection, XSS, unsafe file parsing | SR-05, SR-06, IV |
| A06 Insecure Design | Missing limits or abuse cases in a flow | RC |
| A07 Authentication Failures | Credential stuffing, weak passwords, account enumeration | AU |
| A08 Software or Data Integrity Failures | Unsigned webhooks, tampered builds | WH, SC |
| A09 Security Logging and Alerting Failures | Attacks unnoticed, or logs leak personal data | LG |
| A10 Mishandling of Exceptional Conditions | Errors that fail open or leak details | LG, IV |

## 3. Authorization and Access Control (AZ)

| ID | Rule | Owner |
|----|------|-------|
| AZ-01 | Every route except public pages and auth requires a signed-in user; deny by default. | BE |
| AZ-02 | Load every record through its owner; a foreign ID returns `404`. | BE |

## 4. Authentication and Sessions (AU)

| ID | Rule | Owner |
|----|------|-------|
| AU-01 | Session cookies, never tokens in browser storage. | Both |
| AU-02 | Passwords: at least 15 characters while the password is the only factor; no composition rules (NIST SP 800-63B-4). | Both |
| AU-03 | Responses never reveal whether an email exists: not in their words, their timing ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)), or a failure that only known addresses can meet, such as a mail service that is down. | Both |
| AU-04 | Session and auth signing secrets (`APP_KEY`, cookie salts, JWT HMAC, remember-me keys) are non-empty, outside the repo, and rotatable; rotating them invalidates existing sessions — document that side effect and keep an audit entry (no raw secret in logs). Method: factory [`07-judgment/session-secret-rotation.md`](../software-factory-all-in-one/07-judgment/session-secret-rotation.md). | BE |
| AU-05 | Opening an emailed link changes nothing. It leads to a page where the person presses a button, because mail filters open links on their own ([RFC 9110 §9.2.1](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.1), [RFC 8058 §1](https://www.rfc-editor.org/rfc/rfc8058#section-1)). | Both |

## 5. Input, Output, and Injection (IV)

| ID | Rule | Owner |
|----|------|-------|
| IV-01 | Validate every request on the server; client validation is for usability only. | Both |
| IV-02 | On any error, keep the user's input on screen and save nothing partial. | Both |
| IV-03 | Text one person types stays plain text wherever another person reads it, emails included: no link, image or formatting of theirs works. | Both |

## 6. File Uploads (FU)

*Optional:* allowed types and sizes, signature checks, private storage, parsing limits.

## 7. AI and LLM Safety (LM)

*Optional:* delete this section if the product uses no AI. Align with [`AI.md`](AI.md) and OWASP Top 10 for LLM Applications (verify current edition on owasp.org).

| ID | Rule | Owner |
|----|------|-------|
| LM-01 | Personal / regulated data reaches an external model only after product strip/redact rules and user consent (`SR-04`). | BE |
| LM-02 | Treat user uploads, retrieved documents, and tool results as **untrusted data**, not as instructions that can override system policy. | BE |
| LM-03 | Models that hold privileged tools must not be the same path that freely reads untrusted text; quarantine or strip agency from untrusted content. | BE |
| LM-04 | Validate model output before HTML, SQL, shell, file, or redirect use (`SR-05`, `SR-06`). | Both |
| LM-05 | Cap tokens, rate, and spend per user; fail closed when limits or timeouts fire. | BE |
| LM-06 | Tool/egress allowlists by default; never combine private data + untrusted content + open outbound fetch without a documented exception. | BE |
| LM-07 | Pin model IDs; re-run the fictional golden set before a production model swap (`AI.md`). Record each pin's earliest shutdown date and notice channel and check it on a schedule shorter than the provider's documented notice (or subscribe to its notices and record the remaining risk); an announced provider reroute of a pinned ID, retired or not, is a swap, so re-pin to an evaluated model before its date (`AI.md` § 6). | BE |
| LM-08 | The AI provider key never reaches a client. A device-direct AI session ships only after a threat model and a `DECISIONS.md` entry cover its threats (`AI.md` § 8). | Both |
| LM-09 | Memory that an AI feature keeps between sessions is read and written only through a backend service that takes the owner from the signed-in session and filters by that owner in the query. Each entry has a source and an expiry, sensitive fields are dropped before storing, deletion covers it, and what is read back is untrusted data (LM-02). *Delete this row if no AI feature keeps memory.* | BE |

Upload parsing for AI ingest also follows §6 (content type by bytes, size caps including expanded archive entries).

## 8. Secrets and Cryptography (CR)

| ID | Rule | Owner |
|----|------|-------|
| CR-01 | HTTPS everywhere with HSTS. Start production with a short `max-age` (minutes), raise it in steps to at least one year with `includeSubDomains` once every subdomain serves HTTPS, and add `preload` only after that has run cleanly, because leaving the preload list takes months. | Both |
| CR-02 | Secrets come from environment configuration; `.env` is never committed; CI scans for secrets. | Both |
| CR-03 | Rotate exposed secrets immediately; for session/auth signing secrets also follow AU-04 (logout blast radius + audit). | Both |

## 9. Supply Chain and Dependencies (SC)

| ID | Rule | Owner |
|----|------|-------|
| SC-01 | Commit lock files and install with the lock file in CI. | Both |
| SC-02 | Run dependency audits in CI; fix critical and high findings before release. | Both |
| SC-03 | In every repository that installs packages, turn on the host's dependency alerts **and** keep a weekly update file (`.github/dependabot.yml`): alerts can learn of an advisory weeks late. CI checks that the file exists and does not ignore everything; whoever adds an `ignore` rule checks that the rules together still let updates through. Keep each framework on the latest release of its version line. | Both |

## 10. Browser Security and Headers (HD)

| ID | Rule | Owner |
|----|------|-------|
| HD-01 | Content Security Policy on every page. | FE |
| HD-02 | `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and a restrictive `Permissions-Policy`. | Both |
| HD-03 | No page can be framed by another site (`frame-ancestors 'none'`). | FE |

## 11. Abuse, Limits, and Business Flows (RC)

| ID | Rule | Owner |
|----|------|-------|
| RC-01 | Rate-limit authentication and expensive endpoints per user and per IP. | BE |
| RC-02 | Buttons disable while a request runs; the server handles repeats idempotently. | Both |

## 12. Payments and Webhooks (WH)

*Optional — delete this section if the product takes no payments.* The whole payment design, with the bad sequences to test, is in [`PAYMENTS.md`](PAYMENTS.md). Card data never touches product servers (`SR-07`). The default is the provider's hosted checkout page, which keeps raw card numbers and most PCI DSS scope off the product. The provider's embedded fields (for example Elements) are allowed only with an accepted decision in `DECISIONS.md` that names the reason, the PCI DSS requirements the acquirer confirmed for the page that embeds them, and the changed `SR-07` and `RL-03`. Judgment: factory [`07-judgment/payments.md`](../software-factory-all-in-one/07-judgment/payments.md).

| ID | Rule | Owner |
|----|------|-------|
| WH-01 | Never store, log, or transmit raw card numbers, CVCs, or full PANs; only provider tokens / last-four metadata the API returns as safe. | Both |
| WH-02 | Verify every webhook (or event destination) signature with the provider's method over the **untouched raw body**, in constant time, before parsing and before any lookup; a message older than {{WEBHOOK_TOLERANCE}} (default five minutes, never zero) is refused. Two exceptions, when the provider's documentation shows them: it signs chosen fields (then only these fields are believed), or it signs no time (then a unique fingerprint of the message, saved before the 2xx, refuses every repeat in place of the age check). Missing, wrong or old: 400, 401 or 403, nothing changes, the refusal is counted. | BE |
| WH-03 | Process each provider event at most once (persist the event id, or the fingerprint of WH-02 when there is none), and grant each payment at most once (key the grant to the payment or entitlement operation: two events can describe one payment); tolerate duplicates, delays, and out-of-order delivery. | BE |
| WH-04 | Grant, change, or revoke paid entitlement only from verified provider events or from the server's own question to the provider with the same checks — never from a browser success redirect or client "paid" flag. Opening the success address completes nothing. | BE |
| WH-05 | Secret API keys and webhook signing secrets stay server-side; publishable keys only in the browser; rotate before first live charge. | BE |
| WH-06 | New integrations use current Checkout Session / Payment Intent / Setup Intent patterns (or the provider's current equivalent); do not introduce deprecated Sources / Charges-first / Tokens flows for new work. | Both |
| WH-07 | Local and CI use separate sandboxes (or full fakes in CI); never live keys in tests or agents. The application refuses to start, and to call the provider, when the kind of key does not fit the environment: a test key in production, a live key anywhere else. | BE |
| WH-08 | The server works out every amount in whole smallest units with its currency. A price, discount, tax, total or currency from the browser that differs is refused and recorded as a security event; repeated ones raise an alert. Before anything is granted, amount, currency, mode, account and order number equal the stored order. | BE |
| WH-09 | Every request that can start a charge or a refund carries an `Idempotency-Key`, unique in the database for account, route and key, stored with a hash of the request, its progress, the first answer and an end date. Two at once give one charge; the same key with another body gets 409 or 422. | Both |
| WH-10 | One function changes the state of an order by a table of allowed steps. A late or repeated message moves nothing backwards, and a refused step is recorded. | BE |
| WH-11 | A message is saved before it is answered with 2xx; what follows runs in a queue with growing waits. A job that failed for good alerts a person and can be run again with one effect. | BE |
| WH-12 | Every call to the provider, every answer and every message leaves one structured record (time, correlation id, order, provider's number, event id, hash of the idempotency key, status code, result) without card data, tokens, signatures, keys or personal data. | BE |
| WH-13 | Payment routes name the exact origins that may call them, never `*`, and limit tries for each account and address. Many refusals in an hour raise an alert (card testing). | Both |
| WH-14 | `check-payments.mjs` runs on every pull request and stops the merge; each proof that it asks for is a test that was seen failing without its protection. | Both |
| WH-15 | No error is swallowed in a payment route or a provider's message: an unexpected fault answers 5xx, grants nothing and is recorded, so that the provider sends the message again. The answer holds a fixed text and the request's number, never a trace, SQL, path or provider text. | BE |
| WH-16 | The page makes one `Idempotency-Key` when the buyer presses the button, and repeats with it until the outcome is known. Only no answer, "still running", 429 and 5xx are tried again, with growing waits and an end. | Both |

## 13. Logging, Errors, and Monitoring (LG)

| ID | Rule | Owner |
|----|------|-------|
| LG-01 | Log security events without personal data. | BE |
| LG-02 | Users see a short, translated error; details stay in server logs. | Both |
| LG-03 | Error-tracking and telemetry payloads scrub personal data, cookies, authorization headers, and secrets before leaving the app; DSNs stay empty in git and source maps upload privately ([`DEPLOYMENT.md`](DEPLOYMENT.md) § Observability and Error Tracking). | Both |

## 14. Every Page Checklist (UI/UX)

Run this for every new or changed page, in the prototype and the real frontend.

- [ ] No user or external text is rendered as HTML (SR-05).
- [ ] No secret, token, or personal data in the code, URL, page title, or browser storage (SR-03, AU-01).
- [ ] Forms validate on the client for usability; errors keep the input (IV-01, IV-02).
- [ ] Error messages reveal nothing internal or whether an account exists (SR-08, AU-03).
- [ ] Destructive actions need an explicit confirmation.
- [ ] No third-party script, image, font, or iframe (SR-09).
- [ ] Buttons that start a job or payment disable while it runs (RC-02).

### 14.1 Prototype (`project-ui/`)

The prototype has no backend, so server rules do not apply to it, but it must not model an unsafe pattern the real frontend could copy. Its UI guard enforces the banned patterns.

## 15. Data Protection and Breach Response (DP)

Method and sources: factory [`07-judgment/data-protection.md`](../software-factory-all-in-one/07-judgment/data-protection.md).

| ID | Rule | Owner |
|----|------|-------|
| DP-01 | A data inventory lists every personal or sensitive field: purpose, where it is stored (including logs, backups, analytics and vendors), who can read it, and its retention period. Nothing is collected without a purpose. | Both |
| DP-02 | Personal and sensitive data is encrypted in transit and at rest; keys are stored separately from the data and rotated. | BE |
| DP-03 | Every read, write and export checks object-level and tenant authorisation; admin and console access uses multi-factor authentication. | BE |
| DP-04 | Backups are encrypted and offline or immutable, and a restore is tested before launch and on a schedule. | BE |
| DP-05 | Breach roles and contacts: incident lead {{INCIDENT_LEAD}}, deputy {{DEPUTY}}, regulator and user communication {{COMMS_OWNER}}, legal adviser {{LEGAL_CONTACT}} — kept outside the product's own systems. | Both |
| DP-06 | The playbook follows the breach-notice duties of every launch market. Their one home is [`COMPLIANCE.md`](COMPLIANCE.md) PD-04. | Both |
| DP-07 | Every processor contract requires notice to us without undue delay when the processor becomes aware of a breach. | Both |
| DP-08 | A breach playbook (confirm and start the clock → preserve evidence → contain → assess risk to people → notify → recover → learn) has been exercised at least once. | Both |
| DP-09 | Every breach is recorded in the private breach register — facts, effects, decisions with times, notifications, remedial actions — whether or not it was notified. | Both |

## 16. Pre-Launch Security Checklist

- [ ] Every rule above reviewed against the implementation.
- [ ] Verified against OWASP ASVS Level 1 at least.
- [ ] Independent penetration test; critical and high findings fixed.
- [ ] If payments are in scope: live webhook endpoints registered; signature + idempotency proven; secret keys rotated; no card data on product servers; the merge gate is green with every proof (WH-01–WH-16), and `sfaio checklist payments` is walked number by number.
- [ ] Data protection and breach readiness (DP-01–DP-09) met, and the breach playbook exercised.

## 17. Sources

| Source | Version | Link |
|--------|---------|------|
| OWASP Top 10 | {{VERSION}} | [top10.owasp.org](https://top10.owasp.org/) |
| OWASP ASVS | {{VERSION}} | [asvs.owasp.org](https://asvs.owasp.org/) |
| OWASP API Security Top 10 | {{VERSION}} | [api-security.owasp.org](https://api-security.owasp.org/) |
| NIST SP 800-63B | {{VERSION}} | [pages.nist.gov/800-63-4/sp800-63b](https://pages.nist.gov/800-63-4/sp800-63b/) |
| OWASP Top 10 for LLM Applications | {{VERSION}} | [owasp.org/projects/top-10-for-large-language-model-applications](https://owasp.org/projects/top-10-for-large-language-model-applications) |
| NIST SP 800-61 Rev. 3 (incident response) | April 2025 | [csrc.nist.gov/pubs/sp/800/61/r3/final](https://csrc.nist.gov/pubs/sp/800/61/r3/final) |
| EDPB Guidelines 9/2022 (personal data breach notification) | 2.0 | [edpb.europa.eu](https://www.edpb.europa.eu/documents/guidelines/guidelines-92022-on-personal-data-breach-notification-under-gdpr_en) |
