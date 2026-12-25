# Judgment — data pipelines (ETL / batch)

Use this when building or changing **batch or ETL** work: scheduled imports, warehouse loads, file drops, CDC consumers, or overnight jobs. Online request/response APIs stay under [`api-design.md`](api-design.md); streaming product features under [`realtime.md`](realtime.md).

**When this applies:** new pipeline or cron; schema change on a feed; PII in a dump; poison messages; “run it again” after a failed night.

**Pairs with:** [`database-engineering.md`](database-engineering.md) · [`data-protection.md`](data-protection.md) · [`dsa-performance.md`](dsa-performance.md) · [`enterprise-system-design.md`](enterprise-system-design.md) · [`09-CI-CD.md`](../09-CI-CD.md).

**Do not duplicate** warehouse vendor tutorials — record pins in product DECISIONS. This guide is the **pipeline contract**.

**Last checked:** 2026-12-05.

---

## 1. Rules

1. **Jobs are idempotent.** Re-running the same logical batch must not double-charge, double-insert, or corrupt aggregates. Use deterministic keys, upserts, or a ledger of processed offsets.
2. **Schema is a contract.** Producers and consumers agree on versioned schemas (or explicit compatibility rules). Breaking fields need a migration plan, not a silent rename.
3. **PII is classified.** Personal data in pipelines follows [`data-protection.md`](data-protection.md): minimize, encrypt in transit and at rest as required, no real PII in fixtures or logs.
4. **Poison messages have a home.** Failed records go to a dead-letter queue (DLQ) or quarantine with enough context to replay — not an infinite retry loop and not silent drop.
5. **Observability is part of Done.** Counts in / out / error, lag, and last success time are visible; a green cron with zero rows processed is a signal, not success by default.
6. **Backfills are explicit.** Historical replays use a separate, rate-limited path with an owner and a stop condition.
7. **Secrets stay in the secret store** — not in job argv, notebook cells committed to git, or plain connection strings in the repo.

---

## Prefer / avoid

| Prefer | Avoid |
|--------|-------|
| Upsert / merge on natural or surrogate keys | Blind `INSERT` that doubles on retry |
| Versioned schema + compatibility checks in CI | “We’ll fix the column in prod” |
| DLQ + alert + replay runbook | Swallow errors to keep the job “green” |
| Partitioned / incremental loads | Full-table rewrite every night without need |
| Fictional or synthetic fixtures | Production dumps in git or CI caches |

---

## Checklist

- [ ] Re-run of the same batch is safe (idempotency evidence: test or dry-run).
- [ ] Schema version / contract documented; consumer and producer both know it.
- [ ] PII fields listed; retention and access match product COMPLIANCE / SECURITY.
- [ ] DLQ or quarantine path exists; replay steps written.
- [ ] Metrics: success, failure, lag, row counts — owned alert thresholds.
- [ ] No secrets or real personal data in repo, logs samples, or pack fixtures.
- [ ] Overlap with DB migrations reviewed ([`database-engineering.md`](database-engineering.md)).

---

## Common mistakes

| Mistake | Cost | Prevention |
|---------|------|------------|
| Non-idempotent retry | Duplicate money or rows | Keys + upsert / processed ledger |
| No DLQ | Silent data loss or stuck workers | Quarantine + alert |
| Prod dump as fixture | COMPLIANCE breach | Synthetic data only |
| Schema change without consumers | Nightly firefight | Contract + staged rollout |
| Cron success = process started | Empty loads unnoticed | Assert row / watermark SLOs |

---

## Sources

| Claim area | Official URL | Checked |
|------------|--------------|---------|
| HTTP idempotent methods | https://www.rfc-editor.org/rfc/rfc9110#name-idempotent-methods | 2026-12-05 |
| OWASP Top Ten | https://owasp.org/www-project-top-ten/ | 2026-12-05 |
| NIST SP 800-188 (de-identifying datasets) | https://csrc.nist.gov/pubs/sp/800/188/final | 2026-12-05 |

## Kit homes

- [`database-engineering.md`](database-engineering.md) · [`data-protection.md`](data-protection.md)
- [`dsa-performance.md`](dsa-performance.md) · [`enterprise-system-design.md`](enterprise-system-design.md)
- [`realtime.md`](realtime.md) — live streams vs batch
- [`09-CI-CD.md`](../09-CI-CD.md) · product SECURITY / COMPLIANCE
