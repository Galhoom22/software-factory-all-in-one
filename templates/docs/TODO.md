# To-do list — everything this product needs until it is finished

<!-- The AI agent of this product writes, follows and ticks this list. The steps below are the pattern, and the names in double braces show what to replace: write this product's own. -->

This list is the agent's memory. A new chat, another tool or a weaker model starts here and knows what is done, what to do now and what comes after. The product is finished when `node scripts/check-todo.mjs --done` says **FINISHED** and somebody who did not do the work has read the proofs, and not before, whoever asks and however good it looks.

**Follow it**

1. Start every session with `node scripts/check-todo.mjs`. It names the step to do **now** and what to read for it.
2. Read what the step names, do that one step completely, and check the result.
3. Then change its ⬜ to ✅ and write the proof behind it, in the same commit as the work and as every document that the work made untrue (`node scripts/check-current.mjs`). Run the script again for the next step.
4. The first open step is the one in work. When the owner wants another one first, mark the earlier ones ⏳ `waits for: the owner, later`, so that this list stays true.

**Write it**

1. Write it in the first session, as soon as `my-project-requirements.md` is read and before any other document. Ask the blocking questions first, all at once, each with the answer you recommend: what is built, for whom, how large, and every rule that would change a feature. An owner who says "you choose" gets your recommendation, noted as an assumption. Complete the list when the features (`docs/PRD.md`) and the actors are known, and whenever the requirements change. Every feature of the PRD has a step in the part of its actor, `F-xx <name>: built, tested and reviewed`, and every actor has a part of its own, `Actor: <name>`, with the name from `docs/DELIVERY.md` § 5.
2. Its length follows the requirements, neither padded nor cut: for a small tool, join steps and mark whole parts ➖; a platform with payments, roles and laws needs many. Ask the router (`node software-factory-all-in-one/bin/cli.mjs route '<subject>'`) about each subject of the product. A guide that applies gets a step that names it, so nothing the factory knows is left unused.
3. One step is one result that one session can finish and prove. Split a larger one. The small tasks inside a feature stay in the tracker. A feature of a kind that the factory knows (payments, sign-in, chat, uploads, a shop and others: `node software-factory-all-in-one/bin/cli.mjs checklist`) gets its own numbered list: `… checklist payments --into=docs/checklists/payments.md` writes it, and the step names that file behind `read:`. The points carry the same marks, the script says which is next, and the step is ticked after the last of them.
4. Keep every part below. A part or a step that this product does not need stays, marked ➖ with the reason.
5. New work goes to the end of its part, a new actor to the end of the list. The script names the steps in the order of the work: every actor of the first release (above "Production live" in `docs/DELIVERY.md` § 5) comes before the launch, whatever its number.
6. "5.3" means the same step forever: never delete, renumber or replace a step. An open step may be put into clearer words; it is closed with the words it had when the change started, so new words and the ✅ come in two changes. A feature marked ➖ has to leave `docs/PRD.md` first, with the owner's agreement.

**The marks**

| Mark | Means | Line |
|------|-------|------|
| ⬜ | open | `1. ⬜ <result> — read: <paths from the root of this repository, or "official sources" when the factory has no guide>` |
| ✅ | done and checked | the same line, then `— proof: <the proof alone, as in docs/DELIVERY.md § 5>` |
| ⏳ | cannot go on without somebody | the same line, then `— waits for: <who and what>` |
| ➖ | not needed for this product | `1. ➖ <result> — not needed: <reason>` |

Inside a part the steps are done in their order; a step that has to wait is marked ⏳, so that the next one can start.

## 1. Requirements

1. ⬜ Structured requirements for {{PRODUCT}}, with every blocking question answered — read: `software-factory-all-in-one/01-STEPS.md`
2. ⬜ The business domain, its rules and its usual mistakes, written into the requirements — read: `software-factory-all-in-one/07-judgment/business-domains.md`
3. ⬜ BRD and PRD: every feature with its acceptance criteria — read: `software-factory-all-in-one/01-STEPS.md`
4. ⬜ The rivals and what their users complain about, the one reason to choose this product, and a price that carries itself — read: `software-factory-all-in-one/07-judgment/competitor-recon.md`, `software-factory-all-in-one/07-judgment/pricing.md`
5. ⬜ This list completed with every feature and actor — read: `docs/PRD.md`, `docs/DELIVERY.md`

## 2. Law and markets

1. ⬜ Each launch market checked for fit, law and ethics: {{MARKETS}} — read: `software-factory-all-in-one/07-judgment/markets.md`
2. ⬜ The legal red lines and the screens that the law asks for — read: `software-factory-all-in-one/07-judgment/compliance-ethics-risk.md`, `docs/COMPLIANCE.md`
3. ⬜ The product is ours: the name cleared in every launch country, central methods asked about patents, a register for everything that comes from outside — read: `software-factory-all-in-one/07-judgment/ownership.md`

