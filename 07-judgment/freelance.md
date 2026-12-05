# Freelance client projects — from a listing to a delivery faster than asked

**Last checked:** 2026-12-02.

Open this guide when a person hands you a freelance listing (a project posted on a freelance marketplace), asks whether to bid on one, asks for a proposal, or starts delivering one. A client project is not a product: it has a client, a fixed brief, a price and a deadline, and it ends at acceptance. The kit's product method (`00`–`09`) still supplies the engineering bar; this guide supplies the client workflow and the libraries that make the next similar project start from ready material instead of from zero.

The libraries this guide routes to:

- [`freelance/platforms/`](../freelance/README.md#platforms) — one pack per marketplace: how a project runs there, money and fees, the rules that get an account suspended, and what wins a proposal there.
- [`freelance/projects/`](../freelance/README.md#project-kinds) — one pack per **kind** of project (an integration, a store, a dashboard…): what clients really need, the questions to ask, a ready plan and estimate, building blocks, best practices, common mistakes, an acceptance checklist and the listings seen so far.

## 1. Intake — read the listing like an engineer

Collect these facts first: project type (fixed price or hourly), budget, stated duration, required skills, the client signals the platform shows (account age, hiring rate, open and running projects) and the competition (number of proposals, time since posting). Use them for § 3 and § 4 only. Once § 2 has picked or created the project-kind pack, write one **coarse, non-identifying** row in its **Listings seen** table — date (month), platform, type, budget band, duration band, stack and outcome — never the client signals, the proposal count or any exact figure that could lead back to one listing. Coarse means the whole row, read with the pack's kind, fits many listings: for a rare kind, widen the date to a year, widen the bands, or leave a field out. For work agreed directly with a client, record only the fields that exist. Write no personal data: no client or freelancer names, profile links, listing links, contact details or verbatim proposals; summarise patterns instead (CONTRIBUTING § Hosting-platform policies). Work from the listing text the person pastes or a page they open; never scrape a platform or automate actions on it against its terms.

Then restate the ask in one sentence, and list what the listing **does not** say (access to the client's code, environments, credentials, the client's licences with third parties, data, acceptance criteria). Those gaps become the questions in § 4.

## 2. Classify and check the kit first

1. When the work came from a marketplace, pick the platform pack. If none exists, create it (in the kit's own repository only; § 6 covers vendored copies) from [`freelance/platforms/_pack-template/`](../freelance/platforms/_pack-template/README.md) from the platform's **official** pages only (CONTRIBUTING § Sources and evidence); a fact the official pages do not state is written as "not verified" with what to check, never guessed. In a vendored copy, fill a copy of that template the same way in the product's own docs and use it until the upstream pack is merged (§ 6). Work agreed directly with a client has no platform pack: skip this step, and § 4 item 6 and § 5 item 1 apply without the platform's rules.
2. Pick the project-kind pack by what the work **is** (for example "connect an existing system to a national health-insurance exchange"), not by the listing's title. Create it from [`freelance/projects/_pack-template/`](../freelance/projects/_pack-template/README.md) when none fits; never start a second pack on the same kind. In a vendored copy, do not create or edit packs: when none fits, fill a copy of the template in the product's own docs and take the estimate from there; § 6 says where the intake and estimate stay.
3. Walk the work the project needs and name the kit home that already covers each part: the pinned stack's [`technologies/`](../technologies/README.md) pack, [`integration-engineering.md`](integration-engineering.md) for any external partner, the [`business-domains/`](../business-domains/README.md) and [`markets/`](../markets/README.md) packs, [`data-protection.md`](data-protection.md), [`api-design.md`](api-design.md). A part no home covers is a **gap**: in the kit's own repository add it in its single best home by the ARCHITECTURE § 5 ladder (in a vendored copy, record it in the product's docs and propose it upstream, § 6) — general craft goes to the general home, and only what is specific to this kind of project goes into the project-kind pack.
4. Stop when every part has a home. An addition that does not make the kit more professional is not made; say so.

## 3. Bid or not

Decide and say why, before writing a proposal:

| Check | No-bid signal |
|-------|---------------|
| Fit | The person cannot deliver the core skill at the client's bar within the stated duration, even with the kit's material. |
| Law and ethics | The work breaks the law, the platform's terms or [`compliance-ethics-risk.md`](compliance-ethics-risk.md) (for example scraping behind a login, faking reviews, handling regulated data with no lawful basis). |
| Regulated merchant category | The listing needs gambling, adult, or another provider-restricted MCC and the client cannot show a licence (where required) **and** written provider approval for that category — or asks to misrepresent the business type ([`payment-gateways.md`](payment-gateways.md) decision rule 8). |
| Dependencies the client controls | The work needs a licence, certificate, account or access only the client can obtain, and the client says it cannot obtain it. When the listing is silent, ask in the proposal (§ 4 item 3) and make it a written condition instead. |
| Budget and time | The project-kind pack's estimate exceeds the budget or the duration with no smaller scope the client would accept. |
| Client signals | A new account with no hiring history and an unclear brief, or a request to move off the platform. |

## 4. The proposal

Aim for a proposal whose first lines show the client that the sender understood **this** project and its real risk (advice; the packs record outcomes as listings accumulate). Write it in the client's language and register ([`languages/`](../languages/README.md)), under the platform pack's rules:

1. **First line:** the client's goal in their words, and the one risk that decides success (the project-kind pack's "what the client actually needs").
2. **Approach:** three to six concrete steps from the pack's plan, each with what the client receives.
3. **Questions:** the two to four answers that change price or time (§ 1 gaps).
4. **Proof:** relevant delivered work, through the platform's portfolio feature on a marketplace, or for a direct client as samples or case summaries the earlier clients agreed may be shown; honest about what has and has not been done before. Never claim experience, certificates or results that are not true.
5. **Price and duration:** from the pack's estimate with a stated margin; on a marketplace, priced from the net after the platform's fees and inside its fee rules; for a direct client, with any payment-provider and tax costs counted in. Deliver earlier than the client's duration when the pack's ready material allows it, and say so only when it is true.
6. **Contact and payment channels:** on a marketplace, no off-platform contact, links or payment unless the platform's rules allow it; for a direct client, payment follows only the written payment terms of § 5 item 1.

## 5. Delivery — faster than asked, at full quality

1. Agree in writing — on the platform when the work came from one; otherwise in a written agreement with the client that also states payment terms, who owns the delivered work, and how a dispute is settled: scope, acceptance criteria (copy the items of the pack's acceptance checklist that the agreed scope covers, and no others), milestones and what the client provides by when.
2. Start from the pack's ready building blocks and plan; apply the kit's engineering bar ([`code-quality.md`](code-quality.md), [`verification-engineering.md`](verification-engineering.md)) exactly as for a product.
3. Never use the client's real personal or health data outside the client's own systems; test with synthetic data in test environments.
4. Hand over with evidence: what was delivered, how it was tested, how to run and operate it, and what remains the client's responsibility.

## 6. Harvest — every listing makes the kit better

Pack updates happen in the kit's own repository (or the maintainer's designated source copy). In a vendored copy inside a product repository the kit is read-only: record the listing notes — the intake row, the chosen project kind, the bid estimate and any pack copy from § 2 — in the product's own docs, where they stay until the upstream pack is merged, and propose the reusable part upstream as a pull request ([`CONTRIBUTING.md`](../CONTRIBUTING.md) § From a product repository).

After each listing (bid, won, lost or skipped), update the project-kind pack in the same session: its Listings seen row and outcome, any new question, mistake, building block or estimate correction; and the platform pack when a rule or pattern was learnt. When the kit changed, release it by [`CONTRIBUTING.md`](../CONTRIBUTING.md) § Releasing. Lost bids teach most: record the reason when the platform or client gives one.

## Common mistakes

- **Bidding from the title.** The title says "API"; the real work is the third party's onboarding and code mapping. Read the third party's official documentation before quoting.
- **Promising what the client controls.** Go-live depends on the client's licences, certificates or approvals; make each one a written condition with a date.
- **A generic proposal.** An opening that could fit any listing tells the client nothing about this project → open with the project's real risk (§ 4 item 1); this is advice, not a measured outcome.
- **Personal data in the kit.** Client names, freelancer names and verbatim proposals never enter the kit; patterns do.
