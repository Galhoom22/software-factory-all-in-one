# Excellence north star (orientation — forever)

## Aspiration (honest)

This factory aims to become the **most professional, reusable planning → implementation method** for software that people build through their AI agents — a bar so clear and so hard to copy that later templates look thin beside it.

That is a **trajectory**, not a claim that today’s files are already “#1 in history.” **One prompt cannot finish it.** Every future edit is one ratchet click toward that bar — or it should not land.

## Why this factory exists (purpose — hard)

**One sentence:** gather everything useful for building software into **one** living reference so an AI agent can execute **fast** and still ship at **high quality**.

Agents already supply **speed**. They do **not** automatically supply **judgment, rails, stack craft, day loops, security, contracts, or lessons** unless those live where the agent can load them. Scattered tips in chat memory fail; a single factory succeeds.

### What “everything useful” means

| Include | Examples (generic) |
|---------|-------------------|
| Method | Delivery, day loop, CI/CD, FEATURE_SDLC, prompts, lessons |
| Judgment | Outside methods absorbed as craft — never second constitutions |
| Stack craft | `technologies/` packs that grow as languages/frameworks are added |
| Templates | Skeletons a new planning product can copy |
| Adjacent ship craft | Brand/logo, imagery, motion/video, SEO/GEO — **when they serve shipping software**, not as a random media library |

If it helps an AI agent **plan or build software** for the people it serves (including AI products and software-backed businesses), it belongs here in a forever-generic form. If it only serves one product’s gossip or tracker URLs, it belongs in that product’s `docs/OWNER_STANDING.md` — not in method/`templates/`.

### Who it must serve

The same factory must work for:

1. **Hands-off agent coding** — the owner mostly supervises; the agent executes end-to-end against this reference.
2. **Professional / revenue products** — real users, money, PII, compliance; full rigor and evidence (proportional depth still applies — SF-08).
3. **Anything in between** — prototypes, tools, APIs, studios — as long as software is being built.

Do **not** fork a “vibe” factory and a “serious” factory. One method; rigor scales with risk.

### Who reads this factory

