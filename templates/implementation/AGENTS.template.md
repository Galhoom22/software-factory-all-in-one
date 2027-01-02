# AGENTS.md

<!-- Copy to AGENTS.md at the root of each implementation repository and replace the {{PLACEHOLDERS}}. {{PLANNING_PATH}} is the path from here to the planning repository, for example ../my-planning. Add a CLAUDE.md with the one line "@AGENTS.md" for Claude Code. Keep this file short: an agent reads it in every session. -->

Rules for AI coding agents in this repository: {{THIS_SIDE_OWNS}} of {{PRODUCT}}. The product is planned in `{{PLANNING_PATH}}`; this repository holds the code. You are the reader of these documents, not the person you work for: act on them and explain the result in that person's words (`{{PLANNING_PATH}}/software-factory-all-in-one/EXCELLENCE.md#who-reads-this-factory`).

## First step of every task: route it

Before you read, search, plan or edit anything, run this with the task in the user's own words, in single quotes, so that the shell runs nothing of it. Keep an apostrophe inside it, because the router reads it, and escape it as your shell wants: `'\''` in Bash, `''` in PowerShell. It also holds for a small fix, a question and a plan:

```bash
node {{PLANNING_PATH}}/software-factory-all-in-one/bin/cli.mjs route '<the task>' --work=<what it is> --touches=<what it touches>
```

- `--work`: `code`, `design` (people look at the result: a page, a screen, an identity), `decision` (worth it or not, for whom, which price, technology or way; any research), `text`, `prototype`, `new_product`, `release`, `document`, `status` (the person asks what is left or whether it is finished, or says to go on)
- `--touches`, judged by what the task means and by what goes wrong when it is done badly: `access` (who can see, open, change or approve something, or gets in), `money` (an amount that somebody pays, gets or is quoted), `people` (anything about a person, or a message to one), or `none`

Several values stand with a comma and no space between them. Then read every path marked `always`, and at most 2–3 of the others. Close a guide that does not fit. Without a shell, open `{{PLANNING_PATH}}/software-factory-all-in-one/ARCHITECTURE.md` § 1 and follow every row that is true of the task.

## Red lines, defaults, freedom

- **Red lines** are never crossed: law, safety, privacy, somebody's money, honesty, destroying data, git history, what `docs/SECURITY.md`, `docs/COMPLIANCE.md` and the product rules forbid, and weakening a check so that it passes.
- **Defaults** (structure, patterns, tools, order of steps) are a starting point. Take a better way when you see one, and say in one line what and why.
- **The rest is yours:** the idea, the solution, the look, the words. Weigh two or three really different ways before you settle on something that people will see or depend on. Think first; the guides check your thinking and do not replace it.

No guide for the subject? Search the web for official sources, alternatives and competitors, then decide.

## Where truth lives

| Need | Open |
|------|------|
| What is done, what is next | `node {{PLANNING_PATH}}/scripts/check-todo.mjs` reads `docs/TODO.md` there. Tick a step there only when all of it is done, in every repository that delivers a part of it, with a proof that `docs/DELIVERY.md` § 5 there accepts: a pull request, or in a local project the path of a report or the date of the approval. The product is finished when `--done` prints **FINISHED** and somebody who did not do the work has read the proofs, and not before |
| Product rules | `{{PLANNING_PATH}}/requirements.md`, then `docs/PRD.md` and `docs/SRS.md` there |
| The contract with the other side | `{{PLANNING_PATH}}/docs/API_CONTRACT.md`; it changes there first, then in code |
| Red lines | `{{PLANNING_PATH}}/docs/SECURITY.md`, `{{PLANNING_PATH}}/docs/COMPLIANCE.md` |
| Why something is so | `{{PLANNING_PATH}}/docs/DECISIONS.md` |
| The other side of the product | `docs/SIBLING.md` |

A rule that you miss there is a question to the owner, not something to invent.

The code says what happens, the documents say what was decided and why. Where they disagree, one of them has a fault: find out which and correct it, there or here, in the same change. Update every document your change made untrue; `node scripts/check-current.mjs` finds the places you forgot.

## Checks before you say done

A feature of a known kind (payments, sign-in, chat, uploads, roles, a shop, booking and others) has a numbered checklist, which you take without being asked: `node {{PLANNING_PATH}}/software-factory-all-in-one/bin/cli.mjs checklist <feature>`. The product's own copy stands in `docs/checklists/` of the planning repository; each ⬜ there becomes ✅ with its proof, ➖ with the reason or ⏳ with what it waits for, and an open one is told and never hidden. **Never say that a feature is done before, in the planning repository, `node scripts/check-todo.mjs --done <name>` prints FEATURE FINISHED.** Until then the answer is "not yet", with the open numbers; a point that waits for somebody counts as open.

```bash
{{TEST_COMMAND}}
{{LINT_COMMAND}}
{{BUILD_COMMAND}}
```

Say what you ran and what it answered. A check that you did not run is named as not run.

## Never

- Commit a secret, an `.env` file or real personal data.
- Force-push, rewrite pushed history or change repository settings.
- Weaken a test or a gate to make a change pass.
- Take somebody else's expression: their code, texts, pictures, name or look. The same function in our own way is fine. What comes from outside gets its line in `docs/OWNERSHIP.md` (`{{PLANNING_PATH}}/software-factory-all-in-one/07-judgment/ownership.md`).
- Edit the other side's repository, unless `docs/OWNER_STANDING.md` of the planning repository allows it.