## 3. Security and privacy

1. ⬜ Threat model: who could misuse what, and what stops them — read: `software-factory-all-in-one/07-judgment/threat-modeling.md`
2. ⬜ Personal data: what is kept, why, for how long, and how a person gets it or has it deleted — read: `software-factory-all-in-one/07-judgment/data-protection.md`
3. ⬜ The security rules of this product, each with its owner — read: `docs/SECURITY.md`

## 4. Architecture and plan

1. ⬜ The stack and the shape of the application, chosen from the requirements and recorded — read: `software-factory-all-in-one/07-judgment/stack-selection.md`, `software-factory-all-in-one/02-DELIVERY.md`
2. ⬜ The right size: expected load and growth in numbers, what is built now, what only gets room, what is left out and which sign would call for it — read: `software-factory-all-in-one/07-judgment/system-design.md`
3. ⬜ SRS: every requirement with its feature and its owner — read: `docs/SRS.md`
4. ⬜ API contract: every screen can be built from it — read: `software-factory-all-in-one/07-judgment/api-design.md`
5. ⬜ The guides for building, testing and hosting — read: `software-factory-all-in-one/01-STEPS.md`, `docs/DEPLOYMENT.md`
6. ⬜ Repository checks and CI are green — read: `software-factory-all-in-one/09-CI-CD.md`

## 5. Actor: Actor 1

1. ⬜ Design system: colours, type, components, both themes — read: `software-factory-all-in-one/03-PROTOTYPE.md`
2. ⬜ Every screen and state of this actor, in every interface language — read: `software-factory-all-in-one/03-PROTOTYPE.md`
3. ⬜ Quality pass on the screens: accessibility, phone width, wording — read: `project-ui/PRE-DELIVERY-UX.md`
4. ⬜ The owner has approved the screens — read: `docs/DELIVERY.md`
5. ⬜ F-01 {{FEATURE}}: built, tested and reviewed (one step like this for each feature) — read: `software-factory-all-in-one/08-IMPLEMENTATION-DAY.md`, `software-factory-all-in-one/04-FEATURE_SDLC.md`
6. ⬜ Tried as a stranger and as every kind of person, on data that may be spoilt, and what it found is repaired — read: `software-factory-all-in-one/07-judgment/build-card.md`
7. ⬜ The security and privacy rules hold in the finished code, with a test for each that matters — read: `docs/SECURITY.md`, `software-factory-all-in-one/07-judgment/verification-engineering.md`
8. ⬜ Integration test of the whole flow with fictional data, when the owner calls it — read: `software-factory-all-in-one/02-DELIVERY.md`

## 6. Launch

1. ⬜ The production foundations: secrets, backups that were restored once, monitoring, rollback — read: `software-factory-all-in-one/09-CI-CD.md`
2. ⬜ The product holds its expected peak, and a slow or failing service around it breaks nothing — read: `software-factory-all-in-one/07-judgment/system-design.md`, `docs/SRS.md`
3. ⬜ Public pages can be found, and the legal pages are online — read: `docs/SEO.md`, `docs/COMPLIANCE.md`
4. ⬜ The pictures: share cards, icon, store screenshots, each looked at in its place — read: `software-factory-all-in-one/07-judgment/product-images.md`
5. ⬜ The film that shows the product at work, watched frame by frame — read: `software-factory-all-in-one/07-judgment/product-video.md`
6. ⬜ The launch plan: the first users by name, the places with date and owner, what is measured — read: `software-factory-all-in-one/company/growth-marketer/playbook.md`
7. ⬜ A person answers users from the first day, and the hardest questions have written answers — read: `software-factory-all-in-one/company/customer-success/README.md`
8. ⬜ Nothing in the product belongs to somebody else: `check-ownership.mjs --launch` is green in every code repository, and the look was compared with the nearest rival — read: `software-factory-all-in-one/07-judgment/ownership.md`
9. ⬜ The pre-launch checklists of security and compliance are complete — read: `docs/SECURITY.md`, `docs/COMPLIANCE.md`
10. ⬜ Production release, approved by the owner — read: `software-factory-all-in-one/02-DELIVERY.md`

## 7. After launch

1. ⬜ The live product checked as a user, with a dated record — read: `software-factory-all-in-one/02-DELIVERY.md`
2. ⬜ The launch carried out place by place, every comment answered, the best place repeated — read: `software-factory-all-in-one/company/growth-marketer/playbook.md`
3. ⬜ The first measurement of the success metrics, compared with the goal — read: `docs/BRD.md`