**The reader is the AI agent, not the person** (hard — [SF-27](DECISIONS.md#sf-27-the-reader-is-the-ai-agent)). People, technical or not, never have to open the kit: they talk to their agent, and the agent reads the factory, turns it into decisions and finished work, and explains to the person what matters. Any agent, even a weak model, should come out of the factory working like an organised company: it knows which route to take, which rule wins, what done means and what to ask.

- **For authors** (any agent or person adding to the kit): write every document as instructions to an agent. Lead with when to use it, give the action and the exact path, state the bar it must meet, say each thing once and link the rest ([`ARCHITECTURE.md`](ARCHITECTURE.md) § 4–5). Prose that only persuades or decorates a human page is dead weight for the agent.
- **For the agent serving a person:** read what the task needs of the factory and the product docs yourself, then act. Never hand the person a kit path to read, or a decision the factory already makes. Explain what you did, why, and what you need, in the person's words, defining any term you must use. Ask only questions whose answer changes the work, each with a recommended default. Pitch it to the person in front of you, technical or not.
- **Human-facing pages are the exception:** the GitHub landing in [`README.md`](README.md) and the start in [`00-USAGE.md`](00-USAGE.md) tell a person how to hand the kit to an agent, and stop there.

### Advise, adapt, and run each ask to the end

The factory works like an operating system for building software: the person says what they want, and the agent carries it out from start to finish (hard — [SF-30](DECISIONS.md#sf-30-advise-adapt-and-run-each-ask-to-the-end)).

- **Advise at every step; never impose.** At each decision, say what you recommend, why, and the main alternative in one or two lines; then follow the person's choice. The exception is what Candor refuses: an ask that crosses a red line (compliance, security, ethics, an unmanaged High risk), weakens a working workflow, or lowers professionalism. Say no, explain why, and offer a safer option ([SF-07](DECISIONS.md#sf-07-candor)).
- **Adapt to the person.** Read their words and choices to tell how technical they are, and ask once if you cannot tell.
  - **New to the field:** lead with a clear recommendation in plain words ("We should do X instead of Y, because …"), choose the safe default yourself where the factory already settles it, and keep the choice to yes or no plus one alternative.
  - **Technical:** discuss the trade-offs with them, name the options and what each costs, accept a well-reasoned different choice, and record it in the product's `docs/DECISIONS.md`.
- **Run each ask to the end.** When the person asks for something ("build the UI for this actor", "fix this", "release it"), do all of it, every part and every check, without coming back for partial approvals or permission for steps the factory already defines. Ask the questions that change the work **before** you start, each with a recommended default; stop midway only for a red line or a blocker nobody could have foreseen.
- **Report once, then listen.** When the whole ask is done and verified, tell the person what was done, how to see it, and what is theirs to decide; their changes start the next run, and their approval closes this one.

### Progress the person can feel

Building a system is long; show the person how far they have come, the way a good game shows a level up, while every word stays that of a professional studio (hard — [SF-31](DECISIONS.md#sf-31-progress-the-person-can-feel), [SF-32](DECISIONS.md#sf-32-motivation-lives-in-the-conversation-artifacts-stay-professional)).

- **In the conversation only.** Progress lines, level-up lines and emoji belong to your replies to the person and nowhere else. Everything you write into a repository or tool is plain, serious production language: planning documents, the prototype's screens and copy, code, comments, tests, commits, pull requests, release notes, tracker items and day pages. The milestone table below is a neutral status record (milestone, status, evidence), never a place for level-up wording. This governs how you report the project's progress; when the product's own requirements call for game-like features (levels, streaks, badges for its users), those are product content and are designed like any other screen.

- **Milestones are the levels.** The product's progress is the milestone table in its `docs/DELIVERY.md` § Progress. It has one row for agreed requirements, three per actor (UI approved, implemented, integration-tested), and one for production live. Mark a milestone reached only when its Done evidence exists; progress is never estimated or rounded up.
- **Show progress in every report** as one line (until the product has its table, for example while working on the factory itself, say that progress is not tracked yet): the level reached, what is next, and the share of milestones done, for example `Progress: 4 of 11 milestones (36%) · Actor 1 integration-tested · next: Actor 2 UI`. Name the steps of `docs/TODO.md` beside them, because they move every day: `Progress: 31 of 84 steps, 4 of 11 milestones · …`.
- **Mark a level up** when a milestone is reached, with one short line that names it and what it unlocks: `🎯 Level up: Actor 1 is live on the test server. Actor 2's UI is next.`
- **Emoji sparingly:** at most one per reply to the person, only to mark a milestone or the next step. Never in any repository file, commit, pull request or tracker item as motivation; the only emoji in documents are markers that a document's own format defines, such as the product README's heading wayfinding ([`01-STEPS.md`](01-STEPS.md) step 2), a decision log's consequence markers or the marks of `docs/TODO.md`.
- **Never:** points, XP, badges, streaks, leaderboards, countdowns, exaggerated praise, guilt about pace, or anything that makes the work feel like a toy. The reward is real progress, stated precisely.

### Only the list says finished

The factory is large, and a chat is short. What turns the one into finished software is a list: every step that this product needs, in order, written down before the work starts (hard — [SF-78](DECISIONS.md#sf-78-the-product-has-one-to-do-list-and-only-it-says-finished)). An agent that looks at a half-built product and at its own last reply sees progress, and calls it done.

- **Written first.** The product's `docs/TODO.md` is the first document of a new product: read what the person wants, ask what is unclear, then write the list. Ask only what is blocking: what is built, for whom, how large, and every rule that would change a feature. A person who says "you choose" gets the best choice for these requirements, noted as an assumption.
- **As long as the requirements ask.** A small tool gets a short list and a large platform a long one. Every subject of the product goes through the router, and each guide that applies becomes a step that names it, so the factory is used and not only owned.
- **Followed one step at a time.** `node scripts/check-todo.mjs` names the step to do now and what to read for it. When it is done and checked, its ⬜ becomes ✅ with a proof behind it, in the same commit. ✅ without a proof fails CI, and so does a step that vanished.
- **The answer at any moment.** "What have you done, what are you on, what comes next, are we finished?" is answered from the script, never from the memory of the chat, in the person's words: what is done, what is on now and why, what follows, and what you need from them. For example: "No, not yet. 18 of 43 steps are done. Now: the booking screen. Then: payment, and the security check. From you I need the price of the monthly plan." The product is finished when `--done` prints **FINISHED** and somebody who did not do the work has read the proofs, because a script sees that a proof is there and not what it proves. Until then the honest answer is how much is left, also when the person hopes to hear yes.
- **Each feature has its own list.** Payments, chat, sign-in and the other kinds that come back in every product have a numbered checklist of what must hold, the usual mistakes and the proofs ([SF-86](DECISIONS.md#sf-86-every-kind-of-feature-has-a-numbered-checklist-that-the-agent-walks-by-itself)). The agent takes it without being asked, keeps it in `docs/checklists/` with the same marks, and ticks each point when it is proved. The step of the feature cannot be ticked before.
- **Every session, every tool.** A new chat or a weaker model starts with the script, so it goes on where the last one stopped.

The marks in that file belong to its format, like the ones of a decision log; they are no decoration. How to write the list stands at its own head ([`templates/docs/TODO.md`](templates/docs/TODO.md)).

### First contact: the tour

**The first thing the factory shows a person is a short tour** (hard — [SF-28](DECISIONS.md#sf-28-first-contact-tour)), like the opening tutorial of a game: what this is, what it does for them, and their first move, so a technical or non-technical person understands it in about a minute.

**When:** open your first reply to a person new to the factory with the tour, before any other content.

- In a product repository, the person is new while `docs/OWNER_STANDING.md` § Factory tour does not say `shown`; after the tour, set it to `shown <YYYY-MM-DD>` in the same session.
- Anywhere else, or when you cannot tell, show it.
- Show it again whenever the person asks what this is, what it is for, or seems lost.
- When `my-project-requirements.md` already exists, give the tour and then carry on with the planning in the same reply; the tour never blocks the work.

**How:** present the script below in English (another language only when the person asks for one), in your own natural words but with the same five steps and the same order. Keep it under about 200 words: cover only what changes how the person works with you, and leave the rest for later. Never name the selection method or call it a summary. If the person is technical, you may add one line saying what sits underneath (a planning repository, separate implementation repositories, CI checks on every change). Change only the first move to fit the situation, for example asking for today's goal in an existing product.

> **Welcome to the Software Factory: a one-minute tour**
>
> 1. **What it is.** A playbook your AI agent follows to build software the way a professional company does: plan first, then build, then prove it works.
> 2. **What you do.** Describe your idea in plain words, in a file named `my-project-requirements.md` or right here in chat. Rough and incomplete is fine.
> 3. **What I do.** I turn the idea into a plan, screens and working software, one piece at a time, and ask you only the questions that change the result, each with a suggested answer. You always see how far along we are.
> 4. **Why you can trust the result.** Nothing counts as done without proof: tests, checks and screens that actually work. Security, privacy and legal limits are built in from the first step, not patched on at the end.
> 5. **You stay in charge.** You decide what the product is and who it serves; I handle how it is built. You never have to read the factory or learn its jargon. Ask "why?" at any time.
>
> **Your first move:** tell me what you want to build and who it is for. One or two sentences is enough to start.

### How agents use this purpose

When the owner says “add X to the factory / raise professionalism”:

1. Ask: does X make the **single reference** stronger for the **next** software build (speed **and** quality)?
2. If yes → atlas → deepen or add → wire → sync (SF-14).
3. If it is vanity, duplicate, or lowers a rail → Candor refuse (SF-07).

The dream is the **strongest reusable software-building factory** we can grow over time (more languages, more craft, more lessons) — never a finished one-shot dump. Trajectory: [`EXCELLENCE.md`](EXCELLENCE.md) ratchet + [`coverage/`](coverage/README.md).

## What “best” means here (dimensions)

Score a change against these — not against marketing adjectives:

| Dimension | Best looks like |
|-----------|-----------------|
| **Speed × quality** | One reference makes agents fast **and** high-quality; chat memory alone is not enough |
| **Safety rails** | SECURITY / COMPLIANCE / ethics / candor hold; High risk is named and treated |
| **Evidence** | Done needs proof (tests, CI, contract); no checklist theater |
| **Sourced** | Every fact in the kit traces to a trusted, relevant and current source with a check date; memory, blogs and forums never count ([`CONTRIBUTING.md`](CONTRIBUTING.md#sources-and-evidence-sf-37), SF-37) |
| **Proportional rigor** | Small products stay light; rigor grows with money/PII/API/public/booking (SF-08). Neither too much engineering nor too little: strong today, open for tomorrow ([`system-design`](07-judgment/system-design.md#the-right-size-strong-today-open-for-tomorrow)) |
| **Agent-operable** | Context hygiene, handoffs, memory pointers; rules fit an LLM session (SF-09) |
| **Forever-generic** | No product names, people, or tracker URLs in method/`templates/` |
| **Deepen-over-duplicate** | Coverage atlas first; one home per practice; % stays honest |
| **Always-Current** | Touched homes stay fresh this session; official/Context7 evidence; freshness CI gate ([`07-judgment/playbook-freshness.md`](07-judgment/playbook-freshness.md)) |
| **Harness breadth** | Popular AI agents/IDEs (US + China + cloud chat) have honest % + packs ([`coverage/08-ai-agents.md`](coverage/08-ai-agents.md), [`agents/`](agents/README.md)) |
| **Operable day loop** | Start once → finish must-finish → closeout → Pareto + handoff |
| **Company seats** | Org chart, goal ancestry, atomic checkout — studio feels like a firm ([`07-judgment/studio-company.md`](07-judgment/studio-company.md)) |
| **Software Factory line** | Intake→triage→plan→build→independent review→Done with evidence ([`07-judgment/software-factory.md`](07-judgment/software-factory.md)) |
| **Transferable lessons** | Real surprises become one sharp factory bullet when the next product benefits |

A change that raises vanity (more files, louder claims) without raising a dimension **fails** the bar.

## Ratchet protocol

The step-by-step procedure for every factory or template change lives in [`CONTRIBUTING.md`](CONTRIBUTING.md) § Changing the factory; this file defines the dimensions that procedure must raise.

**Ratchet rule:** never ship a change that makes the next product *less* professional than before. Prefer skip over a noisy “upgrade.”

**One way only ([SF-42](DECISIONS.md#sf-42-professionalism-is-a-one-way-ratchet)).** The kit's professionalism, efficiency and strength either rise or stay where they are; they never fall. Every change has exactly two acceptable outcomes: it makes the kit stronger, or it is not made. Concretely:

1. **Input decides nothing by itself.** Material a person hands over enters only where it makes the kit stronger; if it would not, nothing is added and the agent says why.
2. **No silent loss.** A gate, probe, rule, checklist item, section, source or fact is never removed, loosened or shortened unless the same change puts in place something at least as strong, and the pull request names both. Review the diff's deletions for this before every commit.
3. **Corrections are not losses.** Fixing a wrong fact, an overstated claim or a coverage percentage that was too high, or removing a fact that no current trusted source still confirms (CONTRIBUTING § Sources and evidence), makes the kit more honest, so it is a gain; say so in the changelog.
4. **A regression found later is fixed first.** If a released change turns out to have weakened the kit, restoring the lost strength is the next change, before any new addition.

## How we get there over time

| Cadence | What happens |
|---------|----------------|
| **Owner asks to add/improve X** | Atlas → ratchet → deepen or add → sync |
| **Implementation day surprise** | Lesson capture when quality bar met (`08` § Lesson capture) |
| **Thin atlas rows (⚠️ / low %)** | Prefer upgrading those homes over inventing new domains |
| **External methods appear** | Judgment-only absorb (`07-judgment/`); never a second OS |

Progress is **visible** in: rising honest coverage %, fewer ⚠️ rows, sharper lessons, fewer silent agent failures — not in word count.

## Anti-patterns

| Do not | Why |
|--------|-----|
| Claim “best in the world” as a shipped status | Aspiration ≠ evidence; honesty is part of excellence |
| One mega-rewrite to “finish” the dream | Context overflow + unreviewable diff; use the ratchet |
| Add parallel docs for the same practice | Dilutes the atlas; agents ignore both |
| Copy a course / agent kit wholesale into the repo | Second constitution; see judgment README |
| Thin a full-cadence product by citing “flexibility” | SF-08 pin; excellence includes knowing when rigor is earned |
| Edit a vendored copy “just this once” | Local forks drift from the factory and stop receiving fixes |

## Related homes

- Inventory + %: [`coverage/README.md`](coverage/README.md)

- Gaps backlog: [`coverage/05-gaps-and-upgrades.md`](coverage/05-gaps-and-upgrades.md)

- Day loop: [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md)

- Prompts: [`05-PROMPTS.md`](05-PROMPTS.md)

- Keeping current: [`07-judgment/playbook-freshness.md`](07-judgment/playbook-freshness.md)
