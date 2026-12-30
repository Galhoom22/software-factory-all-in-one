# Agent start (any AI)

<!-- Copied to docs/AGENT_START.md by scripts/seed.mjs. Replace {{PRODUCT}} and {{REPLY_LANGUAGE}} (the language AGENTS.md sets). Use plain path names (no relative Markdown links) in this file. -->

Read this file first if you are new to this repository. Then obey `AGENTS.md` in full. Platform-specific files (`.cursor/`, `.codex/`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.windsurf/`) only help discovery — they never replace `AGENTS.md`.

Then read `docs/OWNER_STANDING.md`: the owner's lasting preferences hold in every session and every tool.

## Start of every session: where does the work stand?

```bash
node scripts/check-todo.mjs
```

It reads `docs/TODO.md`, the numbered list of everything this product needs, and prints what is done, the step to do **now**, and what to read for it. The owner's request comes first: do that step when the owner says to go on or the request belongs to it. When it is done and checked, change its ⬜ to ✅ with the proof in the same commit. When the list is still the pattern and `my-project-requirements.md` exists or the owner asks for planning, write the list first, as its head says. Asked "are we finished?", run it with `--done` and answer from what it prints; never say that the product is finished before it prints **FINISHED** and somebody who did not do the work has read the proofs.

## First step of every task: route it

Before you read, search, plan or edit anything else, run this with the task in the user's own words, in single quotes, so that the shell runs nothing of it. Keep an apostrophe inside it, because the router reads it, and escape it as your shell wants: `'\''` in Bash, `''` in PowerShell. It also holds for a small fix, a question and a plan:

```bash
node software-factory-all-in-one/bin/cli.mjs route '<the task>' --work=<what it is> --touches=<what it touches>
```

`--work` is `code`, `design` (people look at the result), `decision` (whether, what, for whom, which price, technology or way; any research), `text`, `prototype`, `new_product`, `release`, `document` or `status` (the person asks what is left or whether it is finished, or says to go on). `--touches` is judged by what the task means and by what goes wrong when it is done badly: `access` (who can see, open, change or approve something, or gets in), `money` (an amount that somebody pays, gets or is quoted), `people` (anything about a person, or a message to one), or `none`. Several values stand with a comma and no space between them. Then read every path marked `always`, and at most 2–3 of the others.

## First check — requirements activation

1. Look for root **`my-project-requirements.md`**.
2. If it **exists**: that file is the activation signal. Run `node scripts/check-planning-entry.mjs` first: when it says that the file is unchanged and no derived document is missing, go on with the user's task. Otherwise read it fully, then read `software-factory-all-in-one/00-USAGE.md` and run (or continue) factory planning per `AGENTS.md` § Requirements-driven activation. Do **not** wait for a separate “start planning” command. Do **not** overwrite the entry file.
3. If it is **absent**: do **not** bootstrap a new product unless the user explicitly asked. Continue with the user’s task under the rails below.
4. Formal product truth, once written, lives in `requirements.md` (derived from the entry file). Keep both consistent when both exist.

## What this repository is

- **Product planning only** for {{PRODUCT}}.
- **Not** the frontend or backend implementation repo.
- Allowed code: **`project-ui/`** only — a prototype with **fictional mock data**. No real API, auth, database, or AI.

## Hard rails (never break these)

1. Do **not** add application code outside `project-ui/`. A script of this repository stands in `scripts/`, a sample in `docs/`.
2. **There is no MVP delivery mode.** Actor-loop only: `docs/DELIVERY.md`. Finish the **actor in focus** (`docs/DELIVERY.md` § 5 Progress shows which one) to production quality; do not stub or weaken it. Historical “MVP” wording in old decisions is not permission to ship incomplete work.
3. Reply in **{{REPLY_LANGUAGE}}** (the language `AGENTS.md` sets).
4. **Candor:** refuse/advise when an ask would lower professionalism (`OWNER_STANDING` § Candor).
5. Never commit secrets, `.env` files, or **real** personal data.
6. Never force-push, rewrite pushed history, or change remotes / repo settings.
7. Do only what the user asked. Prefer the smallest correct change. (Exception: when `my-project-requirements.md` is present, “what the user asked” includes running the factory from that file.)
8. A document and what it describes change in the **same** commit: `AGENTS.md` § Keeping Documents Current. `node scripts/check-current.mjs` finds the places you forgot.
9. Do **not** weaken Governing Product Rules, `docs/DELIVERY.md`, or accepted decisions without **explicit** user approval.
10. Keep `software-factory-all-in-one/` generic — no product names, people, or tracker IDs in method docs.
11. Do **not** create implementation repositories unless the user explicitly authorizes that.

## Where truth lives

Without a shell, follow every row of `software-factory-all-in-one/ARCHITECTURE.md` § 1 that is true of the task, in place of the command above, so you load only the documents your task needs. Fixing a bug in an existing `project-ui/` prototype uses the **Fix a bug in an existing `project-ui/` prototype** route there: the four steps of the bug-fix procedure, not the implementation-day route.

| Need | Open |
|------|------|
| Task routes (minimum docs to load) | `software-factory-all-in-one/ARCHITECTURE.md` (§ 1) |
| Human entry / activation | `my-project-requirements.md` (when present) |
| Product rules (formal) | `requirements.md` |
| How to use the factory | `software-factory-all-in-one/00-USAGE.md` |
| What is done, what is next | `docs/TODO.md` (`node scripts/check-todo.mjs`) |
| Delivery method | `docs/DELIVERY.md` |
| Full agent rules | `AGENTS.md` |
| Decisions | `docs/DECISIONS.md`, `docs/decision-logs/` |
| Scope bans / borrows | `docs/SCOPE_REJECTIONS.md`, `docs/REFERENCES.md` |
| Judgment / actors | `docs/JUDGMENT.md`, `docs/actors/` |
| Legal / security | `docs/COMPLIANCE.md`, `docs/SECURITY.md` |
| Prototype | `project-ui/PRODUCT.md`, `project-ui/DESIGN.md`, `project-ui/PRE-DELIVERY-UX.md`, `project-ui/ANTI-SLOP.md`, `project-ui/DESIGN-ERRORS.md`, `.cursor/rules/project-ui-design.mdc` (open even if you are not Cursor) |

## Git (short)

- Conventional Commits: `type(scope): summary`
- One commit per finished stage
- Push only after checks pass

## Checks (before claiming done)

```bash
node scripts/check-todo.mjs
node scripts/check-current.mjs
node scripts/check-delivery.mjs
node scripts/check-agents.mjs
node scripts/check-scope.mjs
node scripts/check-srs-owners.mjs
node scripts/check-planning-entry.mjs
node scripts/check-hub.mjs
node scripts/verify-codex-cli.mjs --ci
node software-factory-all-in-one/scripts/check-content-integrity.mjs --root . --product
node software-factory-all-in-one/scripts/check-requirements-activation.mjs
node software-factory-all-in-one/scripts/check-lessons.mjs
node software-factory-all-in-one/scripts/check-structure.mjs
```

If you changed `project-ui/`, also run that package's `npm test`, `npm run check:ui`, and `npm run lint`.

## If something is unclear

Ask the user only when blocked. Separate confirmed facts from assumptions; record assumptions. Do not invent product, pricing, security, or API answers that change the design.
