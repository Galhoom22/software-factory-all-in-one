# Judgment — data protection: prevent leaks, and respond to a breach correctly

**Last checked:** 2026-12-01.

Open this guide whenever a product **stores, processes or transmits personal, financial, health or confidential data** — in practice almost every product with users. It has two halves: **prevent** a leak by design, and, if one still happens, **respond** in a way that protects the people affected and meets the law. Pair it with [`threat-modeling.md`](threat-modeling.md) (find the leak paths), [`compliance-ethics-risk.md`](compliance-ethics-risk.md) (risk register) and [`incident-response.md`](incident-response.md) (the general incident loop).

## Problem this prevents

A data leak is rarely one bug. It is a token in a log, a backup bucket left public, an export endpoint that skips the tenant check, an API key in a repository, a vendor nobody reviewed. Then, when it is found, teams lose hours deciding who decides, wipe the evidence while "cleaning up", tell users too late or not at all, and miss a legal deadline measured in hours. Both failures are preventable with decisions made before launch.

## 1. Prevent — data protection by design

Treat every item as a release gate for the actor in focus. Each line names its source.

| Control | What to do | Source |
|---------|-----------|--------|
| **Know your data** | Keep a data inventory: each personal or sensitive field, why it is collected, where it is stored (database, cache, logs, backups, analytics, vendors), who can read it and how long it is kept. A field nobody can justify is not collected. | Minimise the storage of sensitive information ([OWASP Cryptographic Storage](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)) |
| **Collect less, keep less** | Delete or anonymise on a schedule; never keep "just in case". Data you do not hold cannot leak. | Same |
| **Encrypt in transit** | TLS everywhere, including internal service-to-service traffic and secret retrieval. | [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) § TLS everywhere |
| **Encrypt at rest** | Authenticated encryption modes (for example GCM) from maintained libraries, never custom algorithms; keys stored separately from the data they protect, and data-encrypting and key-encrypting keys fully independent; keys rotated on a defined lifetime. | [OWASP Cryptographic Storage](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html) |
| **Secrets** | Centralised secret store, least-privilege access to it, audited reads, regular rotation and expiry, secret detection before commit and in CI, no secrets in images or repositories. Session and auth **signing** secrets (app keys, cookie salts, JWT HMAC) follow [`session-secret-rotation.md`](session-secret-rotation.md) — rotate with known logout blast radius and an audit trail that never logs the raw secret. | [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) |
| **Access** | Deny by default; check object-level authorisation and tenant scope on every read, write and **export**; least privilege for staff and services; multi-factor authentication for admin and console access. Broken access control is the first item of the OWASP Top 10:2025, and missing or ineffective multi-factor authentication is an authentication failure. | [OWASP A01:2025](https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/), [A07:2025](https://top10.owasp.org/2025/A07_2025-Authentication_Failures/) |
| **Configuration** | No public buckets, debug modes, default credentials or open admin consoles; misconfiguration is A02 of the 2025 list. | [OWASP Top 10:2025](https://top10.owasp.org/2025/) A02 |
| **Supply chain** | Reviewed, pinned and scanned dependencies and vendors; A03 of the 2025 list. Every processor that receives personal data has a contract and a breach-notice duty (see § 2). | [OWASP Top 10:2025](https://top10.owasp.org/2025/) A03 |
| **Logging hygiene** | Never write to logs: access tokens, session IDs (hash them if needed), passwords, connection strings, encryption keys, payment card or bank data, sensitive personal data, or data a user did not consent to. Mask, hash or drop them. | [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) |
| **Detect** | Security events — authentication successes and failures, authorisation failures, use of higher-risk functionality, data import and export — are logged with a request ID and alert someone. A leak you cannot see is a leak you cannot stop. | [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html); [NIST CSF 2.0](https://doi.org/10.6028/NIST.CSWP.29) DETECT |
| **Backups** | Offline (or immutable), encrypted backups of critical data; regularly test that they can be restored; keep "golden images" of critical systems. | [CISA #StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide) |
| **Prove it** | Threat-model each new trust boundary; test authorisation and tenant isolation; add the controls above to the product's `SECURITY.md` checklist. | [`threat-modeling.md`](threat-modeling.md) |

**Encryption also changes the response.** Under the GDPR, notifying individuals of a high-risk breach is not required when the data was protected by measures that make it unintelligible to anyone not authorised to access it, for example state-of-the-art encryption or tokenisation ([EDPB Guidelines 9/2022](https://www.edpb.europa.eu/documents/guidelines/guidelines-92022-on-personal-data-breach-notification-under-gdpr_en), on Art. 34(3)(a)). Strong encryption with a key that was not exposed is both prevention and damage limitation.

## 2. Prepare — decide before anything happens

NIST treats preparation as part of everyday risk management: GOVERN, IDENTIFY and PROTECT prevent some incidents and prepare for the rest, while DETECT, RESPOND and RECOVER handle them; lessons from every activity feed improvement ([NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final), April 2025). Before launch, the product records in `docs/SECURITY.md`:

- **Who decides:** an incident lead, a deputy, the person who talks to regulators and users, and the qualified legal adviser to call. Contact details kept outside the systems that may be down.
- **Which laws apply:** the breach-notice rule and deadline of every launch market, taken from the market pack and checked on the official text ([`markets.md`](markets.md)). These go in `docs/COMPLIANCE.md` (PD-04). Legal output stays a draft for a qualified lawyer.
- **Processors:** each contract makes the processor notify you without undue delay when it becomes aware of a breach — under the GDPR it must do so without first assessing the risk itself (EDPB Guidelines 9/2022, on Art. 33(2)).
- **A playbook** with the steps in § 3, exercised at least once before launch; NIST notes that procedures can be tested or exercised periodically and that playbooks give people actionable steps (SP 800-61 Rev. 3).
- **A breach register** (see § 4).

## 3. Respond — the breach playbook

Run these steps in order; several can overlap. Record every decision with its time (UTC).

1. **Confirm and start the clock.** Under the GDPR a controller is "aware" of a breach when it has a reasonable degree of certainty that a security incident has compromised personal data; the notification deadline runs from then (EDPB Guidelines 9/2022). Classify it: **confidentiality** (unauthorised or accidental disclosure or access), **integrity** (unauthorised or accidental alteration) or **availability** (loss of access or destruction) — one breach can be all three (same source).
2. **Preserve evidence first, in minutes.** Before changing anything that holds evidence — an access policy, a bucket or firewall rule, an account, a log retention setting — snapshot its current state; keep who-did-what-when. Then protect the logs: place a retention hold on the relevant logs when the system can; if a hold cannot be placed, do not wait for one — preserve the logs that containment would delete or overwrite, contain, and record in the incident log that the hold was unavailable and which logs were preserved. Containment never waits for a full log copy: after the snapshot (and hold when available), the incident lead may start containment before the copy finishes; copy first any logs the containment change itself would delete or overwrite when that can be done without delaying containment, and keep copying the rest during and after containment, recording the time of each action. NIST lists the analysis and evidence work under RESPOND and recovery that supports forensics (SP 800-61 Rev. 3).
3. **Contain.** Revoke and rotate the exposed secrets, tokens and keys; close the hole (access rule, bucket, endpoint); disable compromised accounts; block the attacker's access.
4. **Assess the risk to people,** not to the company: what data, how many people, how sensitive, was it encrypted with an unexposed key, can it be misused (fraud, discrimination, identity theft, physical risk)?
5. **Notify the regulator when the law requires it.** Under the GDPR: without undue delay and, where feasible, **not later than 72 hours** after becoming aware, unless the breach is unlikely to result in a risk to people's rights and freedoms; a late notification states the reasons for the delay (Art. 33(1), quoted in EDPB Guidelines 9/2022). The notification must at least describe the nature of the breach (categories and approximate numbers of people and records), give a contact point, describe the likely consequences, and describe the measures taken or proposed (Art. 33(3)). Information may follow in phases when not all of it is known yet. Other markets set their own deadlines — use the ones recorded in § 2.
6. **Tell the people affected when the law requires it.** Each launch market sets its own condition and timing, so apply the one recorded in § 2 for every market. Under the GDPR, without undue delay when the breach is likely to result in a high risk (Art. 34(1)), in clear language, with what they should do (change a password, watch for fraud). It is not required when the data was unintelligible to the attacker (for example strong encryption), when follow-up measures mean the high risk is no longer likely to materialise, or — replaced by a public communication — when contacting everyone would take disproportionate effort (Art. 34(3), EDPB Guidelines 9/2022).
7. **Recover.** Restore from clean backups, verify integrity, watch for the attacker returning, and keep heightened monitoring for a defined period ([CISA guide](https://www.cisa.gov/stopransomware/ransomware-guide); NIST CSF 2.0 RECOVER).
8. **Learn.** Run a blameless postmortem ([`incident-response.md`](incident-response.md)), turn each root cause into a control in § 1 or a gate, and update the risk register ([`compliance-ethics-risk.md`](compliance-ethics-risk.md)).

Never hide a breach, delay a required notice to "finish the investigation first", or delete logs to reduce exposure. If someone asks for any of these, refuse and escalate (SF-07).

## 4. Document every breach

Under the GDPR the controller documents **every** personal data breach — facts, effects and remedial action — whether or not it had to be notified (Art. 33(5), EDPB Guidelines 9/2022). Keep a breach register in the product's private operations space (never in a public repository) with: date and time found, awareness time, type (C / I / A), data and people affected, risk assessment, notifications sent (to whom, when), containment, root cause and follow-up actions.

## Checklist: personal-data

1. **Personal records are readable or writable only by their owner or an allowed role in the same tenant, checked server-side.** Mistake: The API trusts any record ID while the screen hides links. Proof: request another tenant's record by ID; expect denial and no fields.
2. **Sensitive fields return masked unless a permitted purpose needs the full value, and each reveal is logged.** Mistake: admin lists and APIs dump full phone, address, identity, and payment fields. Proof: load each role's API response; masked fields stay hidden until a logged reveal.
3. **Exports cover only the caller's tenant and needed columns, neutralize spreadsheet formulas, and use a short-lived single-use link.** Mistake: a permanent public CSV link carries every column, including notes and hashes. Proof: export for two tenants, reuse the link, check formula-leading names stay text.
4. **Deleting an account erases or anonymizes its data (rows, files, search), revokes sessions and tokens at once, and names to the person what a law makes you keep, and how long.** Mistake: the deleted row stays readable or the old session works. Proof: delete a seeded account; old session, login, search, direct lookup, and its files must all fail; only the records named as kept remain, out of staff's daily screens.
5. **Deleted data leaves backups and replicas within the retention window (default 30 days) through a documented purge; audit holds stay restricted.** Mistake: the policy promises erasure while backups keep the record forever. Proof: seed expired data, run purge, confirm a restored backup omits it.
6. **Logs, reports, URLs, and analytics never hold personal fields or request bodies; redaction runs before writing.** Mistake: error trackers save the request body or a URL with an email. Proof: send fake personal values through errors and export, then search stored logs and analytics.
7. **Private pages and API responses forbid browser and shared-cache storage, and logout clears local copies and back-button views.** Mistake: a shared cache or phone shows the previous person's data. Proof: check cache headers on private responses; log out, press Back, and inspect stored cache.
8. **Removing a role or membership blocks access and revokes sessions immediately across open tabs and cached permission checks.** Mistake: cached roles or long-lived tokens keep granting access until expiry. Proof: revoke a signed-in member, then open a protected page and API call; both deny.
9. **Bulk personal-data reads are rate-limited and alert when one account reads far more than normal, so scraping is noticed.** Mistake: an authenticated account pages through the whole customer table unnoticed. Proof: read 200 seeded records in a minute; expect throttling and an alert.
10. **A scheduled job deletes or anonymizes expired personal data and alerts if it fails or skips a run.** Mistake: only a document describes retention while old records stay forever. Proof: seed expired records, run the job, confirm removal and an alert when it fails.
11. **Every personal field has a stated purpose and retention; optional fields stay optional in form and API.** Mistake: the form demands phone or birth date for later and rejects blanks. Proof: check schema and form; each field has a purpose, optional ones accept empty.
12. **Marketing consent is unchecked by default, separate from service messages, and withdrawal stops queued campaigns.** Mistake: a pre-ticked box bundles consent or unsubscribe leaves scheduled emails running. Proof: sign up with defaults, withdraw, then confirm queued campaigns stop while service mail still arrives.
13. **Personal data reaches a third party only for a listed purpose with minimal fields; recipient and fields are logged.** Mistake: the whole user table syncs to a CRM for convenience. Proof: trigger each sync with a marked account; inspect outbound fields and logs.
14. **Exports and deletions are rate-limited and capped by rows and time, so huge requests queue.** Mistake: a synchronous full-table export runs on each click and starves others. Proof: repeat a maximum-size export; expect queued or capped work and a limit message.
15. **Reads, edits, exports, and deletions log actor, record, action, and time; only the roles named for it may read that trail.** Mistake: audit rows omit the actor or allow edits, leaving a leak unexplained. Proof: do each sensitive action; entry appears, nobody can edit it, and other roles cannot read it.

## 5. Readiness checklist (before the first real user)

- [ ] Data inventory and retention schedule exist; nothing is collected without a reason.
- [ ] Encryption in transit and at rest with separately stored, rotated keys; secrets in a secret store with detection in CI.
- [ ] Object-level and tenant authorisation tested on every read, write and export.
- [ ] Logs free of tokens, passwords, keys, card data and sensitive personal data; security events alert a person.
- [ ] Offline or immutable encrypted backups with a tested restore.
- [ ] Roles, contacts and processor duties recorded in `SECURITY.md`, breach-notice duties per market in `COMPLIANCE.md`; playbook exercised once.
- [ ] Breach register ready.

## Anti-patterns

| Anti-pattern | Why it fails |
|--------------|-------------|
| "We will write the breach plan after launch" | The first breach arrives before the plan; deadlines are hours |
| Logging whole requests "for debugging" | Tokens and personal data end up in the least protected store |
| Encryption keys next to the encrypted data | One leak exposes both |
| Rotating session signing secrets with no audit and no logout warning | Stolen cookies stay valid; operators surprise every signed-in user |
| Waiting for certainty before starting the clock | The deadline runs from a reasonable degree of certainty, not from the final report |
| Cleaning up before preserving evidence | The root cause and the scope can no longer be proven |
| Notifying users with vague wording | People cannot protect themselves; trust drops further |

## Sources (checked 2026-12-01)

- NIST SP 800-61 Rev. 3, *Incident Response Recommendations and Considerations for Cybersecurity Risk Management* (April 2025): https://csrc.nist.gov/pubs/sp/800/61/r3/final
- NIST Cybersecurity Framework 2.0 (CSWP 29, 2024-02-26): https://doi.org/10.6028/NIST.CSWP.29
- EDPB Guidelines 9/2022 on personal data breach notification under GDPR, version 2.0 (2023-04-04), quoting GDPR Articles 33 and 34: https://www.edpb.europa.eu/documents/guidelines/guidelines-92022-on-personal-data-breach-notification-under-gdpr_en
- OWASP Top 10:2025: https://top10.owasp.org/2025/
- OWASP Cheat Sheets — Secrets Management, Logging, Cryptographic Storage: https://cheatsheetseries.owasp.org/
- CISA #StopRansomware Guide: https://www.cisa.gov/stopransomware/ransomware-guide
