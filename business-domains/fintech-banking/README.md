# Fintech and banking

| | |
|--|--|
| **Vertical** | Fintech and banking (digital wallets, neobank accounts, lending, payouts, card programs, personal finance) |
| **Typical sub-domains** | Ledger, accounts, payments and transfers, onboarding and identity verification, risk and fraud, lending, statements and reporting, reconciliation |
| **Intent** | Money is a balanced, append-only ledger moved by idempotent, reconciled operations under KYC, AML and card-data rules. |

Open only after [`07-judgment/business-domains.md`](../../07-judgment/business-domains.md) names this pack. How to apply any pack is in [the library README](../README.md#applying-a-pack).

## Typical classification

| Sub-domain | Usually | Becomes Core when |
|------------|---------|-------------------|
| Ledger and balances | Core | Almost always in a product that holds money |
| Transfers, payouts, lending decisions | Core | The product competes on speed, price or credit access |
| Risk and fraud scoring | Supporting | Fraud loss or approval rate is the selling point |
| Identity verification (KYC) | Generic | Rarely; adopt a licensed verification provider |
| Card processing, bank rails | Generic | The product is itself the processor |
| Statements, exports | Supporting | — |

## Core entities

- **Account** — a container that owns ledger entries; its balance is **derived** from entries, never a free-standing number you update.
- **Ledger entry** — one line of a double-entry transaction: account, direction (debit or credit), amount in **integer minor units** with an explicit currency, the transaction it belongs to, the effective time. Immutable.
- **Transaction (journal)** — a set of entries whose debits equal its credits, per currency. Corrections are new reversing transactions, never edits.
- **Transfer / payment order** — the business intent (who pays whom, how much, why) with its own state machine and an **idempotency key**; it produces ledger transactions.
- **Hold (authorisation)** — money reserved but not moved; has an expiry and is either captured or released.
- **Customer and verification record** — identity data, verification level, sanctions-screening result and date; drives what the account may do.
- **External reference** — the bank's or processor's ID for each movement; the join key for reconciliation.

## Critical workflows and invariants

1. **Posting** — every transaction sums to zero per currency; entries are append-only; a balance equals the sum of its entries at any point in time. Enforce in one database transaction, and add a database-level check or periodic proof job.
2. **Transfer** — `created → pending → posted` or `failed` / `reversed`. A retried request with the same idempotency key returns the first result and never posts twice. The debit side checks available balance (balance minus active holds) inside the same transaction that posts.
3. **Holds** — capture never exceeds the hold; expired holds release automatically; a released hold cannot be captured.
4. **Reconciliation** — daily (or more often) match internal entries against every external statement and settlement file by external reference and amount; every mismatch becomes a tracked exception, never a silent adjustment.
5. **Currency** — never mix currencies in one sum; conversion is its own transaction with the rate and its source recorded.
6. **Period close** — once a period is closed and reported, it is never changed; late items post in the open period with a reference to the original.

## Compliance and security traps

- **Licensing** — holding customer funds, issuing cards or lending usually needs a licence or a licensed partner in each market. Decide the model (own licence, partner bank, payments processor only) before design; it changes the architecture. Blocking question. In the EU, paying later through a third party is credit too, and financial firms owe their regulator a register of technology suppliers ([`markets/europe/`](../../markets/europe/README.md)).
- **KYC / AML** — the customer identified and verified before the account can move any money (a lighter or later check below a limit only where the market's law allows it and the licensed partner, if there is one, agrees in writing), sanctions and politically-exposed-person screening, ongoing transaction monitoring, suspicious-activity reporting through the regulator's channel, and record retention for the period the market's law sets. Follow the FATF risk-based approach as transposed in each market's law.
- **Card data (PCI DSS)** — never store, log or transmit full card numbers or security codes through your own systems; use the processor's hosted fields or tokenisation to reduce card-data scope. The page that embeds them still stays in PCI DSS scope (and must be protected against script tampering), so confirm the applicable requirements with the acquirer or a qualified assessor.
- **Strong customer authentication** — markets that require it apply it to sign-in and to payment approval; design step-up authentication into the flow, not as a later patch.
- **Insider risk** — staff tools can move money: separate duties (maker and checker), require approval for manual adjustments, and log every privileged action.
- **Account takeover** — device binding, new-payee cooling periods, out-of-band confirmation for changed payout details.

## Scaling and concurrency bottlenecks

- **Hot accounts** — a fee or settlement account touched by every transaction serialises writes. Default: shard it into sub-accounts summed on read, or post to it in batches.
- **Double spend** — two concurrent debits both read the old balance. Default: lock the account row (or use a conditional update on available balance) inside the posting transaction; never check in one request and debit in another.
- **Balance reads** — summing all entries gets slow. Default: a snapshot balance updated in the same transaction as the entries, plus a background proof that the snapshot equals the sum.
- **Month-end and batch files** — large settlement imports; process idempotently in chunks with a resumable cursor.

## Never do / must do

| Never | Must |
|-------|------|
| Store money as floating point | Integer minor units plus an ISO 4217 currency code; rounding rules written down |
| `UPDATE balance = balance - x` as the system of record | Append entries; derive or snapshot the balance in the same transaction |
| Edit or delete a posted entry | Post a reversing transaction that references the original |
| Retry a money movement without an idempotency key | One key per business operation, stored with its result |
| Trust a client or webhook amount | Recompute from your own records; verify signatures ([`payments.md`](../../07-judgment/payments.md)) |
| Fix reconciliation differences by hand in the database | A tracked exception, an adjusting transaction, an audit entry |
| Let one engineer push and approve a manual adjustment | Maker-checker approval and an immutable audit log |

## Best practices

1. **Design the ledger first.** Write the chart of accounts (customer wallets, holds, fees, settlement, suspense) and the entries each business operation posts before any screen; every feature then becomes "which entries does it post".
2. **Prove invariants continuously.** A scheduled job asserts that every transaction balances, every snapshot equals its entries, and internal totals equal the bank's; it alerts instead of fixing.
3. **Property-based and scenario tests on money paths** — random sequences of deposits, holds, captures, reversals and concurrent transfers must keep every invariant; one test retries the same request with the same key and expects one posting.
4. **Model time twice** — when an event happened (effective time) and when you recorded it (booking time); statements, interest and late corrections depend on both.
5. **Make every money operation explainable** — from any balance, an operator can list the entries and the business operation behind each one.
6. **Limits as data** — per-tier daily and per-transaction limits, velocity rules and cooling periods configured and audited, not hard-coded.
7. **Clear customer language** — show pending versus available balance, expected settlement times and fees before confirmation; every failed transfer says why and what happens to the money.

## Common mistakes

| Mistake | What it costs | Prevention |
|---------|---------------|------------|
| A balance column updated in place | Unexplainable balances, no audit, race-driven overdrafts | Append-only entries with a derived or transactional snapshot |
| Floating-point amounts | Cent drift that never reconciles | Integer minor units and written rounding rules |
| Retrying a timed-out transfer without a key | Customers charged or paid twice | Idempotency key per operation, stored with its result |
| Treating the provider's webhook as the only truth | Silent gaps when webhooks are lost | Daily reconciliation against statements and settlement files |
| Licensing model decided after the build | Re-architecture or a forced partner switch | Licence and partner model is a blocking question in planning |
| Manual database fixes during incidents | Broken audit trail, regulatory findings | Adjustment transactions through maker-checker tooling |
| One global currency assumption | Wrong sums the day a second currency arrives | Currency on every amount from day one |

## Production readiness checklist

- [ ] Every business operation maps to balanced ledger entries, tested.
- [ ] Concurrency test: parallel debits on one account never overdraw it.
- [ ] Idempotency test on every money-moving endpoint.
- [ ] Reconciliation job runs against sandbox statements and reports mismatches.
- [ ] Licence or partner model, KYC levels and limits recorded in COMPLIANCE and approved by a qualified professional.
- [ ] Card data never enters the product's systems (hosted fields or tokens only).
- [ ] Maker-checker and audit log on every manual adjustment and staff tool.

## Architecture defaults

- **Modular monolith with one relational database** that supports serializable or row-locked transactions. The ledger is its own module with a narrow API (`post`, `hold`, `capture`, `release`, `balance`); nothing else writes ledger tables.
- **Outbox** for events leaving the ledger (notifications, analytics), so a posted transaction and its event never disagree.
- Event sourcing is natural for a ledger, but a plain append-only entries table already gives the audit; adopt it only with a written force ([`architecture-patterns.md`](../../07-judgment/architecture-patterns.md)).
- Bank and processor connections sit behind adapters with contract tests and sandboxes ([`integration-engineering.md`](../../07-judgment/integration-engineering.md)).

## Kit homes

- [`payments.md`](../../07-judgment/payments.md) and [`payment-gateways.md`](../../07-judgment/payment-gateways.md) — webhooks, idempotency, provider choice.
- [`database-engineering.md`](../../07-judgment/database-engineering.md) — isolation levels, lost updates, constraints.
- [`enterprise-system-design.md`](../../07-judgment/enterprise-system-design.md) — consequential side effects and retries after timeouts.
- [`threat-modeling.md`](../../07-judgment/threat-modeling.md) and [`compliance-ethics-risk.md`](../../07-judgment/compliance-ethics-risk.md).
- [`system-design/account-insights/`](../../system-design/account-insights/README.md) — ingesting external transactions.

## Sources

| Source | Checked |
|--------|---------|
| PCI Security Standards Council document library (PCI DSS v4.0.1 current) — https://www.pcisecuritystandards.org/document_library/ | 2026-11-30 |
| EU anti-money-laundering Directive 2015/849, Articles 11 and 14 — https://eur-lex.europa.eu/eli/dir/2015/849/oj/eng | 2026-12-25 |
| Domain analysis and subdomain classes — https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis | 2026-11-30 |

Also official, not fetched automatically (the sites refused the check); open them before relying on a detail: the FATF Recommendations (fatf-gafi.org) and ISO 20022 financial messaging (iso20022.org).
