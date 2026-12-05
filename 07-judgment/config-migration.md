# Judgment — application configuration migration

**Last checked:** 2026-12-05.

Move **application settings** between environments or sites (staging ↔ production, template shop → new shop, golden fixture → empty install) without dumping live content or secrets. Distinct from schema migrations ([`database-engineering.md`](database-engineering.md)) and from standing up hosts ([`test-environments.md`](test-environments.md)).

Absorbs forever-generic craft from [amElnagdy/migratestore](https://github.com/amElnagdy/migratestore) (GPLv2 WooCommerce settings export/import, checked 2026-12-05): sliced packages, paired exporter/importer allowlists, dependency fail-closed, refuse dirty targets for ID-bearing structures. Do **not** vendor the plugin or its WooCommerce option catalogs.

## Problem this prevents

Teams copy whole databases “to get the settings,” and ship customer PII, payment tokens, and environment URLs into the wrong place. Or they paste admin screens by hand and drift. Or an import accepts arbitrary keys from a zip and overwrites `siteurl` / secrets. Or relational config (shipping zones, tax tables) is merged onto a non-empty target and duplicates IDs silently.

**Target:** configuration moves as **named, allowlisted packages**, secrets stay out, content stays out, and the target is safe to receive the package.

## Four lanes (do not mix)

| Lane | Examples | Tooling home |
|------|----------|----------------|
| **Schema** | Tables, columns, indexes | [`database-engineering.md`](database-engineering.md) expand/contract |
| **Configuration** | Tax rules, shipping zones, email templates, feature flags defaults, checkout endpoints, privacy copy toggles | **This guide** |
| **Content / operational data** | Products, orders, customers, media | Product import jobs / ETL — not this guide |
| **Secrets & environment** | API keys, DB URLs, OAuth clients, webhook signing secrets | Env / secret manager — **never** in a settings zip |

If a value changes per environment (base URL, mail host, payment mode), it is **not** configuration for blind copy — strip or remap it, or leave it for env.

## When to open this guide

- Cloning settings from a golden / staging store into a new environment
- Promoting non-secret ops config without a full DB dump
- Designing admin “export / import settings” or CI fixtures for configuration
- An e-commerce or SaaS product has heavy admin settings that humans re-key today

## Package design

1. **Slice by concern.** Separate packages (general, tax, shipping, email, …) beat one megadump — smaller blast radius, clearer review, easier re-run.
2. **Paired exporter and importer.** The importer’s allowlist is derived from what the exporter is allowed to emit. Unknown keys → reject the package; never `update_option`-style writes for arbitrary names.
3. **Portable format.** Versioned JSON (or similar) inside a bounded archive is fine; name the package type in the filename or manifest so the wrong importer cannot run.
4. **Authz + CSRF + upload bounds.** Import/export are privileged admin actions: capability check, CSRF/nonce, size/type limits, store extracts outside the web root, delete temps even on failure.
5. **Sanitize and validate.** Treat package contents as untrusted input. Prefer structured decode + typed fields over “unserialize whatever was in the zip.”
6. **Dependency fail-closed.** If the platform feature or archive library the feature needs is missing, disable the UI and say why — do not fatal halfway through import.
7. **Dirty-target policy for ID-bearing graphs.** Tables or graphs with stable IDs (zones → methods → locations) either require an empty target, an explicit replace with backup, or a documented remapping strategy. Silent merge that reuses foreign IDs is forbidden.
8. **Post-import proof.** After import, open the settings surfaces (or hit the APIs) that the package claimed to set; record what was verified. A green unzip is not evidence.
9. **Human-readable inventory.** List what each package includes and excludes (especially: no customers, no orders, no secrets).

## Day workflow hook

1. Name the lane: configuration only — not schema, not content, not secrets.
2. Choose packages; export from the source of truth; review the artifact (keys, no secrets, no PII).
3. Prepare the target (empty or replace policy); import; run post-import proof; delete temp extracts.

## Anti-patterns

| Do not | Why |
|--------|-----|
| Dump the whole database to “copy settings” | Moves PII, secrets, and env URLs |
| Accept any key present in the zip | Option/settings injection |
| Mix live customer/order data into a settings package | Wrong lane; compliance risk |
| Merge ID-bearing config onto a non-empty target without a rule | Duplicate or orphaned rows |
| Leave unzip temps on disk | Disk fill + leftover secrets if mis-packaged |
| Vendor a store-specific plugin as the product’s migration SoT | Stack lock-in; teach the rules instead |

## Professional bar (checklist)

- [ ] Package inventory lists includes/excludes; secrets and content absent
- [ ] Importer allowlist matches exporter; unknown keys fail closed
- [ ] Privileged import path has authz, CSRF, size/type limits, temp cleanup
- [ ] ID-bearing structures have empty/replace/remap policy — no silent merge
- [ ] Post-import proof on the settings surfaces the package owns

## Related homes

- Schema: [`database-engineering.md`](database-engineering.md) · Hosts: [`test-environments.md`](test-environments.md) · Trust: [`data-protection.md`](data-protection.md) · Partners: [`integration-engineering.md`](integration-engineering.md)
- E-commerce vertical: [`business-domains/ecommerce-retail/`](../business-domains/ecommerce-retail/README.md) (catalog/orders stay in content lane)
- Upstream inspiration (optional): [amElnagdy/migratestore](https://github.com/amElnagdy/migratestore) — re-verify; do not install as kit dependency
