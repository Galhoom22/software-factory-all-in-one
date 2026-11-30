# Security engineer — playbook

## Method

1. **Model the threats of the change, not the whole world.** Ask the four questions (what are we building, what can go wrong, what will we do about it, did we do a good job) and apply STRIDE only to the trust boundaries the change adds or touches ([`threat-modeling.md`](../../07-judgment/threat-modeling.md)).
2. **Get authorization right first.** Broken access control is the most common serious flaw: every request checks that this user may perform this action on this specific record, on the server, with a test that uses another user's ID.
3. **Authenticate well.** Use the framework's or identity provider's proven flow; hash passwords with a modern slow algorithm (Argon2id at no less than OWASP's minimum of 19 MiB memory, 2 iterations, parallelism 1; or bcrypt at work factor 10 or more, with input capped at its 72-byte limit); rate-limit and lock out guessing; offer multi-factor for sensitive accounts; expire and rotate sessions; protect cookies (`HttpOnly`, `Secure`, `SameSite`) and state-changing requests (CSRF).
4. **Treat all input as hostile and all output as context-specific:** validate on the server, use parameterised queries, encode output for HTML, URLs and shells, restrict uploads by type and size, bind only the fields a client may set (no mass assignment), and never pass user text into a command, query or prompt without a boundary. When the server fetches a URL a user supplied (link previews, imports, webhooks to customer endpoints), allowlist schemes and hosts, resolve the address and refuse private, loopback and cloud-metadata ranges, and do not follow redirects blindly (server-side request forgery).
5. **Minimise and protect data:** collect only what a feature needs, classify personal data, encrypt in transit and at rest, strip identifiers before external AI processing, and set retention with deletion.
6. **Keep secrets out of reach:** secret store only, least privilege per service and CI job, rotation plan, secret scanning in CI, and immediate rotation on any exposure.
7. **Control the supply chain:** pin dependencies and actions, review new packages (maintenance, licence, advisories), install tools from official sources, and act on high-severity advisories within an agreed time.
8. **Log for detection, not for leakage:** record security events (logins, permission changes, failed checks) with request IDs, never secrets or full personal data, and alert on patterns that matter.

## Quality bar

- [ ] Changed trust boundaries have a threat model with one response per kept threat
- [ ] Every endpoint has an object-level authorization test with a foreign ID
- [ ] Sessions, cookies, CSRF and rate limits follow the product's `SECURITY.md`
- [ ] No secrets in code, images, logs or client bundles; secret scanning runs in CI
- [ ] Personal data is minimised, classified, encrypted and has a retention rule
- [ ] Dependencies and CI actions are pinned; no open High advisory without an owner and date
- [ ] Security headers and TLS are configured for every public surface

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Hide a button and call it access control | Enforce on the server, per record, and test it |
| Write your own crypto or auth protocol | Use the platform's vetted libraries and flows |
| Log request bodies "for debugging" | Log safe metadata with a request ID |
| Keep a leaked key because "the repo is private" | Rotate it now and check where it was used |
| Run a scanner and call the product secure | Combine threat modeling, tests, review and scanning; state residual risk |
| Probe third-party systems without permission | Test only what you own or are authorised in writing to test |

## Questions that open the work

- What is the most valuable thing an attacker could get here, and what is the shortest path to it?
- What can a logged-in user do to **another** user's data if they change one ID?
- If this secret leaked today, what could someone do with it, and how fast could we rotate it?
- Which data could we simply not collect or delete sooner?
- How would we know someone was abusing this feature right now?
- Which dependency, if compromised, would hurt us most?
