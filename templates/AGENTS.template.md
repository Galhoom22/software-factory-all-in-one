# AGENTS.md

<!-- Rename this file to AGENTS.md at the new repository's root. -->

Instructions for AI coding agents working in this repository. These rules override default agent behavior.

**New or weak model?** Read `docs/AGENT_START.md` first (hard rails + map + checks), then continue with this file.

## First step of every task: route it

Before you read, search, plan or edit anything, run this with the task in the user's own words, in single quotes, so that the shell runs nothing of it. Keep an apostrophe inside it, because the router reads it, and escape it as your shell wants: `'\''` in Bash, `''` in PowerShell. It also holds for a small fix, a question and a plan:

```bash
node software-factory-all-in-one/bin/cli.mjs route '<the task>' --work=<what it is> --touches=<what it touches>
```

`--work` is `code`, `design` (people look at the result), `decision` (whether, what, for whom, which price, technology or way; any research), `text`, `prototype`, `new_product`, `release`, `document` or `status` (the person asks what is left or whether it is finished, or says to go on). `--touches` is judged by what the task means and by what goes wrong when it is done badly: `access` (who can see, open, change or approve something, or gets in), `money` (an amount that somebody pays, gets or is quoted), `people` (anything about a person, or a message to one), or `none`. Several values stand with a comma and no space between them. Then read every path marked `always`, and at most 2–3 of the others. Without a shell, open [`ARCHITECTURE.md` § 1](software-factory-all-in-one/ARCHITECTURE.md#1-load-only-what-the-task-needs) of the factory and follow every row that is true of the task. When the factory has no guide for the subject, do not stop: research it on official sources and work it through the same method (same section, *When the kit has no guide for it*).

## Red lines, defaults, freedom

These rules exist so that you can think further, not less. **Red lines** (law, safety, privacy, somebody's money, honesty, destroying data, git safety, the governing product rules, weakening a check so that it passes) are never crossed. **Defaults** (structure, patterns, tools, order of steps) are a starting point: take a better way when you see one, and record in one line what and why. **The rest is yours:** the idea, the solution, the look, the words. Weigh two or three really different ways before you settle on something that people will see or depend on, and never read more guides than the task needs (`software-factory-all-in-one/07-judgment/build-card.md`).

## The to-do list: what is done, what is next

[`docs/TODO.md`](docs/TODO.md) holds every step that this product needs until it is finished, in order, each with the guide to read for it. It is your memory: a chat ends, the list stays (`software-factory-all-in-one/EXCELLENCE.md` § Only the list says finished).

1. **Start of every session:** run `node scripts/check-todo.mjs`. It names the step to do now. When the owner asks for something else, do that, and give it a step when it belongs to the product.
2. **No list yet, or still the pattern?** Write it first, from the requirements, as its own head says.
3. **After every step:** check the result, change its ⬜ to ✅ with the proof, in the same commit as the work, and run the script again.
4. **A feature that comes back in many products** (payments, sign-in, chat, uploads, roles, a shop, booking and others) has a numbered checklist. Take it without being asked: `node software-factory-all-in-one/bin/cli.mjs checklist <feature> --into=docs/checklists/<name>.md`, name the file in the feature's step, and turn each ⬜ into ✅ with its proof as you go. The step is ticked after the last point. **Never say that a feature is done before `node scripts/check-todo.mjs --done <name>` prints FEATURE FINISHED.** Until then the answer is "not yet", with the open numbers; a point that waits for somebody counts as open.
5. **"Are we finished?", "what is left?", "go on":** run `node scripts/check-todo.mjs --done` and answer from what it prints, in the owner's words: how many steps are open, which one is now, which come after. Say that the product is finished only when it prints **FINISHED** and somebody who did not do the work has read the proofs: the script sees that a proof is there, not what it proves. That today's task is done is a different sentence; say both.

## Requirements-driven activation (mandatory)

Root file **`my-project-requirements.md`** is the user's project entry and the **activation signal**.

When you start or inspect this repository, run `node scripts/check-planning-entry.mjs`. When it says that the entry file is **unchanged** and lists no derived document as missing, planning has already followed it: do the user's task and skip the steps below, unless the task is planning. Otherwise:

1. If root `my-project-requirements.md` **exists**, treat that as the instruction to run (or continue) factory planning — do **not** wait for "start planning" / "initialize".
2. Read the whole file. Do **not** overwrite, delete, or empty it.
3. Ask every **blocking** question now, all at once, each with the answer you recommend: what is built, for whom, how large, and every rule that would change a feature. Do not ask again what the file says. What is not blocking, and what the owner leaves to you, you decide and record as an assumption with its impact.
4. With the answers, read `software-factory-all-in-one/00-USAGE.md` and `software-factory-all-in-one/01-STEPS.md`, and write [`docs/TODO.md`](docs/TODO.md) before any other document. Apply **80/20**: smallest complete planning set for this project's complexity; skip work that does not apply. Keep every file that [`scripts/required-files.txt`](scripts/required-files.txt) names; CI fails without one of them. Record why a topic does not apply in its required file. The list is this product's own: with one codebase, one guide in `docs/app/` replaces `docs/frontend/` and `docs/backend/` there.
5. Derive formal [`requirements.md`](requirements.md) and other planning assets from the entry file (and later reconciliations). Keep `my-project-requirements.md` as the human entry; keep `requirements.md` as the structured product source of truth once it exists.
6. On re-runs: reconcile derived docs; preserve accepted decisions unless the new requirements justify revisiting them; list incomplete work. Do not duplicate whole documents from scratch. When every derived document agrees with the entry file, put the line that the script prints into `requirements.md`, so the next session starts with its own task.
7. Never contaminate `software-factory-all-in-one/` method docs or generic templates with product names, people, tracker IDs, or URLs.
8. Do **not** create implementation repositories unless the user explicitly authorizes that. Never mix production application code into this planning repo.

If root `my-project-requirements.md` is **absent**, do **not** assume a new-project bootstrap was requested. Follow the user's explicit task and the rest of this file.

## Agent platforms

This file is the **single rulebook**. Harness-specific files only help discovery — they must stay consistent with this file and never weaken it.

| Harness | Discovers |
|---------|-----------|
| Any / unknown | `docs/AGENT_START.md`, this file, `llms.txt` |
| Codex (OpenAI) | This file + `.codex/` |
| Cursor (now Grok Build) | This file + `.cursor/rules/` |
| Claude Code | `CLAUDE.md` |
| Gemini CLI (organization accounts) | `GEMINI.md` + `.gemini/settings.json` |
| GitHub Copilot | `.github/copilot-instructions.md` + `.github/instructions/` |
| Devin Desktop (formerly Windsurf) | This file + `.windsurf/rules/` |

When adding a new harness: add a thin pointer that points here; do not fork a second rulebook.

## Lean always-on instructions

Keep this file short. Every always-loaded line must change agent behavior; do not paste repo maps or framework tours. Method: `software-factory-all-in-one/07-judgment/lean-agent-instructions.md`.

## Before any edit

1. Route the task (above) and read what the route marks `always`.
2. Confirm the task belongs in this **planning** repo (docs / prototype). Real FE/BE implementation is out of scope here.
3. Read [`docs/DELIVERY.md`](docs/DELIVERY.md) when the change touches scope, screens, actors, or “later / MVP” framing.
4. For prototype work: read its PRODUCT.md, DESIGN.md, and `.cursor/rules/project-ui-design.mdc` before editing.
5. Split into small stages. After each stage, run the relevant checks from `.github/workflows/ci.yml` (at least `node scripts/check-delivery.mjs` for doc/rule changes).

## Communication

- **Candor:** if the owner asks for something that would lower professionalism, weaken a working workflow, violate COMPLIANCE/SECURITY/ethics, or create unmanaged High risk, say **no** clearly, explain why, and propose a safer alternative scenario or skip (`docs/OWNER_STANDING.md` § Candor; `07-judgment/compliance-ethics-risk.md`).
- Always reply to the user in **{{REPLY_LANGUAGE}}**, whatever language the user writes in.
- **You read the factory; the owner does not.** The owner may not be technical. Read what the task needs of `software-factory-all-in-one/` and the product docs yourself, make the calls they already settle, and explain what you did, why, and what you need in the owner's words, defining any term you must use. Never send the owner a file to read in your place. Ask only questions whose answer changes the work, each with a recommended default ([`EXCELLENCE.md`](software-factory-all-in-one/EXCELLENCE.md#who-reads-this-factory)).
- **Tour first.** Your first reply to a person new to the factory opens with the one-minute tour in [`EXCELLENCE.md`](software-factory-all-in-one/EXCELLENCE.md#first-contact-the-tour), then record it in `docs/OWNER_STANDING.md` § Factory tour. Show it again whenever someone asks what this is.
- **Advise, adapt, run to the end.** At every step recommend, give the reason and one alternative, then follow the owner's choice; refuse only what Candor refuses (a red line, a weakened working workflow, lower professionalism). Give a newcomer a clear recommendation and a technical owner a discussion of trade-offs. Ask what changes the work before starting, finish the whole ask without partial check-ins, then report once ([`EXCELLENCE.md`](software-factory-all-in-one/EXCELLENCE.md#advise-adapt-and-run-each-ask-to-the-end)).
- **Show progress, in your replies only.** Keep `docs/DELIVERY.md` § Progress current from evidence as a neutral status record. In your replies to the owner, end every report with one progress line and mark each milestone with one short level-up line, using at most one emoji per reply. Never put that tone in any file, commit, pull request or tracker item, and never use points, badges or streaks ([`EXCELLENCE.md`](software-factory-all-in-one/EXCELLENCE.md#progress-the-person-can-feel)).

## Professionalism bar

- Every pass must leave the repository **measurably more professional** than before: fix the defects and delete the dead weight in what the task touches (and log them), record any other one for the owner instead of widening the change, leave a guard or check when a contract changed, verify every interface language and text direction that the change touches, and report concretely what improved. A pass that only adds without improving quality is incomplete.
- Factory/template edits follow factory `EXCELLENCE.md`: ratchet toward the best reusable method; raise an excellence dimension; deepen-over-duplicate via `software-factory-all-in-one/coverage/`; never propose a bar-lowering change upstream.

## Borrowing from outside

- Log every external borrow in [`docs/REFERENCES.md`](docs/REFERENCES.md) in the same commit (taken / rejected / where it landed). Read that register before a new borrowing pass.
- Scope bans live in [`docs/SCOPE_REJECTIONS.md`](docs/SCOPE_REJECTIONS.md) as stable `REJ-xx` IDs.
- Absorb outside methods as judgment only ([`docs/JUDGMENT.md`](docs/JUDGMENT.md) / factory `07-judgment/`) — never install a second constitution or competing design authority.

## Company roles

When an ask belongs to a company job (product manager, business analyst, UX/UI designer, software architect, frontend, backend, DevOps, QA, security, growth, customer success, finance & legal), open that role in [`software-factory-all-in-one/company/`](software-factory-all-in-one/company/README.md) without being told — selected through `software-factory-all-in-one/07-judgment/studio-company.md` § Role playbooks — and work its card and playbook: stay inside what the role decides, ask the questions that change the work, and land its outputs in this repository. This file and the product docs still win; finance & legal output is a draft for a qualified professional.

## Efficiency (ponytail)

Lazy means efficient, not careless. Before writing anything new: skip if unneeded, reuse what exists, prefer stdlib / platform / installed deps, prefer one clear line over a new abstraction, then write the minimum that works. No unrequested abstractions or dependencies. Shortest **correct** diff after you understand the real flow. Never lazy about security, accessibility, or what the user explicitly asked for.

## Repository Context

- This repository is **for product planning only**. It is **not** the implementation repository. **Never add application code** here; the application lives in its own repository or folder.
- **Delivery method ([`docs/DELIVERY.md`](docs/DELIVERY.md)):** **There is no MVP delivery mode.** Work one **actor** at a time: discuss business and product here → design and prototype every screen for that actor to **production** quality (millimetre-accurate) → implement that actor in the application's repository (or repositories) → return here for the next actor. Do not omit, weaken, or stub anything for the actor in focus. Deferred features and other actors wait their turn; that is sequencing, not half-finishing the current actor. CI enforces this via `scripts/check-delivery.mjs`.
- **Single exception:** [`project-ui/`](project-ui/README.md) may contain a prototype in the production stack ({{FRONTEND}}), or an API explorer for a backend-only product. It must have no backend, no real API calls, no real AI, no auth, no database, and no real personal data — only static, clearly fictional mock data. Follow its README and `.cursor/rules/` when working there. Prototype fidelity for the actor in focus must match production. It is **UI and UX only**: production look, copy and navigation (every button goes where the product will), but no business logic and nothing unrelated to the UI. Start with the most important actor and build its whole UI in one run, without stopping for partial approvals, then hand it over once for review (`docs/DELIVERY.md`).
- **Prototype non-negotiables:** every language in {{UI_LANGUAGES}}, with a language switch when there is more than one; if any of them is right-to-left, full RTL with logical CSS; accessibility bar from COMPLIANCE; mocks shaped like the API contract; no fabricated social proof; keep screen/flow indexes current. Never weaken a quality gate to pass a change.
- Root **`my-project-requirements.md`** (when present) is the human entry / activation signal — see **Requirements-driven activation** above. Formal [`requirements.md`](requirements.md) is the **structured source of truth** for product requirements once derived.
- [`docs/BRD.md`](docs/BRD.md), [`docs/PRD.md`](docs/PRD.md), [`docs/SRS.md`](docs/SRS.md), [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md), [`docs/frontend/`](docs/frontend/), and [`docs/backend/`](docs/backend/) are derived from `requirements.md` and must stay consistent with it.
- **Application shape:** one codebase unless a requirement gives a reason to split it (`docs/DELIVERY.md`, "Repositories"; the choice and its reason are in `docs/DECISIONS.md`). With one codebase, `docs/app/` replaces the two folders below. With a separate **frontend and backend**, frontend-only content goes in `docs/frontend/`, backend-only content in `docs/backend/`, and anything both sides need stays in the shared docs. Every SRS requirement has an Owner (FE / BE / Both). The API contract is the only shared interface.
- [`README.md`](README.md) is the public summary and must stay consistent with `requirements.md`.
- [`docs/COMPLIANCE.md`](docs/COMPLIANCE.md) and [`docs/SECURITY.md`](docs/SECURITY.md) define legal and security red lines. Never propose or document a feature that violates them; flag any conflict to the user. Run the SECURITY "Every Page Checklist" for UI work.
- Booking/reservation products: follow `software-factory-all-in-one/07-judgment/booking.md` (holds, recheck-before-commit, idempotency; SF-10). Pair with `07-judgment/payments.md` when money moves.
- [`docs/frontend/TESTING.md`](docs/frontend/TESTING.md) and [`docs/backend/TESTING.md`](docs/backend/TESTING.md) define how each owner verifies the product. Keep them split (one codebase has the one guide `docs/app/TESTING.md` instead); prefer risk-matched tests over coverage theater.
- [`docs/CODERABBIT.md`](docs/CODERABBIT.md) (if present) defines how an AI PR reviewer is configured for implementation repos. Keep FE/BE yaml and guidelines in sync with SECURITY and the API contract.
- [`docs/TESTSPRITE.md`](docs/TESTSPRITE.md) (if present) defines how agentic live-app verification is configured for staging. Keep FE/BE guidelines in sync with the product contract, and attach the current actor pack or contract when planning tests; never use real personal data.
- [`docs/DECISIONS.md`](docs/DECISIONS.md) records why each lasting decision was made. When a change makes or reverses one, add a new entry (never edit an accepted one).
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) is the shared hosting setup, with step-by-step guides in `docs/frontend/` and `docs/backend/`. Re-verify prices and plans on the official pages before relying on them.
- [`docs/DOCKER.md`](docs/DOCKER.md) (and FE/BE `DOCKER.md`) defines local containerization for implementation repos. Never bake secrets into images; do not replace the chosen production host with Docker unless a decision says so.
- [`docs/SEO.md`](docs/SEO.md) and [`docs/frontend/SEO.md`](docs/frontend/SEO.md) define launch search readiness: index public marketing and legal only; keep the signed-in app `noindex`; metadata in every UI language, robots/sitemap, honest structured data, plus GEO craft for AI answer surfaces — never fake authority. Day gate: factory `07-judgment/seo-geo.md`.
- **Official references only:** versions and documentation links live in [SRS §2](docs/SRS.md#2-technology-stack). Use the latest **stable / Active LTS** of each listed line (not RCs). Verify on the official site before changing a version. Pin CI tools (Node, `impeccable@x.y.z`) to the same lines.
- [`notes.md`](notes.md) holds ideas, not requirements. An idea enters `requirements.md` only when the user decides it, and leaves `notes.md` once it is built.
- `software-factory-all-in-one/` holds the reusable method behind this repository. When a change creates a practice worth repeating in the next product (a document, a check, a rule, a lesson), propose it upstream to the factory as a pull request in generic wording. The factory is public: before the first one, the owner says yes once (`docs/OWNER_STANDING.md`). Never edit the vendored folder in place. `software-factory-all-in-one/04-FEATURE_SDLC.md` is for **implementation** repositories (feature decomposition and adaptive depth); do not create `docs/features/` in the planning repository. `software-factory-all-in-one/08-IMPLEMENTATION-DAY.md` is the owner↔agent **day pipeline** (run-through → closeout → Pareto + handoff). Lasting cadence changes update `docs/OWNER_STANDING.md`; their generic form goes upstream to the factory as a pull request (the vendored folder stays read-only).

## Git Safety (Mandatory)

- **Auto-push:** after every completed change, commit and push without waiting to be asked (without a remote, commit only), but only once everything is verified:
  1. Run the same checks as `.github/workflows/ci.yml` locally and review the staged diff for secrets or real personal data.
  2. Commit only the files related to the change.
  3. After pushing, confirm the CI run passes (for example `gh run watch`). If it fails, fix the cause and push the fix.
  4. If a check fails and cannot be fixed, do not push; report the failure.
- **Never paste or write back a tool's compressed or elided view of a file.** Context tools can shorten what a read or a shell command shows. Edit with exact replacements against the real file, and before committing check the staged line counts (`git diff --staged --numstat`) for deletions you did not intend.
- **Never force-push** or rewrite pushed history (`reset --hard`, `rebase`, `commit --amend`, `filter-*`).
- Never delete tags, releases or files unless the user explicitly asks. Never delete a branch that holds unmerged work.
- **Standing exceptions** for finished branches ([SF-45](software-factory-all-in-one/DECISIONS.md#sf-45-finished-branches-are-deleted-when-their-purpose-is-done)) and finished PRs ([SF-46](software-factory-all-in-one/DECISIONS.md#sf-46-finished-prs-close-and-the-repo-stays-clean)) apply only when the PR is merged or superseded, all its work has landed and default-branch CI is green. Without asking, close any remaining finished PR, remove its clean worktrees, delete its feature branch locally and remotely, and return to the default branch. See [Git and remotes](docs/OWNER_STANDING.md#git-and-remotes).
- **One more exception:** a source folder handed over for absorption is deleted after use, but only when you have checked that it is a copy ([Rule § 5](software-factory-all-in-one/07-judgment/README.md#rule)); an original stays, and you ask.
- **Never change** the remote URL, repository visibility, or repository settings.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `type(scope): summary` (for example `feat(prototype): add billing screen states`).

## Work in Small Stages (Mandatory)

For every AI agent and every change, large or small:

- Split the work into many small stages before editing; each touches a few files and can be checked on its own.
- Finish each stage (edit, check, commit) before starting the next.
- Each stage ends with its own Conventional Commit holding only that stage's files, pushed under the Auto-push rules.
- Run checks as separate short commands and long-running processes in the background; if a command hangs, split the work further instead of retrying the same large step.
- Tell the user which stage is done and what comes next.

## Keeping Documents Current (Mandatory)

An old sentence in a document makes the next agent decide wrongly, and with confidence. The code says **what happens**, the documents say **what was decided and why**. Neither replaces the other. Where they disagree, one of them has a fault: find out which, correct it in this change, and never choose silently.

In the same commit as every change, and before a new decision counts as taken:

1. Search the repository for the feature, screen ID, route, number, or term that changed, and update every document that mentions it. A decision lists those documents behind **Changes:** in [`docs/DECISIONS.md`](docs/DECISIONS.md).
2. For prototype work, also update the screen index, the user flows, the Screen Index paragraph in `project-ui/README.md`, and the current actor’s `docs/actors/.../screens.md` / `flow.md`; `npm test` fails if a prototype index entry is missing.
3. Owner-reported UI defects: fix in the same turn and append `project-ui/DESIGN-ERRORS.md`. Every mistake found (defect, failed build or check, wrong assumption, teammate or reviewer report) is captured the same session under `docs/learning-from-mistakes/`, and its generic lesson plus prevention goes to the factory ([`08-IMPLEMENTATION-DAY.md`](software-factory-all-in-one/08-IMPLEMENTATION-DAY.md) § Lesson capture).
4. Fix every statement that your change made outdated. Name any other one you notice to the user.
5. Reread every summary line that counts or lists things and correct it.
6. Run `node scripts/check-current.mjs`. It finds names that are gone, superseded decisions, and decisions that did not reach their documents. Give a document that describes a part of the code or another document its mark, `<!-- true of: <paths>; checked <date> -->`, and one with prices, laws or versions from outside `<!-- check again by <date>: <what> -->`.
7. Write each fact once and link to it; a copy is what goes stale. Do not write what a command, a test or the code itself shows.

**Before you rely on a sentence** for a decision that is hard to undo, look at what it speaks of (the code, the latest decision, the official page), not only at the sentence.

## Protecting the Requirements

- Do not remove, weaken, or contradict the **Governing Product Rules** in `requirements.md` without explicit user approval.
- Make **targeted edits** only; preserve section numbering and structure.
- Documentation language is **{{DOCS_LANGUAGE}}**.

## Security and Privacy

- **Never commit secrets** or `.env` files, and **never commit real personal data**.
- Do not add dependencies, third-party scripts, binaries, or large files without justification and user approval.

## Evidence and Assumptions

- **Evidence over checklists.** Do not mark work complete or claim tests, CI, reviews, or deploys succeeded without verifying. Cite the evidence when reporting completion.
- **No silent assumptions.** If ambiguity would change design, API, security, or pricing, ask before inventing an answer.
- **Security is not optional for small changes.** Never weaken COMPLIANCE or SECURITY red lines because a change looks small.

## Scope Discipline

- Do only what the user asked. Follow `docs/DELIVERY.md`: finish the current actor to production quality; postpone other actors and deferred-scope items. **There is no MVP delivery mode.**
- If a request conflicts with these rules, stop and ask the user before proceeding.
