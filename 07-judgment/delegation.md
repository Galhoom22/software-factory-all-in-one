# Judgment — agent delegation (orchestrator → implementer)

**Last checked:** 2026-12-08.

Absorb **agent delegation** as **judgment only**: when one agent (the **orchestrator**) hands a bounded coding task to a **separate** implementer (another CLI, Cursor Task/subagent, second session, or fleet lane), then **reviews the diff and lands the commit** (one-shot delegation; in hub mode see § Durable hub mode). Use this whenever must-finish explicitly dispatches work to a second coding agent. Pure single-session inline work: **N/A**.

**Sources distilled (not dependencies):** [amElnagdy/delegate-skills](https://github.com/amElnagdy/delegate-skills) (MIT) — brief → dispatch → review → land loop; fleet/lane idea; “relay never commits”; brief shape; implementer sweep; multi-task queues. Re-verified 2026-12-05. Do **not** vendor the Skills CLI package, its `*-delegate` trees, or `relay.mjs` into the factory as AGENTS or a required toolchain.

**When this applies:** the day agent (or human) asks another coding agent/CLI to implement while staying reviewer; multi-task queues through a second implementer; adversarial **read-only** second opinion from another agent. Default product day run-through remains **one seat, one checkout** ([`studio-company.md`](studio-company.md)) — delegation is an optional tool, not a second constitution.

## Problem this prevents

Orchestrators paste half a chat into a second agent; the implementer invents gates, commits (or auto-commits — one-shot delegation; hub mode commits per `progress.md` row), and the orchestrator “lands” from a self-report. Diffs grow past the brief; premises change mid-run with no re-brief; tiny tasks pay delegation tax; two agents fight the same working tree. Result: unverified merges and lost rollback clarity.

**Target:** every delegated run has a **self-contained brief**, **one task**, **implementer never commits** (one-shot delegation; in hub mode see § Durable hub mode), **orchestrator re-runs real gates**, and **surface-don’t-absorb** for scope/design turns.

## Controlled vocabulary (use these terms)

| Use | For | Not |
|-----|-----|-----|
| **orchestrator** | Agent/session that writes the brief, reviews, lands | “driver”, “controller” as synonyms in docs |
| **implementer** | Separate coding agent/CLI that edits the tree | generic “subagent” when you mean a full CLI dispatch |
| **brief** | Self-contained task text the implementer sees | chat paste / “continue from above” |
| **relay** | Launcher that starts the implementer and must not commit (one-shot delegation) | the product’s AGENTS / CI |
| **lane** / **fleet** | Optional map of work-kind → implementer | Required Paperclip/Mastra install |

Harness-native “subagents” / Task tools stay valid **implementers** when they edit a real tree and return a diff — still apply brief + review + land rules.

## Core ideas

| Idea | Agent meaning |
|------|----------------|
| **Diff is the deliverable** | Trust `git status` / diff over the implementer’s narrative. |
| **Relay never commits** | Whatever launches the implementer must leave the tree uncommitted for the orchestrator (one-shot delegation; hub mode excepts it — see § Durable hub mode). |
| **Self-report ≠ evidence** | Re-run real gates; treat loosened/skipped tests as fail until proven. |
| **Premises freeze** | Wrong facts mid-run → stop, inspect tree, re-dispatch corrected brief — don’t “discount” contaminated output. |
| **Surface, don’t absorb** | Report design turns and unasked decisions; stop and ask when correct completion needs scope beyond the brief. |
| **One task per brief** | One dispatch → one reviewed land (or discard). Split mixed jobs. |

Complements: [`software-factory.md`](software-factory.md) (factory stages; independent review), [`verification-engineering.md`](verification-engineering.md) (author≠judge), [`studio-company.md`](studio-company.md) (atomic checkout), [`context-window.md`](context-window.md) (bounded helpers), [`agent-skills.md`](agent-skills.md), [`adversarial-pr-review.md`](adversarial-pr-review.md) (when the second agent is a reviewer, not a writer).

## What counts as an implementer (bar)

A valid implementer (CLI, Task/subagent, or second session) meets these:

1. **Edits a real working tree** whose work you can read with `git status` / `git diff` — not an opaque API-only gateway.
2. **Never owns the commit** (one-shot delegation; in hub mode see § Durable hub mode) — launch wrappers leave the tree uncommitted for the orchestrator.
3. **Autonomy is stated honestly** — say what the tool cannot enforce (sandbox gaps, best-effort read-only).
4. **Portable across orchestrators** — the contract is brief → wait → review → land, not a vendor-only plugin tree.

Optional local relays that only launch CLIs + `git` (no credentials, no telemetry of their own) fit this bar; inventing a second agent OS inside the product repo does not.

## Brief shape

The implementer sees **only** the brief text plus what it can inspect in the workspace — no chat history. If a constraint is missing from the brief and not discoverable in the repo, it does not exist for the implementer.

Use a compact block structure (XML tags are fine; plain headings are fine):

| Block | Must include |
|-------|----------------|
| **task** | Concrete job, current state, what to change, explicit leave-untouched list |
| **verification_loop** | The repo’s **actual** test / lint / typecheck / build commands (copy from `AGENTS.md`, `package.json`, Makefile, …) — run and fix before finishing |
| **action_safety** | Scope limit; **do not** `git add` / `git commit`; leave work uncommitted (one-shot delegation; hub-mode rows commit per `progress.md` step) |
| **structured_output_contract** | Report: what changed, files touched, gate outcomes with counts, deviations / open questions |

Add only when needed: **completeness_contract** (debug fully), **missing_context_gating** (state unknowns), **research_mode** (facts vs inferences).

For a bug, give the symptom and the evidence, and label any suspected cause as unproven. An implementer told the cause as fact will build around it instead of checking it.

Restate load-bearing house rules in the brief even if the harness can read rule files. Prefer one task per brief. On **rework**, send a **delta brief** into the same session when the tool supports resume — not a full re-paste of settled context.

## Delegation checklist

Run before dispatch and again before land:

1. **Worth it?** — Non-trivial change; overhead beats doing it inline.
2. **Checkout** — One active writer on the tree (or an isolated worktree). No dual uncoordinated edits on the same files.
3. **Brief** — Self-contained: goal, current state, change list / leave-untouched, real gate commands, no-commit rule (one-shot delegation), report contract. Modes: **write** (default) or **read-only** (plan / diagnose / second opinion — no intended edits).
   **Nothing lost on the way in:** before sending, read the original request again and give every point of it a place: in this brief, in a later one that is part of the same task, or, with the agreement of the person who asked, postponed or left out.
   Paths and expected values are part of the brief: distinguish path roles before use — verify **input** and existing target paths are present (`test -e` or `test -L`, so a dangling symlink still counts, plus `git ls-files --error-unmatch` when tracked); a **tracked-but-absent** path (Git tracks it and `test ! -e && test ! -L`) may be written only when the task restores that specific file, after `git ls-files --error-unmatch` succeeds; verify **new output** paths exist neither in Git (`git ls-files --error-unmatch` exits non-zero) nor in the working tree (`test ! -e && test ! -L`) while their parent directory exists (`test -d`) before writing; send temporary output to a scratchpad outside the repository (never a bare filename that may be tracked); compute expected counts and outputs from the real files; and require `git status --porcelain --untracked-files=all` at handoff to list only the paths in the change list (no stray files; one-shot delegation also leaves the tree uncommitted — hub mode commits per `progress.md` row).
4. **Freeze premises** — Ownership, branch, constraints audited before send.
5. **Dispatch** — Prefer harness Task/subagent or an optional installed delegate skill; do not invent a second agent OS in-repo.
6. **Wait** — Completion = process/session done + inspectable tree (and structured result if the tool provides one). Do not trust a progress spinner alone.
7. **Review** — Re-run gates yourself; read the diff against the brief, then the result against the **original request**: a point that never reached the brief passes every check built on the brief. If nobody agreed to leave it out, it is the orchestrator's miss: it gets a new or delta brief and is no finding against the implementer; check test edits for weakened asserts; prove each new test fails without the fix ([`verification-engineering.md`](verification-engineering.md) § Checks the judge runs); migrations/renames get specialized checks; run the **implementer sweep** below.
8. **Land** (one-shot delegation; in hub mode the Engineer's land is the reviewed merge — see § Durable hub mode) — Orchestrator commits with a clear message (leaving `git status --porcelain --untracked-files=all` empty); or discard after inspection if premises were wrong. Re-check `git status` and the staged diff against the brief immediately before committing: a gate may have created an untracked file after handoff, and `git add -A` would silently include it. Stage only the change-list paths and fail the landing if status does not match the brief.

Inspect before discard: `git status`, `git diff`, `git diff --cached` (staged), and open untracked (`??`) files directly — plain `git diff` hides them. The tree is evidence until inspected.

## Implementer sweep (gates often miss)

After gates are green, still scan the diff for:

- Hardcoded success / fixture data on a real-work path
- Catch-all handlers that swallow errors into defaults
- Imports, APIs, or signatures not in the installed / pinned version
- Unused imports, uncalled helpers, unreachable branches, scaffolding comments
- A second client, error idiom, or logging style beside the repo’s existing one
- Tests that assert internals instead of behavior, or near-duplicate bodies
- Optional parameters / config flags / abstractions with no caller
- Guards for impossible cases that hide trust-boundary validation

Send blockers back as a delta brief, or fix in-tree and tell the human which you chose.

## Multi-task queues

When several related tasks share a plan:

1. Run **sequentially** in dependency order — land (or discard) each before the next dispatch (one-shot delegation; hub mode tracks rows in `progress.md`). Parallel only for independent work in **separate** worktrees.
2. Carry decided constraints forward in later briefs (names, fixtures, interfaces) — fresh sessions forget earlier tasks.
3. Keep a **progress file** beside the work (≥3 tasks): status table with commit hashes, per-task review notes, “needs human eyes,” end-of-run checklist. Update when each task lands.
4. Close with a **coherence check**: full test/build once more; repo-wide search for the changed concept; migration round-trip when applicable.
5. Stop and ask when a task cannot finish inside its brief, the plan itself fails review, or gates implicate already-landed tasks.

**Shared machine.** An agent stops only the processes it started, by the ID it recorded at start, never by program name: that also ends other agents' work. App runs use a free port and a throwaway data directory, never the real one.

**Unattended queues.** Record the task owner, run ID and last progress time. If two workers claim one task, only the earliest live claim proceeds. Set a silence threshold from observed healthy pauses. When it expires, check the worker and any pending external operation before reassigning. If ownership is uncertain, pause that task. Confirm the old worker has stopped or revoke its ability to write files and issue external requests. If neither can be confirmed, keep the task paused. Preserve its branch and uncommitted changes and record the last verified step. Reconcile each external request before handoff. Skip completed work and retry only confirmed failures with no remaining effects. If a request is pending or its outcome is unknown, pause unless the provider guarantees that replaying the same request with its original idempotency key cannot duplicate the effect.

[Queue and stalled-run decisions](https://github.com/coleam00/ai-software-factory/blob/3c696c853f519da20459e91fc52c1112c5d262f8/DECISIONS.md) checked 2026-12-20.

## Durable hub mode (one Engineer, many Workers)

Upgrade the one-shot delegate loop into a **durable hub** when work outlives one session or one tool's usage limit:
an expensive planning agent (the **Engineer**) plus free or cheaper implementer CLIs (the **Workers**)
that take turns on the same run, one at a time.

- **Cost tiering.** The Engineer never does what a Worker can.
  - Engineer-only: judgment, specs, `progress.md` run rows, reviews and verdicts, merge, release and tracker status, and tools no Worker has.
  - Review findings become numbered rows of the next Worker run; the Engineer does not patch them itself (a one-line fix inside a file the Engineer owns is the only exception).
  - No Worker can run (no other tool, or every quota used up): work does not stop. With the owner's go-ahead, once or as a standing rule, the Engineer takes the Worker seat for that run, and somebody who did not write the code reviews it.
  - Batch small items into one run so the delegation tax is paid once.
  - Reconcile with `Delegate every one-liner`: in hub mode one-liners are batched into a Worker run, not done by the Engineer.

- **Land boundary variant.** Hub mode is the one exception to `Relay never commits`.
  - The Worker commits and pushes each `progress.md` row on a feature branch, so a tool that runs out of quota cannot lose work.
  - The Engineer's land is the reviewed merge to the default branch; Workers never touch the default branch.

- **Relay through `progress.md`.**
  - One row per step, recording the commit SHA and the Worker tool name.
  - The next Worker verifies every ticked SHA exists, resumes at the first unticked row, and never discards uncommitted work left by an earlier Worker.
  - Each Worker turn ends with a run report claiming `IMPLEMENTED`, `HANDOFF` or `BLOCKED`; only the Engineer turns a claim into a state.

- **Append-only history.** `reviews/REVIEW-NN.md` and `evidence/RUN-NN.md` are never edited or deleted, and the author never judges its own work.

- **Owner UX.** The handoff message to the owner is the one-line Worker prompt only; the full summary comes when everything is done.

- **The Engineer is a role, not a product (rotation).** An owner may move the Engineer role to another AI tool, for example each month as the paid subscription changes. Every other tool is then a Worker, including last month's Engineer.
  - Assign roles by the owner's statement ("you are my engineer" / "you are my worker") or by one roster file the owner keeps. Never write a product name into a rule as the permanent Engineer.
  - Nothing lasting lives only in one tool's private memory, because the next tool cannot read it. Owner preferences go to the standing file or machine-wide rules, decisions go to `DECISIONS.md`, and work state goes to git, the tracker, the task folders and the hub's `HANDOVER.md`.
  - The outgoing Engineer closes or hands over open work and updates `HANDOVER.md` on its last day. The incoming Engineer reads it, verifies it against git and the tracker, fixes what is wrong, and continues without asking the owner to re-explain.
  - One tool-neutral handbook in the owner's machine-wide agent folder, pointed to from every installed tool's global instruction file, teaches any new tool both roles in its first session. A tool that reads none of those files gets one pointer added.

- **Home.** Seed `engineering-execution-hub/` from `templates/engineering-execution-hub/` and enforce the shape plus append-only history with `scripts/check-hub.mjs` in CI.

## Fleet setup (optional)

If you map work-kinds → implementers (a fleet of lanes):

- Prefer **3–5** useful lanes over a kitchen-sink map.
- Show a human-readable table **and** the full config; write **only** after explicit approval.
- Do not invent model identifiers; omit dials the user did not choose (CLI defaults win).
- Never edit `AGENTS.md` / `CLAUDE.md` from setup; never dispatch coding work from the setup step.
- Scope clearly: global vs this-repo-only. Untrusted project maps stay inert until reviewed.

## Day workflow hook

1. **Default day** — Single seat implements inline; mark **delegation N/A**.
2. **When delegating** — Open this file; write the brief; keep commit authority on the orchestrator (day agent or human) for one-shot delegation; in hub mode Workers commit `progress.md` rows on a feature branch and the Engineer keeps merge authority.
3. **Before Done** — Gates green from orchestrator’s re-run; diff matches brief; no implementer commit on `HEAD` (one-shot delegation). In durable hub mode the equivalent holds on the default branch: Worker commits stay on the feature branch, and only the Engineer merges.

## Optional tooling (never required)

Owners may install [delegate-skills](https://github.com/amElnagdy/delegate-skills) via the Skills CLI for fleet lanes / `relay.mjs` experiments. That is a **local harness choice**. Product repos stay free of vendored relay trees unless a DECISIONS row says otherwise. Pair reviews with existing CI + human bar (+ any AI PR reviewer) — not a substitute.

## Anti-patterns

| Do not | Why |
|--------|-----|
| Paste half a chat as the brief | Missing gates and leave-untouched → scope creep |
| Let the implementer `git commit` / auto-commit (one-shot delegation) | Reviewer loses the land boundary |
| Land from the implementer’s self-report | Self-report ≠ evidence |
| Delegate every one-liner | Overhead tax |
| Two writers on the same checkout | Diff ownership collapses |
| Vendor all `*-delegate` skills as AGENTS | Second constitution; flag rot |
| Reflexive `git checkout`/`clean` before inspecting a failed run | Destroys the only copy of the work |
| Kitchen-sink fleets / inventing model IDs | Spend and drift without consent |
| Engineer patches review findings a Worker could fix | Spends the scarce planning budget on executable work |

## Professional bar (checklist)

- [ ] Brief self-contained with real gates + no-commit rule (one-shot delegation; hub mode batches rows instead) — or day marked N/A
- [ ] Every point of the original request is met, or postponed or left out with the person's agreement; a brief that is only planned meets nothing
- [ ] One task (or sequential queue with progress file); write vs read-only mode chosen
- [ ] Gates re-run by orchestrator; implementer sweep done; weakened tests rejected
- [ ] `HEAD` advanced only by orchestrator land (one-shot) or the Engineer's reviewed merge to the default branch (hub mode); intentional discard after inspect
- [ ] Scope/design surprises surfaced to the human when needed
- [ ] Hub-mode runs relay through `progress.md` rows; Worker claims reviewed before any state change

## Related homes

- Method: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) · [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md)
- Factory / seats: [`software-factory.md`](software-factory.md) · [`studio-company.md`](studio-company.md)
- Evidence: [`verification-engineering.md`](verification-engineering.md) · [`human-code-review.md`](human-code-review.md)
- Upstream (optional human reading): [amElnagdy/delegate-skills](https://github.com/amElnagdy/delegate-skills) — re-verify; do not copy skill trees into the repo.
