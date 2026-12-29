# Judgment — Software Factory + multi-agent line

## Problem this prevents

A studio with **seats** (who) but no **line** (how work moves) still thrash: agents implement before triage, self-review their own patches, expand scope mid-flight, or declare Done without acceptance evidence. Multi-agent chaos without a factory is just more tabs. A vendor factory without seats ignores human board judgment.

## Two halves (use both)

| Half | Question | Factory home |
|------|----------|---------------|
| **Studio company (MAS)** | Who owns what? | [`studio-company.md`](studio-company.md) + `STUDIO_ORG` |
| **Software Factory** | How does a work item move from signal → evidence → merge? | This file + day loop `08` + FEATURE `04` + CI `09` |

Together: **specialized roles on a governed assembly line**, humans own judgment gates.

When a build step uses a **separate implementer** (another CLI/session/subagent), apply [`delegation.md`](delegation.md): self-contained brief, implementer never commits outside hub mode, orchestrator re-runs gates and lands. That is the portable craft behind optional tools such as [delegate-skills](https://github.com/amElnagdy/delegate-skills) — judgment only; do not vendor the package.

## Sources (judgment only)

Absorb patterns (do **not** vendor frameworks as AGENTS):

- [Mastra — How to Build an AI Software Factory](https://mastra.ai/blog/software-factory) + [What is an AI software factory?](https://mastra.ai/articles/what-is-ai-software-factory)

- [Vercel — Software Factories](https://vercel.com/docs/agent-resources/software-factory) / [eve stations](https://vercel.com/kb/guide/eve-software-factory)

- [Warp Factories](https://docs.warp.dev/factories/how-factories-work/) (foreman, skippable stages, human handoff)

- [Anthropic — how its multi-agent research system was built](https://www.anthropic.com/engineering/multi-agent-research-system) (one lead agent plans and hands out the work; each helper gets an objective, an output format, its sources and tools, and clear limits, or helpers repeat each other's work; several agents cost many times the tokens of one) and [Claude Code best practices](https://code.claude.com/docs/en/best-practices) (the reviewer has not seen how the code was written), both checked 2026-12-24

- [Factory.com — Software Factory product](https://factory.com/product/software-factory) (model routing, full-SDLC stages, quality gates + human judgment, outcome metrics, trust/control)

- [addyosmani/factory](https://github.com/addyosmani/factory) (MIT; review-queue back-pressure, consequence-based tiers, default-deny charter, constraint tuning, guardrail vs boundary) — verification craft from it lives in [`verification-engineering.md`](verification-engineering.md)

- [coleam00/ai-software-factory](https://github.com/coleam00/ai-software-factory) (MIT; [decisions](https://github.com/coleam00/ai-software-factory/blob/main/DECISIONS.md), [incident log](https://github.com/coleam00/ai-software-factory/blob/main/docs/incidents.md) and [mission template](https://github.com/coleam00/ai-software-factory/blob/main/template/MISSION.md), checked 2026-12-21; propose-and-hold, holds as states, protected governance paths, proportional checking) — runtime calibration lives in [`verification-engineering.md`](verification-engineering.md); its Archon workflows are not vendored

- [factory-mission-control](https://github.com/coleam00/factory-mission-control/tree/3b859e4f7a3da914e8ad57becb6385388e4903ba) (public, **no licence**, checked 2026-12-22; general ideas only, original wording, nothing reused: the owner sees only decisions, each change to the factory gets a prediction and a verdict)

Log borrows in product `docs/REFERENCES.md`. Optional vendor CLIs (Mastra Studio, Warp, Paperclip) are **experiments** — never replace Jira/Notion/GitHub or factory day closeout unless a DECISIONS row says so.

## Factory stages → this factory

Stages are stable; **depth is proportional** (SF-08). Skip honestly when the work is already scoped.

| Stage | Question | Studio mapping |
|-------|----------|----------------|
| **1. Intake** | What arrived, and is it enough to investigate? | Tracker item / Notion must-finish / owner start cue |
| **2. Triage / investigate** | Reproduce or clarify; classify size/risk; stop if unsupported | Day start: inventory `main`, read feature file, name assumptions; return findings without coding when already fixed |
| **3. Plan** | Approach, files, acceptance criteria, checks | FEATURE note / short plan when Standard+ or High risk; Lightweight may fold plan into build |
| **4. Human authorize (gate)** | May this plan/scope proceed? | Owner start-once for the day **or** explicit accept of a non-trivial plan; Candor on red-line asks |
| **5. Build** | Change + local proof | Exclusive checkout seat implements; vertical slices; tests |
| **6. Independent review** | Does the **diff** meet criteria without unacceptable fallout? | CI + a reviewer other than the builder (a human, a separate agent session or an AI PR reviewer such as CodeRabbit) — reviewer must not rely only on the builder’s story |
| **7. Human release decision** | Merge / revise / stop | Closeout merge rules; production stays manual when CD Phase C |
| **8. Done** | Outcome met (not just a PR merged) | Tracker Done + day page; FEATURE Done ≠ Released ≠ Outcome |

**Mastra’s six work categories** (signal, codegen, validation, release, docs, monitoring) map onto the same line over a product lifetime — early products may only run intake→build→review→done; monitoring/docs stages appear when those surfaces exist (proportional).

## Multi-agent rules on the line

1. **Specialization ≠ always parallel.** Roles (planner, builder, reviewer) are kinds of judgment. Run in parallel only when write scopes do not collide.

2. **One convergence owner.** The checked-out day seat (or assigned Story owner) reconciles evidence and delivers one coherent result — not “whoever finished last.”

3. **Acceptance criteria are the contract.** Planner writes them; builder satisfies them; independent reviewer judges the **diff + checks** against them verbatim. Verification engineering: author ≠ judge; evidence over narrative ([`verification-engineering.md`](verification-engineering.md)).

4. **Independent review.** Prefer a separate session/model/tool (CI plus a human, a second agent session or an AI PR reviewer) that sees the branch and criteria — not the builder’s private reasoning dump.

5. **Bounded revisions.** Fix review findings; after a small number of failed loops, escalate to the Board with unresolved evidence — do not infinite-retry token burn.

6. **Atomic checkout + one writer per path.** Same as studio-company; shared contracts serialize through the convergence owner.

7. **Handoffs are pointers.** Paths, SHAs, commands + outcomes, next action ([`context-window.md`](context-window.md)) — not transcript paste-bombs.

8. **Orchestrator does not replace the Board.** Humans keep product judgment, SECURITY/COMPLIANCE, and merge/release policy.

9. **Back-pressure is a number.** The binding constraint is not how many agents can run but how many decisions wait on a human. Set a written cap on items awaiting human review (for example 3); at the cap, agents stop starting new work and say so. Producing faster than anyone reads is not throughput. The same holds for work in progress: a board without explicit WIP limits and pull is only a picture of the queue. Keep about one item in progress per seat (two when one is blocked), finish before starting, and let the next stage pull. Less work in progress shortens lead time and leaves the slack that improvement needs (David J. Anderson, *Kanban*, 2010).

10. **Autonomy tracks consequence, not difficulty.** Grant freedom by who gets hurt when it is wrong: a large migration on an unlaunched product can run wide; a 50-line change to a live auth or payment path gets a short loop and a full human read. Write the risk tier and the load-bearing paths (auth, money, migrations, CI workflows, agent rules) **in each repository**, not in habits — moving between a sandbox and a production repo in one day otherwise carries the "green means merge" reflex across (tier-bleed).

11. **Silence means stop.** If the written scope or rules do not cover a case, the agent stops and asks; it never infers permission. Agents never edit their own constraints (rules, gates, protected-path lists) unless a human asks in that session. An undecided **product value** is different from a missing permission: when it does not change the design, pricing, security, data handling or the API contract, the agent may propose a value, build against it and record the assumption, provided the merge is then held for a human (rule 14), so nothing ships on a guess and nothing stops for one. A value that does touch those areas is asked first, as the product's AGENTS rules say. Decisions that cannot be undone (identity, authentication or who may act as whom; migrating or deleting stored data) stop before any work. An answered question moves to DECISIONS and is never asked again.

12. **Discovery and repair are separate runs.** Triage classifies without coding; a monitoring sweep files findings without fixing them (cap the number filed, say how many were dropped, search for duplicates first). A bad classification then costs one human read, not a wide wrong diff. A defect proved while doing other work is recorded with its evidence and decided separately, in one of five ways: **file** it, **add** new evidence to the open item that covers it, **wait** when it lives in a change that has not merged, **drop** it with a one-line reason, or **ask**. Recheck the claim on the current default branch first, since it may already be fixed. Small untidiness in one area shares one cleanup item; anything a user can notice gets its own (method: Archon's [discoveries policy](https://github.com/coleam00/Archon/blob/50d670c6ca1c8fe431aeef0dab83681f20728f03/.archon/workflows/sdlc/.shared/policy/discoveries.md), MIT, checked 2026-12-22).

13. **Hooks are a guardrail; branch protection is the boundary.** Local hooks that block `merge` / force-push catch common shell paths only; hosted tools and APIs route around them. The enforced "no agent merges without review" lives in repository rules (branch protection / rulesets) with no agent bypass. Account-level agent setup (cloud environment, network allowlist, scheduled-run prompts) cannot be committed: record it in a versioned doc so it is reproducible. Check the hosting plan first: GitHub lists protected branches for private repositories under its paid plans (Pro, Team and Enterprise), not Free ([GitHub's plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans), checked 2026-12-21). Where the boundary cannot be enforced, say so in that doc. Without protection, any write access can push straight to the default branch. Agents then work from a fork or with a credential that cannot write to the repository, and a human merges. If the owner keeps agent write access anyway, record it as an accepted risk. List the required checks in the repository too, because a merge tool cannot read them from protection that does not exist.

14. **Record a hold where the merge tool looks.** When a gate decides a merge must wait, it sets something every merger reads (a label, a failing required check, a draft pull request), never only a comment. Automation reads states: a hold written as prose was merged within a minute while its own comment explained why it should wait. A held item gets its own line in status reports, because nothing about it looks broken. Governance files (rules, mission, gates, holdout scenarios, hook settings) are protected paths: a change that touches one is held for the owner even after review passes, since review does not reliably notice an agent editing what governs it.

## The owner's queue (only what needs a person)

Rule 9 caps how many decisions wait on a person. This section keeps that list worth reading, whether it lives in a chat summary, a tracker filter or a dashboard.

1. **An entry belongs only if a person's answer moves the work.** Two kinds qualify: a choice nobody else may make, and stopped work that one approval restarts. Failures an agent can fix go in a separate list. When failures shared the queue on one live factory, the screen claimed 23 waiting items and only two were real.
2. **Write each entry as a ready decision:** what happened and since when, in plain words; the options with the recommended one first and what each leads to; room for a different answer. For a choice rule 11 lets the agent assume, add what happens if nobody replies, and by when. A choice that must wait says so and never carries a default.
3. **Group failures by cause and name the kind:** passing fault, environment, configuration, input or code. Thirty runs broken by one expired credential are one problem. "Unknown" is a gap in the classifier to fix.
4. **Entries close themselves** when the item closes, or when a later run removes the very problem they describe. A green run never closes a question that waits for a person's approval. An entry with nothing left to do offers no action.
5. **One set of counts.** The badge, the headline and the daily summary read the same list, so they never disagree.
6. **An action sent from the queue is reversible or confirmed,** goes through the same command an operator would use, and is recorded with who, what, when and the result.

## Judge each change to the line itself

A new gate, model, prompt or route is an experiment on the factory. Without a prediction, every change looks like an improvement.

- **Predict before merging it.** The commit or DECISIONS row says what should change, which measure shows it, in which direction, and after how many work items.
- **Record which version of the line handled each item** (rules, prompts, model pins), or before and after cannot be separated.
- **Close it with a verdict:** helped, hurt or inconclusive, in one sentence with the numbers. "Hurt" is reverted, unless the change closed a safety hole; then keep it and make it cheaper.
- **Show the sample beside every number,** and be able to list the items behind it. With only a handful of items on either side (set the floor in advance, for example 10), write "too few to compare".
- **Never add up different products.** A game and a payments service do not share a cost per merge.

## Constraint tuning (tighten fast, loosen on evidence)

Constraints set once become a permanent tax or a permanent hole. Review them on a cadence (monthly, and after any escaped defect):

- **Tighten immediately** when a defect escaped past a check you trusted — name the check and what it missed (that is also a lesson with a Prevention, [`06-LESSONS.md`](../06-LESSONS.md)).
- **A repeated reviewer catch becomes a deterministic check.** If review flags the same class of problem again and again, write the lint rule, test or CI step; a gate cannot be talked out of its verdict. Before it gates, run it on a labelled set of known-good and known-bad cases and record its false-positive rate and recall: a check that flags clean work trains everyone to ignore it ([sculta's critic measurement](https://github.com/wrong-nebula/sculta/blob/main/contribute/craftsmanship.md), checked 2026-12-21).
- **Loosen only on a named run of evidence** ("23 dependency bumps over 6 weeks, zero escapes, zero human fixes") recorded in DECISIONS — never on anecdote or throughput pressure.
- **Never loosen:** the human merge decision, load-bearing-path protection, the existing-test rule, and author ≠ judge.
- End each review with the honest question: is the line producing work worth the review attention it consumes? If green PRs pile up unread, produce less.

## Five factory components (Mastra shape → ours)

| Component | Ours |
|-----------|------|
| Input sources | Jira/Notion/Sentry/CI/owner cues |
| Agents / seats | `STUDIO_ORG` + day agent |
| Tools | Repo tools, tests, MCP — least privilege |
| Feedback loops | `08` closeout order; CI phases `09` |
| Outputs | PRs, evidence, day summary, Pareto + handoff, traces/logs when configured |

## Forbid

| Do not | Why |
|--------|-----|
| Vendor Mastra/Warp/eve as product constitution | Second OS; fights forever-generic factory |
| Builder self-approves Done without CI/independent review | Capture; factory without a line |
| Skip triage into a High-risk money/PII change | Silent wrong build |
| Infinite revision loops | Cost + context overflow |
| Keep producing PRs while the human review queue is over its cap | Unread green diffs get merged on trust |
| Parallel agents on the same Story/day | Breaks atomic checkout |
| Claim “factory Done” when FEATURE Outcome is unmet | PR ≠ outcome |

## Day pipeline placement

At day start (`08`): goal + seat + checkout **and** name the factory stage you are in (usually triage→build for a scoped day; plan gate when Standard+/High risk). Closeout **is** stages 6–8. Judgment pairs with [`studio-company.md`](studio-company.md), [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md), [`09-CI-CD.md`](../09-CI-CD.md), SF-08 proportional depth.

## Related homes

- Seats: [`studio-company.md`](studio-company.md) · template `STUDIO_ORG.md`

- Day loop: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md)

- Feature depth: [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md)

- Excellence: [`EXCELLENCE.md`](../EXCELLENCE.md)

## Factory.com absorb (judgment only — 2026-11-25)

Patterns from [Factory’s Software Factory](https://factory.com/product/software-factory). **Do not** vendor Droids, Factory SaaS, or their cookbooks as AGENTS / day SoT. Keep Jira/Notion/GitHub + this factory’s day closeout.

### 1. Layers of a software factory (map to ours)

| Their layer | Portable meaning | Our home |
|-------------|------------------|----------|
| **Agents & orchestration** | Single seat → multi-step missions; optional scheduled automations | `08` day seat · [`delegation.md`](delegation.md) · CI recipes below |
| **Entry / triage** | Signals become owned goals; nothing starts mid-build | Intake + triage stages above · tracker / Notion must-finish |
| **Quality gates** | Automated validation; humans own judgment | CI `09` · CodeRabbit · [`verification-engineering.md`](verification-engineering.md) · [`human-code-review.md`](human-code-review.md) |
| **Ops & knowledge** | After merge: incidents, docs freshness, rollouts, outcome measurement | Product DEPLOYMENT / SECURITY · [`playbook-freshness.md`](playbook-freshness.md) · metrics below |
| **Foundation** | Model choice, where agents run, governance | [`ai-engineering.md`](ai-engineering.md) · product `docs/AI.md` · SECURITY · Candor |

### 2. Model routing (not one model forever)

No single model wins every axis. **Route the task** (plan vs codegen vs review vs security skim) to the tool/model that fits; adopt new models without rewriting the day pipeline. Pins and evals still live in product `docs/AI.md` + [`ai-engineering.md`](ai-engineering.md). Floating “whatever is newest” without a pin is a reliability bug.

### 3. Outcome metrics (measure delivered work, not tokens)

Lines, tokens, and “PRs opened” do not prove the factory works. Prefer product-level outcome signals when the team measures (record the **practice**, not vanity dashboards):

| Metric | Question |
|--------|----------|
| **Cycle time** | Signal → production (or → Done for the current phase) |
| **Autonomy ratio** | Share of merged work that needed no mid-flight human rewrite (honest; include review gates) |
| **Incident MTTR** | Alert → deployed fix (when ops exist) |
| **Code shelf life** | How long shipped code stays untouched (stability, not “never change”) |
| **Cost / merged PR** | Model+tool spend ÷ PRs that actually merged with green CI |

Use these in day/weekly review only when numbers exist. Do **not** invent fake case-study numbers in this factory.

**When a number gets worse, find the place before the cure:**

- **Time.** Lay out the steps of the last few work items with the times that git, the pull requests and CI already hold, and the tracker or the request for the start (asked, started, first commit, pull request opened, verdict, merge, deployed), and write the waits between them; rough numbers are enough, and a time that nobody recorded is "unknown", not zero. Improve the wait that holds back the goal most, one change at a time. Do not assume it is review: manual pipeline steps, security checks and deploy approvals queue as well (method: DORA, [value stream mapping](https://dora.dev/guides/value-stream-management/), checked 2026-12-29).
- **Cost.** Put each expense beside its work item, step and model, then separate three causes that need different cures: an expensive model, many attempts, and much context per attempt. Failed attempts belong to the item they were made for. Work that never merged gets its own line.
- **Another model for a costly step** is an experiment on the line (§ Judge each change to the line itself). Give both models the same work and compare the cost of an **accepted** result, corrections included; the price per token and a vendor's savings figure do not answer that.

These are delivery metrics. They say the line runs well, not that the product is right: features shipped and story points are **outputs**. Product success is the **outcome** a feature was meant to move (activation, retention, task success), tracked as a rate or cohort over time — a total that only ever grows ("users signed up") is a vanity metric (Melissa Perri, *Escaping the Build Trap*). Feature outcomes live in [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md) (Outcome Achieved); the [`company/product-manager/`](../company/product-manager/README.md) playbook owns them.

### 4. Trust before autonomy

Autonomy scales only with control:

- Least privilege; **secrets never in agent context** when avoidable
- Risk tiers per repo/change; validation gates before merge
- Command / tool allowlists where the harness supports them
- Auditable actions (PR, CI logs, tracker comments) — narrative “agent said Done” is not an audit trail
- Roll out readiness first (Phase A CI before Phase B/C CD — [`09-CI-CD.md`](../09-CI-CD.md))

### 5. Scheduled recipes (optional automations)

Factory lists recurring jobs (PR review bots, docs sync, lint autofix, license headers, matrix tests). Portable rule: **automate only what already has a clear gate and a human owner for exceptions**. Prefer GitHub Actions / existing CI over a second agent OS. Never let a nightly bot merge without the same independent review bar as a human day.

### Forbid (Factory.com-specific)

| Don’t | Do |
|-------|-----|
| Require Factory / Droids / AutoWiki as product SoT | Keep stages + seats + CI you already run |
| Paste vendor case-study numbers into README as if they were ours | Measure *your* cycle time / MTTR when you have data |
| Swap model pins mid-day without eval | Route + pin + golden eval ([`ai-engineering.md`](ai-engineering.md)) |
| Skip human judgment because “full SDLC agent” | Quality gates stay author≠judge |
