# Judgment — session and auth signing-secret rotation

**Last checked:** 2026-12-05.

Rotate the secrets that **sign or encrypt cookies, sessions, nonces, and long-lived “remember me” tokens** — on a schedule and on demand after suspected compromise. Distinct from TLS certificates, payment API keys, mobile code-signing keys, and data-at-rest encryption keys ([`data-protection.md`](data-protection.md), [`mobile-release.md`](mobile-release.md), [`payments.md`](payments.md)).

Absorbs forever-generic craft from [amElnagdy/salt-shaker](https://github.com/amElnagdy/salt-shaker) (GPLv2 WordPress salt rotation with schedule + audit trail, checked 2026-12-05). Do **not** vendor the plugin; teach the practice for any stack (`APP_KEY`, JWT HMAC secrets, cookie signing keys, framework session keys, WordPress `AUTH_*` / `*_SALT` defines, …).

## Problem this prevents

Stolen session cookies stay useful for months because signing secrets never change. Teams also rotate blindly without telling operators that **every signed-in user is logged out**, or they edit the wrong config path, or they leave no audit of who rotated what when. On compromise, “we’ll rotate later” keeps the attacker’s cookie valid.

**Target:** signing secrets exist, are strong, are rotatable (manual + optional schedule), rotations are audited, and side effects are known before the button is pressed.

## When to open this guide

- Designing auth/session cookies or “remember me”
- Standing up a new environment’s `APP_KEY` / session secret / JWT secret
- Suspected cookie theft, staff offboarding, or leaked config that contained signing secrets
- Adding scheduled secret rotation to ops / SECURITY runbooks

## What counts as a session signing secret

| Include | Exclude (other homes) |
|---------|------------------------|
| Framework app key used to encrypt/sign cookies or sessions | TLS / ACME certs ([`test-environments.md`](test-environments.md), DEPLOYMENT) |
| JWT / HMAC secrets for access or refresh tokens the product issues | Payment provider API keys ([`payments.md`](payments.md)) |
| “Remember me” / auth cookie salts and nonce keys | Android upload keystore / Apple distribution certs ([`mobile-release.md`](mobile-release.md)) |
| CSRF-related secrets tied to the same cookie jar when the stack uses them | Data-encrypting keys for columns/files at rest ([`data-protection.md`](data-protection.md)) |

## Rules

1. **Secrets live outside the repo.** Env / secret manager / protected config file — never committed, never in images ([`data-protection.md`](data-protection.md) § 1, the row Secrets).
2. **Generate with enough entropy.** Use the platform’s recommended generator (or CSPRNG); fail closed if keys are missing or empty — do not run auth with blank salts.
3. **Know the blast radius before rotating.** Changing signing secrets typically **invalidates all existing sessions and remember-me cookies**. Tell operators and, when user-facing, document the outage (everyone re-authenticates). Prefer a maintenance window for scheduled rotation on large populations.
4. **Manual + optional schedule.** Support an immediate rotate path for incidents; optional cadence (e.g. weekly/monthly) when the product’s risk accepts mass logout. Cadence is a product decision recorded in SECURITY / DEPLOYMENT — not every app needs auto-shake.
5. **Audit every rotation.** Record UTC time, actor (user/system), trigger (manual / schedule / incident), success/failure, config target path (not the secret value), and approximate sessions affected. Keep **hashes or fingerprints** of old/new material if useful for forensics — never log the raw secret. Retain failures longer than successes; auto-purge with a defined retention.
6. **Fallback generation.** If an external salt API is unavailable, generate locally with a CSPRNG so rotation is not blocked by a third party — but still audit the source.
7. **Config path may not be default.** Some installs keep secrets outside the app tree; the rotate tool must resolve the real file/secret store (filter, env, vault path) before writing.
8. **Least privilege to rotate.** Only roles that may change production secrets; CSRF/capability checks on any admin UI; no rotate from unauthenticated endpoints.
9. **Prove after rotate.** Smoke: login works with a new session; an old cookie/token is rejected once the old key is no longer accepted (rule 11); health checks green. When a **planned** rotation fails, restore from the pre-rotate backup of the secret material (kept in the vault, not git), wait until every server and worker writes with the old key again, and keep the new key listed as a previous key until no stored value is encrypted with it (re-encrypt those first), or they become unreadable (rule 11). After an **incident**, never put the old key back: repair the fault, or generate another new key and keep the first one as a previous key until its values are re-encrypted. If that one leaked too, a separate job re-encrypts them; the application never lists it.
10. **Incident path.** On suspected session hijack or leaked config: rotate **immediately**, revoke refresh tokens if the product has them, force re-auth, and open the breach/incident playbook when personal data may be involved ([`incident-response.md`](incident-response.md), [`data-protection.md`](data-protection.md) § Respond).
11. **Previous-key lists and rolling rollouts.** Some frameworks decrypt with the current key and then each listed previous key, so a listed old key keeps old cookies, sessions and encrypted values valid.
    - **Planned rotation:** use that overlap. Start re-encrypting stored data only once every instance encrypts with the new key (two phases with several instances, below), or a lagging instance writes old-key rows behind the job. Then remove the old key; rule 9's old-cookie check applies from then on.
    - **Incident:** never list a compromised key in the serving application. Remove it at once (everyone re-authenticates, rule 10). Until stored data is re-encrypted, reads of values encrypted with the old key fail, so plan for that outage (maintenance mode, or switch off the features that read them).
    - **Incident re-encryption:** run it in a separate job that alone holds the old key. Start the job only after every instance has stopped encrypting with the old key, or rows written behind the job stay on it. Destroy the old key only after the job finishes, or rows it has not reached are lost.
    - **Several instances:** roll a planned rotation out in two phases so no instance meets a value it cannot decrypt — first list the new key as a previous key everywhere while the old key still encrypts, then make the new key current and the old one previous. A phase is done only once every running process — servers and queue workers — uses the new settings; restart the ones that read settings at startup.

## Day workflow hook

1. Inventory which signing secrets the product uses and where they live.
2. Ensure they exist and are strong in every environment before first real user.
3. Document rotate runbook (manual steps + optional schedule + logout side effect) in product `SECURITY.md` / `DEPLOYMENT.md`.
4. After any rotate: audit entry + smoke proof.

## Anti-patterns

| Do not | Why |
|--------|-----|
| Leave default or empty signing secrets in production | Trivial session forgery |
| Commit salts / `APP_KEY` / JWT secrets | Permanent leak surface |
| Rotate without warning on a live population | Unexpected mass logout / support storm |
| Log raw secrets in the audit trail | The audit becomes the breach |
| Rely only on a third-party salt API with no local fallback | Rotation stalls when the API is down |
| Treat payment or TLS keys as “session salts” | Wrong lifecycle and owners |

## Professional bar (checklist)

- [ ] Signing secrets inventoried, outside git, non-empty in every deployed env
- [ ] Immediate rotate path exists; side effect (session invalidation) documented
- [ ] Optional schedule is an explicit product choice with operator awareness
- [ ] Audit trail: who/when/method/status — no secret plaintext; retention defined
- [ ] Post-rotate smoke: new login works; old cookie/token fails once the old key is no longer accepted (rule 11)

## Related homes

- [`data-protection.md`](data-protection.md) · [`threat-modeling.md`](threat-modeling.md) · [`incident-response.md`](incident-response.md) · [`ci-hardening.md`](ci-hardening.md)
- Product templates: [`templates/docs/SECURITY.md`](../templates/docs/SECURITY.md)
- Upstream inspiration (optional): [amElnagdy/salt-shaker](https://github.com/amElnagdy/salt-shaker)
