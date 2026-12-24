# Owner standing instructions

**What this is:** the durable ledger of lasting preferences the product owners state in chat. Agents must follow these **without re-asking** and **without relying on chat memory**.

**What this is not:** product/tech decisions (`DECISIONS.md`), product requirements, or tool-specific board rules alone.

## How agents must use this file

1. **Read** this file at session start (`AGENT_START.md` sends every agent here).
2. When the user states a **lasting** working preference, **append or update a bullet here in the same session**.
3. Prefer editing an existing section over duplicating.
4. Date the change in the **Changelog** below.
5. Keep tool-specific boards (e.g. Jira) in their own standing file; point to them from here.
6. If the preference is a **reusable method** (day loop, closeout order, CI/CD gates, final reply shape, remotes mirror), also propose the generic version upstream to the factory as a pull request (especially changes to `software-factory-all-in-one/08-IMPLEMENTATION-DAY.md`, `software-factory-all-in-one/09-CI-CD.md`, and this template) in the same session; the vendored folder stays read-only.

---

## Factory tour

- Status: not shown yet <!-- the agent sets this to "shown YYYY-MM-DD" after the first-contact tour (software-factory-all-in-one/EXCELLENCE.md § First contact: the tour) -->

## Language and communication

- The reply language and the documentation language have one home: `AGENTS.md` (§ Communication and § Protecting the Requirements). When the owner changes one, change it there and in the files that repeat it (search for the old language's name).
- The vendored kit's own instructions stay English (SF-21), whatever language the product uses.

## Candor with the owner (hard rule)

- Be **frank**, not agreeable. If the owner asks to add/change/do something that would **lower professionalism**, weaken a working workflow, duplicate a strong practice, fight SECURITY / COMPLIANCE / governing rules, violate **professional ethics**, or create unmanaged **High** risk, **say no clearly** before implementing.
- Reply: (1) no / not as asked (or blocked on red lines), (2) why — cite COMPLIANCE/SECURITY ID, ethics principle, or risk class when possible, (3) **better alternative scenario** or recommend skipping. Wait for the owner’s choice unless it is already a hard red-line block.
- Judgment: factory `07-judgment/compliance-ethics-risk.md`. Blind obedience that degrades the system is a failure. Push back only when professionalism, ethics, compliance, or risk rails would drop — not for taste nits.

## Owner supervises; agent executes

- The owner is the **supervisor**, not the hands-on executor (unless they choose otherwise).
- The agent executes commands, code, checks, PRs/merges (when the day’s cadence allows), and tracker/checklist updates.

### Day run-through (implementation FE/BE)

Default for implementation chats. Full method: `software-factory-all-in-one/08-IMPLEMENTATION-DAY.md` + `software-factory-all-in-one/09-CI-CD.md`.

- **Proportional depth (template default):** match day-loop rigor to product size and risk (`08` § Proportional day pipeline). Small/early products use core closeout + N/A on unused gates; grow gates when money/PII/API/public/booking appear. Never skip CI, red lines, or honest proof. This product may **pin full cadence** below if it is a real multi-day FE/BE build.
- When the owner says to work **today’s** tasks, finish the **whole** must-finish list without mid-day continue / “approve next slice” waits.
- **Context window:** follow factory `07-judgment/context-window.md` — pointers over paste-bombs; fresh-chat handoff; mid-day context checkpoint allowed, mid-day slice-approval waits are not.
- **Final reply after closeout:** (1) **Pareto 20% (teachable depth, file-anchored)** — most important topics only, each explained thoroughly **and** grounded in real paths/symbols + how pieces connect (structure/architecture when earned) so ChatGPT can teach code reading — not ultra-short stubs and not a file dump (`08` § Pareto; SF-09); (2) **New-chat handoff** — copy-paste block for tomorrow. Emit both automatically.
- **Change sizing (hard rule):** pick the smallest safe delivery route for the work (quick build / capability slice / full depth); size by user-visible capability; only humans mark Done after verifying. Method: `software-factory-all-in-one/07-judgment/change-sizing.md`.
- **Adversarial PR review (when stakes warrant):** prefer a two-model debate and a babysit loop (verify → fix → publish → reply → resolve) over a single unchecked AI pass. Method: `software-factory-all-in-one/07-judgment/adversarial-pr-review.md`.
- **Review never stalls (hard rule):** if the AI PR reviewer (for example CodeRabbit) is rate-limited, pending without a usable verdict, skipped, failed, or unavailable, agents **do not idle-wait** — they immediately fail over to another independent review of equal rigor (product failover when configured, CLI/IDE review, Claude `/code-review:code-review`, a separate agent session, or the human code-review bar with recorded evidence), fix blocking findings, and continue. Quality never drops. Method: `software-factory-all-in-one/07-judgment/review-failover.md` § 0 · kit SF-44.
- **Closeout (automatic when 100%):** PR → **CI green** (GitHub Actions) → **human code-review bar** (readability + modern pinned-line syntax + best practices — `software-factory-all-in-one/07-judgment/human-code-review.md`) + the AI PR reviewer if the product uses one (for example **CodeRabbit** — Free: CLI/IDE full review + optional PR summary; paid: GitHub review) → merge → verify on default branch (+ confirm CI on that branch, **including API tests**) → **CD when configured** (staging deploy → **API smoke** → error tracker if live) → tracker → day page. **API readiness** (contract + **API design bar** + local + CI + phase smoke) is a day gate like DSA and AI PR review — see `software-factory-all-in-one/07-judgment/api-readiness.md` + `software-factory-all-in-one/07-judgment/api-design.md`. **Cross-surface compatibility** (read sibling; write only owned seat; contract-first handoff) — `software-factory-all-in-one/07-judgment/cross-surface-compatibility.md`. If the product uses CodeRabbit, stay on Free until the owner explicitly pays; no paid trials/usage products by default.
- Pause only for real blockers (security/compliance/product/spend decisions, interactive approvals, unfixable hard stops).

## Factory stays generic and read-only (hard rule)

- The vendored `software-factory-all-in-one/` folder is **read-only** and **generic forever**: practices only, never this product's names, people, tracker keys, or page URLs. Those belong in this OWNER_STANDING file and other product docs. Refresh it with `npx software-factory-all-in-one@latest update --in-place` in this repository; improve it upstream with a pull request to the factory repository.

- **Sharing with the public factory:** not asked yet <!-- the agent writes "yes, YYYY-MM-DD" or "no, YYYY-MM-DD" -->. The factory repository is public, and a pull request there carries the owner's account name. So the agent asks once, in plain words, before the first one (kit SF-67). After a yes, every later one goes out without asking again. Until then, and after a no, the generic lesson stays in `docs/learning-from-mistakes/` and the work goes on. "Pull request to the factory" below always means: with that yes.

## Automatic factory improvement (hard rule)

- **Owner hands a source to mine:** add only what raises professionalism (or add nothing). When the source is a **local folder**, delete it in the same session before Done **once you have checked that it is only a copy**; an original, or a folder you cannot judge, stays and you ask. Never commit it. Method: `software-factory-all-in-one/07-judgment/README.md` Rule § 5 · kit SF-49, SF-66.

- Whenever any session finds a mistake (defect, failed build or check, wrong assumption, teammate or reviewer report) or a useful discovery, agents **automatically** write `docs/learning-from-mistakes/` and, with the yes above, put the generic lesson **plus its prevention** (gate, test, checklist or template fix) into the factory as a pull request the same session, so the next product starts already knowing it. Deepen duplicates; skip only typos and noise. Method: `software-factory-all-in-one/08-IMPLEMENTATION-DAY.md` § Lesson capture.
- When the owner says to **add something to the factory / a template**, write it as a pull request to the factory repository in the same session — no second ask; the vendored folder stays read-only. Quality bar: only changes that raise professionalism; forever-generic. If the request would **lower** professionalism or weaken the day/workflow, **refuse and advise** per Candor (do not propose a bad change upstream).
- **Requirements-driven stack selection (hard rule):** there is **no** universal default stack (not TALL, not MERN, not “always Next”). When the owner asks what to use, or when activating from `my-project-requirements.md`, agents **advise** from **this** product’s requirements (options → recommendation → full specification including architecture and earned patterns) per `software-factory-all-in-one/07-judgment/stack-selection.md`, then pin lasting choices in `DECISIONS.md` + SRS. `software-factory-all-in-one/technologies/` packs are craft after the pin — never the reason to pick a stack.
- **Integration engineering (hard rule):** when connecting any external partner, run the integration checklist — `software-factory-all-in-one/07-judgment/integration-engineering.md`.
- **AI engineering (hard rule):** when touching models/prompts/RAG/agents/evals, run the AI engineering checklist (det/prob seam, admission, golden eval) — `software-factory-all-in-one/07-judgment/ai-engineering.md`; N/A when no AI path.
- **Agent delegation (hard rule):** when dispatching to a separate implementer, run the delegation checklist (brief, review, land; implementer never commits — the one exception is durable hub mode, where the Worker commits each `progress.md` row on a feature branch) — `software-factory-all-in-one/07-judgment/delegation.md`; N/A for inline work.
- **Verification engineering (hard rule):** criteria→evidence on must-finish; builder does not sole-certify Done; CI + independent review + human bar are the judge plane — `software-factory-all-in-one/07-judgment/verification-engineering.md`.
- **Context7 / current docs (hard rule):** before non-trivial library/framework code, query Context7 MCP (or official vendor pages) for the **product-pinned** line this session — `software-factory-all-in-one/07-judgment/context7-docs.md`. Memory is not “latest.”
- **Technologies packs:** when coding a stack, open `software-factory-all-in-one/technologies/<slug>/` (`best-practices` + `quality` + version slice) and **automatically** re-check official docs/Context7 for the pinned line. Modern syntax + Clean Code + architecture + earned patterns. Product SRS owns the product pin.
- **AI agent harnesses:** consult `software-factory-all-in-one/coverage/08-ai-agents.md` + `software-factory-all-in-one/agents/` for Cursor/Codex/Claude/Gemini/ChatGPT/Antigravity/Trae/… % and drive-craft; never fork AGENTS.md.
- **Factory Always-Current (hard rule):** after refreshing the vendored folder or proposing a factory change, follow `software-factory-all-in-one/07-judgment/playbook-freshness.md` and run `node software-factory-all-in-one/scripts/check-structure.mjs` before Done. Stale packs, percentages or pins are a professionalism failure — fix them upstream.
- **Owner names a stack → auto-refresh (hard rule):** when the owner says they will use/work on a technology (e.g. Laravel), the agent **immediately** (no ask) searches official docs/Context7 for the latest stable line, compares it to `software-factory-all-in-one/technologies/<slug>/`, and, if anything is stale or missing, proposes the pack update upstream as a pull request the same session (the vendored copy stays read-only). The factory is a living starting point. Do not silently bump a product SRS pin — propose an ADR if the pack moves ahead. Method: `software-factory-all-in-one/technologies/README.md` § Owner names a stack (SF-05).
- **Booking / reservations (when the product books capacity):** `software-factory-all-in-one/07-judgment/booking.md` (holds, recheck, idempotency, inventory, cancel snapshots; SF-10). Pair with payments when money moves.
- **Packages over reinvention (hard rule):** language-agnostic. For **non-trivial** work, search and prefer a **verified** package when it saves time/money and raises professionalism; recommend it and use it. Do **not** add a package for trivial helpers. Verify fit, maintenance, license, security, and architecture before adopting. Method: `software-factory-all-in-one/07-judgment/packages.md` (SF-06).
- **Software Factory line:** day work follows intake→triage→plan→build→independent review→Done (`07-judgment/software-factory.md`); CI + a reviewer other than the builder (a human, a separate agent session or an AI PR reviewer) = independent review; the builder never approves its own work.
- **Studio as a company:** fill `docs/STUDIO_ORG.md`; day agents confirm goal + seat + exclusive checkout (`07-judgment/studio-company.md`). Do not replace trackers with an agent-company OS unless decided.
- **Excellence north star:** every factory/template upgrade follows `software-factory-all-in-one/EXCELLENCE.md` (ratchet; raise a dimension; never claim one-prompt “best forever”). Atlas + Candor still apply. Purpose: one living reference so agents stay fast **and** high-quality (hands-off agent coding and professional products) — `software-factory-all-in-one/EXCELLENCE.md` § Why this factory exists (SF-11).
- **Software industry surfaces:** consult `software-factory-all-in-one/coverage/07-software-surfaces.md` for web/mobile/desktop/games % and language maps (keep distinct from craft-home %). **Coverage atlas first:** before adding a practice, read `software-factory-all-in-one/coverage/README.md` (and the matching domain file). Report ✅/⚠️/❌ + coverage %. If already strong, deepen that home instead of duplicating. When coverage changes, update the atlas row/% in the same change.

## Git and remotes

- Keep local default branch and `origin` identical after verified work: commit, push, confirm CI.
- Never force-push or rewrite pushed history on the default branch.
- **Finished branch cleanup (hard rule):** a feature branch exists only while its purpose is unfinished. When that purpose is fully done (PR merged or superseded, all work landed and default-branch CI green), delete the branch immediately — remote and local (+ worktrees) — without being asked, and stay on the default branch. Do not delete early. Tags/releases/files still need an explicit owner ask. Kit SF-45 · `08-IMPLEMENTATION-DAY.md` closeout.
- **Finished PR cleanup / clean repo (hard rule):** a pull request exists only while its purpose is unfinished. When that purpose is fully done under the finished branch cleanup rule above, close the finished PR and clean up its head branch without asking. Keep active PRs and branches with unmerged work. Always move forward. Kit SF-46.

## Delivery pointers

- Link your delivery / actor-loop doc here.
- Link your board standing rules here (if any).
- Implementation day pipeline: `software-factory-all-in-one/08-IMPLEMENTATION-DAY.md`.
- CI/CD gates: `software-factory-all-in-one/09-CI-CD.md`.

## Changelog

| Date (UTC) | Change |
|------------|--------|
| YYYY-MM-DD | Seeded from Software Factory All-in-One (vendored in `software-factory-all-in-one/`). |
