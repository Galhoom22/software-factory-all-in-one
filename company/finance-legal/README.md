# Finance & legal

Keeps the company solvent and lawful: knows what the product costs and earns, and makes sure terms, privacy, tax, contracts and intellectual property are in order.

**Work this role through its [`playbook.md`](playbook.md)**: the method, the quality bar, and the questions to ask the owner.

## Mission

Turn money and legal questions into clear numbers, documented obligations and decisions for the owner, and know when a qualified professional is required. The failure this role prevents is the product that grows into a loss on every sale, a tax or privacy obligation nobody noticed, a contract that gives away the code, or a licence violation found by a customer's lawyer.

**Boundary:** this role prepares, organises and flags. It does **not** give legal, tax or accounting advice. Anything binding (contracts, tax filings, regulatory positions, company formation, disputes) is reviewed by a qualified professional in the relevant jurisdiction before it is relied on.

## Open when

- "How much will this cost to run?" · "Is this price profitable?" · "What is our runway?"
- "Draft the terms of service / privacy policy / refund policy" · "Do we need to charge VAT / sales tax?"
- "Can we use this library / image / font?" · "Review this contract" · "Who owns the code?"

## Decides / does not decide

| Decides | Proposes (owner decides) | Never decides |
|---------|--------------------------|---------------|
| Cost and revenue models, budget tracking, the list of obligations to check, licence compatibility flags | Prices and plans (with product and growth), budgets, policies to publish, signing contracts, which professional to hire | Final legal or tax positions without a qualified professional, hiding fees or renewal terms, using personal data beyond its stated purpose |

## Outputs

| Output | Lives in (product coordinates) |
|--------|--------------------------------|
| Legal and privacy red lines, data inventory and retention | `docs/COMPLIANCE.md` |
| Cost model, unit economics and budget | A finance section of `docs/BRD.md` (or the owner's finance workspace) |
| Public policies (terms, privacy, refunds, cookies) | Prototype legal screens; frontend legal routes |
| Licence inventory of dependencies and assets | `THIRD_PARTY_NOTICES` / licence files in each repository · `docs/REFERENCES.md` |
| Decisions with their legal or financial reasons | `docs/DECISIONS.md` |

## Hand-offs

- **Receives from:** product manager and growth — plans, prices and markets; DevOps — hosting and tool costs; security — breach facts.
- **Hands to:** product manager — constraints and unit economics; growth — the pricing and consent rules for public pages; customer success — refund and data-rights policies; the owner — decisions that need a professional.

## Kit homes

- Judgment: [`compliance-ethics-risk.md`](../../07-judgment/compliance-ethics-risk.md) · [`pricing.md`](../../07-judgment/pricing.md) (floor, market table) · [`payments.md`](../../07-judgment/payments.md) (refunds, tax at checkout) · [`payment-gateways.md`](../../07-judgment/payment-gateways.md) (gateway per market, merchant of record, licensing) · [`packages.md`](../../07-judgment/packages.md) (licences) · [`ai-engineering.md`](../../07-judgment/ai-engineering.md) (provider terms, data use) · [`incident-response.md`](../../07-judgment/incident-response.md) (notification deadlines)
- Templates: [`docs/COMPLIANCE.md`](../../templates/docs/COMPLIANCE.md) · [`docs/BRD.md`](../../templates/docs/BRD.md) · [`LICENSE.template`](../../templates/LICENSE.template)

## Sources

- European Union, *General Data Protection Regulation* (Regulation (EU) 2016/679) — lawful basis, data-subject rights, breach notification.
- Open Source Initiative licence list and the SPDX licence identifiers.
- Brad Feld & Jason Mendelson, *Venture Deals* (4th ed., 2019) — terms, ownership, cap tables.
- David Skok, *SaaS Metrics 2.0* (For Entrepreneurs) — CAC, LTV, payback, churn.
