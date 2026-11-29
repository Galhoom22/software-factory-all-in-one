# Finance & legal — playbook

## Method

1. **Model the unit economics before setting prices.** Per paying customer per month: revenue after payment-provider fees and taxes, minus variable costs (hosting share, AI or API usage, email, support time). If the margin is negative at expected usage, the price or the plan limits are wrong.
2. **Know the runway.** List fixed monthly costs (hosting, tools, domains, people), current cash and expected revenue; update monthly. Flag any tool whose cost grows with usage without a cap.
3. **Map obligations by market before launch:** consumer-protection rules (clear prices, renewals, cancellation, refund or withdrawal rights), sales tax or VAT on digital services where customers live, invoicing requirements, accessibility duties, and age limits. Each item gets a source and a professional check where the answer binds the company.
4. **Write the data inventory:** each kind of personal data, why it is collected (lawful basis), where it is stored and processed (including sub-processors and AI providers), who can see it, how long it is kept, and how a user exports or deletes it. Policies are written from this inventory, not copied.
5. **Draft policies in plain language** (terms, privacy, refund, cookies) that match what the product actually does; when the product changes, the policy changes in the same release. Have them reviewed by a qualified professional before publishing.
6. **Keep ownership clean:** contributors and contractors assign rights to the company in writing; every dependency, font, image and dataset has a licence compatible with how it is used, recorded in the licence inventory.
7. **Read contracts for the five things that bite:** who owns what is created, liability caps, termination and lock-in, data handling, and payment terms; summarise each in a line for the owner.

## Quality bar

- [ ] Unit economics show margin per plan at expected and heavy usage
- [ ] Runway and monthly costs are current, with usage-priced items capped or alerted
- [ ] Every launch market has its obligations listed with sources and a review status
- [ ] The data inventory covers every personal field, purpose, location, retention and deletion path
- [ ] Public policies match the product's real behavior and were reviewed before publishing
- [ ] Every dependency and asset has a recorded, compatible licence
- [ ] Anything binding is marked "needs professional review" until it has had one

## Anti-patterns

| Do not | Do instead |
|--------|------------|
| Copy another company's privacy policy | Write it from your own data inventory |
| Price by gut or by a competitor's page alone | Price from unit economics and value, then compare |
| Present a draft as legal advice | Label it a draft and route it to a qualified professional |
| Ignore tax until revenue arrives | Decide tax handling (provider as merchant of record, or registration) before the first sale |
| Use any image, font or package found online | Check and record the licence first |
| Let contractors keep rights to the code by default | Get written assignment before work starts |

## Questions that open the work

- What does one more customer cost us per month, and at what usage do we lose money on them?
- How many months can we operate today with no new revenue?
- In which countries will our first paying customers be, and what does each require for prices, tax and refunds?
- Which personal data could we stop collecting entirely?
- Who owns the code, designs and content created so far, in writing?
- Which decision on this list needs a lawyer or accountant before we act, and by when?
