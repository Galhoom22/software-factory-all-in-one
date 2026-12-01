# ERP and enterprise systems

| | |
|--|--|
| **Vertical** | ERP and enterprise systems (accounting, procurement, inventory and manufacturing back office, HR and payroll, CRM, internal line-of-business tools) |
| **Typical sub-domains** | Organisation and users, permissions, approvals and workflow, general ledger, purchasing, sales and invoicing, HR and payroll, CRM, reporting, audit |
| **Intent** | Run one organisation's records with strict permissions, approvals, period-locked accounting and a trail auditors trust. |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| The organisation's own process (for example a production plan, a claims workflow) | Core | It is why a custom system is built instead of a packaged one |
| Approvals and workflow | Supporting | Configurable workflow is the product |
| General ledger and invoicing | Supporting or Generic | Adopt an accounting system and integrate, unless accounting is the product |
| Payroll and tax | Generic | Almost never build; adopt a provider per country |
| CRM | Supporting or Generic | Sales process is the differentiator |
| Reporting | Supporting | — |

## Core entities

- **Organisation unit** — company, legal entity, branch, department; legal entities carry their own currency, tax IDs and fiscal calendar.
- **User, role and permission** — roles group permissions; some rules need attributes (department, amount, region), so plan for role-based plus attribute-based checks.
- **Document** — purchase order, invoice, expense, leave request: a number from a gap-checked sequence per entity, a status, line items, an approval history.
- **Approval rule and step** — who must approve what, by amount thresholds and organisation unit, with delegation and escalation.
- **Journal entry** — double-entry, balanced, posted to a fiscal period; the accounting view of every financial document.
- **Fiscal period** — open, closing or closed; closed periods are immutable.
- **Employee and payroll run** — personal data with high sensitivity (salary, bank details, health-related leave).
- **Audit event** — who did what to which record, before and after values, when, from where.

## Critical workflows and invariants

1. **Document lifecycle** — `draft → submitted → approved → posted` (or `rejected`, `cancelled`); a posted document is changed only by a credit note, reversal or amendment document, never by editing.
2. **Approvals** — the submitter cannot approve their own document (segregation of duties); thresholds are evaluated at submission and recorded; delegation is time-bound and logged.
3. **Numbering** — legal document numbers are sequential per entity and series as the market's invoicing law requires; allocate them at posting inside the transaction.
4. **Period close** — no postings into a closed period; adjustments go to the open period with a reference.
5. **Multi-currency** — store the transaction currency, the entity's functional currency and the rate used; revaluation is its own journal.
6. **Payroll** — a run is calculated, reviewed, approved, then paid; a paid run is corrected by an off-cycle adjustment run.

## Compliance and security traps

- **Access control is the product** — enforce authorisation on the server for every record and every field that is sensitive (salaries, bank details); hide-in-the-UI is not control. Test that one department cannot read another's records.
- **Audit trail** — accounting and tax regimes expect an immutable, complete history and retention for years; e-invoicing mandates in many markets add format and submission rules. Verify each market's current rules.
- **Employee data** — HR records include special-category data in many regimes; minimise, restrict and set retention.
- **Insider fraud** — vendor bank-detail changes, fake vendors, split purchases under approval thresholds; require approval for master-data changes and report on threshold splitting.
- **Exports** — bulk export is the easiest data leak; permission-gate and log it.

## Scaling and concurrency bottlenecks

- **Reporting on the transactional database** — heavy reports lock or slow daily work. Default: a read replica or a reporting schema refreshed on a schedule; heavy exports as background jobs.
- **Month-end and year-end** — closing, revaluation, payroll and statements all at once; make each job idempotent, resumable and observable.
- **Number sequences** — a single counter row serialises posting; keep the locked section to the allocation only.
- **Wide permission checks** — evaluate permissions in the query (scoped to allowed units), not by loading rows then filtering in memory.

## Never do / must do

| Never | Must |
|-------|------|
| Edit a posted document or a closed period | Reversal, credit note or amendment document |
| Let the submitter approve their own request | Segregation of duties enforced on the server |
| Check permissions only in the interface | Policy checks on every read and write, tested per role |
| Build payroll tax rules by hand | Adopt a maintained payroll or tax provider per country |
| Run big reports on the primary database at business hours | Replica or reporting store, background jobs |
| Change vendor bank details without review | Approval, notification to the vendor's known contact, audit entry |

## Best practices

1. **Map the real process before the screens** — interview the people who do the work, draw each document's lifecycle and approval path, and name every exception they handle today in spreadsheets.
2. **Configuration over code, within limits** — thresholds, approvers, numbering series and fiscal calendars as data with an audit trail; the process shape itself stays in code and tests.
3. **A permission matrix as a test** — roles × actions × organisation units written as a table that a test suite executes, so every change proves who can and cannot act.
4. **Data migration is a project** — legacy data cleaned, mapped and reconciled (opening balances equal the old system's), rehearsed twice before cut-over.
5. **Fast, keyboard-friendly data entry** — bulk import, inline validation, saved filters, consistent tables; staff use these screens all day.
6. **Reports agreed early** — the statutory and management reports define which fields must exist and how they are calculated.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| Editable posted documents | Audit failures, numbers that change after filing | Reversal and amendment documents only |
| Permissions checked only in menus | Staff read salaries or other departments' data via the API | Server-side policy plus the permission-matrix test |
| Building payroll or tax engines in-house | Wrong pay, fines, endless rule changes | Adopt a maintained provider per country |
| Big-bang migration without reconciliation | Opening balances wrong for months | Rehearsed migration with balance proofs |
| Approval rules hard-coded per customer | Every policy change needs a release | Rules as audited configuration |
| Heavy reports on the live database | Daily work slows at month-end | Replica or reporting store; background exports |
| Self-approval allowed | Fraud and audit findings | Segregation of duties enforced and tested |

## Production readiness checklist

- [ ] Permission-matrix tests pass for every role and organisation unit.
- [ ] Posted documents and closed periods are immutable, tested.
- [ ] Document numbering meets each market's invoicing rules, verified.
- [ ] Audit log covers every write, privileged action and export.
- [ ] Migration rehearsal reconciled to the legacy totals.
- [ ] Month-end jobs are idempotent and resumable, tested on production-sized data.

## Architecture defaults

- **Modular monolith with one relational database**, one module per business area (purchasing, sales, ledger, HR) talking through explicit interfaces; the ledger module alone writes journal entries.
- One authorisation policy layer used by every module; one audit module that every write goes through.
- Integrate packaged accounting or payroll systems through adapters instead of rebuilding them ([`packages.md`](../../07-judgment/packages.md)).

## Kit homes

- [`enterprise-system-design.md`](../../07-judgment/enterprise-system-design.md) — boundaries and consequential writes.
- [`database-engineering.md`](../../07-judgment/database-engineering.md) — constraints, sequences, replicas.
- [`saas-b2b/`](../saas-b2b/README.md) — when the ERP is sold to many organisations.
- [`fintech-banking/`](../fintech-banking/README.md) — double-entry rules in depth.

## Sources

| Source | Checked |
|--------|---------|
| NIST role-based access control (archived project page) — https://csrc.nist.gov/projects/role-based-access-control | 2026-11-30 |
| NIST SP 800-162, attribute-based access control — https://csrc.nist.gov/pubs/sp/800/162/upd2/final | 2026-11-30 |
