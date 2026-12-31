# Judgment — Adversarial PR review (debate + babysit loop)

**Last checked:** 2026-12-05.

Raise independent-review quality with a **two-model debate** (find → challenge → final call) and a disciplined **babysit loop** (verify → fix blockers → publish → reply → resolve). Map onto the day pipeline and existing AI PR reviewer / failover — do **not** require a third-party skills install as a second review product.

Absorbs craft from [amElnagdy/review-skills](https://github.com/amElnagdy/review-skills) (MIT: `debate-review`, `babysit-pr`), checked 2026-12-05. Optional local use of those skills is fine; this guide is the forever-generic SoT inside the factory.

## Problem this prevents

- One model (or one bot) reviews alone and ships confident false positives or missed bugs.
- Reviewers run inside a PR checkout that can execute hooks / MCP from the branch.
- Agents “fix” findings they have not verified, or reply “fixed” before the remote carries the commit.
- Half-answered review threads bury a real P1 under nits from earlier rounds.
- Severity badges are trusted without consequence checks.

## When to open this guide

- Closeout needs stronger independent review than a single AI pass (high stakes, contested design, or owner asks for adversarial review).
- Working a PR through bot/reviewer rounds until threads are closed with evidence.
- Designing product review instructions or optional debate/babysit tooling.

Pairs with [`human-code-review.md`](human-code-review.md) (builder senior bar), [`review-failover.md`](review-failover.md) / SF-44 (never idle-wait), [`verification-engineering.md`](verification-engineering.md) (author ≠ judge).

## Debate pattern (two independent reviewers)

1. **Main reviewer** reads the diff (and a **spec** when available — linked issue, or an explicit requirements file) and proposes findings with concrete triggers and wrong results.
2. **Debate reviewer** (a **different** model/implementer) tries to refute, downgrade, or add findings. A refute must point at code that makes the claim impossible — not vibe disagreement.
3. **Main reviewer** makes the final call. Surviving findings are **agreed**; findings kept against a refute are **contested** (post both sides’ reasoning). Contested is not “weaker” — verify it the same way.
4. **Precision over volume.** Prefer blocking bugs with a concrete trigger, and quoted spec/standards violations. Drop below a confidence floor before posting.
5. **Levels (consequence):** P0 = blocking security; P1 = other blocking; P2 = non-blocking. Prefer consequence over the badge the bot attached.
6. **One review per head SHA.** Idempotent: do not re-post an unchanged head; re-run only after a new push or an explicit force.
7. **Read-only reviewers.** Reviewers must not edit the tree, approve, or request-changes on the author’s behalf unless the product’s review policy says otherwise. Prefer separate lanes/models so they do not share blind spots.
8. **Sanitize disposable checkouts.** After computing the diff, strip project agent config from the **reviewer** workspace (`.claude`, `.codex`, `.cursor`, `.opencode`, `opencode.json`, `.mcp.json`, and similar) so a PR cannot run hooks or start MCP servers on the reviewer machine. The commit diff may still list those paths. Never sanitize the author’s working tree for a local preview.

## Babysit loop (work the rounds)

### Three hard rules

| Rule | Meaning |
|------|---------|
| **Verify before you believe** | Every finding is a claim against the code (and tests). Bots are often right and often confidently wrong. |
| **Every thread gets an answer** | Fixed, rejected, or deferred only counts after a written reply **in that thread** and resolve. Silence reads as ignored. |
| **Publish before you answer** | A “fixed” reply is true only after the remote branch carries the fix. Push once per round when possible. Rejections need no push. |

### Harvest both surfaces

Findings arrive on **inline threads** and **top-level review bodies**. Reading only one misses half. Diff against the previous round’s harvest; treat `outdated` threads as “re-check current code,” not auto-fixed.

- Never trust a filtered count without its unfiltered twin (broken filters fail empty).
- Never narrate an object you did not fetch.
- Trust “reviewed this push” only from a field that names a SHA. If the forge cannot say, report coverage unknown — do not guess.

### Classify by real impact

**Blocking:** real bug/edge, security/authz/integrity/data-loss, contract/acceptance violation, migration/schema hazard, failing/flaky check. Ambiguous → hold as blocking until demoted with evidence.

**Non-blocking:** naming, structure, docs, style, micro-perf, “consider extracting.”

### Fix and close

1. Reproduce blockers where practical (fail before / pass after).
2. One consolidated push per round; run the repo’s own gate first.
3. Then reply with evidence and resolve: confirmed (+ fix SHA), rejected (+ code/test proof), deferred (+ tracking link).
4. Attribute agent replies clearly (model writing on behalf of the account owner) so humans are never mistaken for bots.
5. Unavailable reviewers never block acting on ones that did post — disclose the gap; do not call the PR clean.

**Report two verdicts for the same base and head.** For requirements, link each acceptance criterion to observed behavior and call out missing scenarios. For engineering standards, identify the applicable rule and the evidence of compliance or violation. A clean implementation can enforce the wrong expiry date. Correct expiry can still leak sensitive data in logs. Mark missing evidence as unverified on the affected side and apply the merge gate below. [Review method](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/code-review/SKILL.md), checked 2026-12-19.

## Merge gate (judgment)

Before merge: CI green · human code-review bar · blocking findings fixed or rejected with evidence · expected merge-gate reviewer has covered the **current** head SHA (or the gap is disclosed and accepted) · no silent open threads the team treats as merge-blocking. SF-44 still applies: never idle-wait on a rate-limited reviewer — fail over.

### When an agent decides the merge

Only where the project lets agents merge. Read every fact fresh, go down the list, and stop at the first row that applies.

| Fact | Decision |
|------|----------|
| The default branch is red | Merge nothing except the change that repairs it. Name the failing checks, what each points at, and what merged since it was last green |
| The approving review names another commit, or there is none | Back to review. A verdict covers one commit only |
| The change conflicts with the base | Back to the builder to bring the base in without rewriting pushed history, then review what the resolution changed |
| CI is pending | Wait. Pending is not green |
| CI is red in code the change touches or makes reachable | Back to the builder with the log lines |
| CI is red elsewhere | Rerun the failed jobs once at that commit. A second red belongs to this change until someone proves otherwise |
| An open thread describes a defect in the change | Back to the builder. Other threads are answered in place, never ignored |
| Someone must own the choice: stored data or its format, sign-in and permissions, a public contract, release or CI rules, a protected path, a change too large for one reader | Ask the owner, with a recommendation. The approval is for that commit; any new work on the change ends it |
| None of the above | Merge, pinned to the commit that was judged |

Two changes that are each green can still break together. When the base has moved since the checks ran, run the checks this repository has on the combined result before merging: for an app at least the type check and one start, for documentation its link and structure checks. Watch the default branch after the merge.

### Make the rounds converge

- Round two onward reviews what changed since the last reviewed commit, plus the earlier blocking findings. A blocking defect found late is still reported.
- Do not raise a declined finding again unless new evidence changes it.
- When several rounds each find new defects, the scope is the problem. Ask that question instead of starting another round.

Source: Archon's [merge](https://github.com/coleam00/Archon/blob/50d670c6ca1c8fe431aeef0dab83681f20728f03/.archon/workflows/sdlc/.shared/policy/merge.md) and [build](https://github.com/coleam00/Archon/blob/50d670c6ca1c8fe431aeef0dab83681f20728f03/.archon/workflows/sdlc/.shared/policy/build.md) policies (MIT, checked 2026-12-22; method only, original wording).

## Attack a plan before it is built

The cheapest place to find a wrong design is the paper. Use this for a plan whose mistakes cost money, data or trust (payments, permissions, a migration, a public contract), not for ordinary work.

1. **Two or three readers who see each other's work never,** each with another job: one *attacks* (walk each path with a crash, a timeout, a repeat and a changed order at each step), one *builds on paper* (tomorrow, alone, unable to ask: where would I have to guess? open the real code), one *uses* it (the customer, or whoever operates it). One prompt for all three gives you the same ten findings three times.
2. **The brief asks for faults, not for a verdict.** It gives the paths to read, the form of a finding (the sequence that fails, the exact new wording, how likely), what counts as critical, and permission to say "no fault found". It names the points that are settled and the ones that only an outsider can answer, so that nobody spends the round on them.
3. **Judge every finding at the source.** Right: fix it. Wrong, or a cure worse than the illness: write down why. Reviewers are sure of themselves in both cases. Keep the list of what was not taken, or the next round brings it back.
4. **Many findings, few causes.** Forty remarks that need forty new sentences are a sign of a shape that is wrong. Sort them by what makes them possible, and change that: a constraint that replaces six rules, a fact that is stored once and calculated from. A plan that grows with every round is getting worse.
5. **Let a machine look where people cannot.** Rules with dates, money or states go into a small model that plays random histories against a few sentences that must always hold. It finds in seconds what three careful readers missed.
6. **Again, until a round changes nothing that counts.** Tell the readers what changed and ask first whether it closes the old sequences, then what it opened. A score is only a thermometer: say "ready" when no open finding would harm somebody, name what waits for an outsider, and what happens until that answer comes.


## Forbid

| Do not | Why |
|--------|-----|
| Install review-skills (or any pack) as a second review constitution | Product `CODERABBIT.md` / this kit stay SoT |
| Let reviewers write code or merge | Author ≠ judge; builder fixes, reviewer challenges |
| Reply “fixed” on a local-only commit | Lies to the next reader |
| Trust badge severity over consequence | Ships false confidence |
| Poll review bots tightly for hours | SF-44 — fail over; keep quality |

## Related homes

- [`human-code-review.md`](human-code-review.md) · [`review-failover.md`](review-failover.md) · [`verification-engineering.md`](verification-engineering.md) · [`delegation.md`](delegation.md)
- Method: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) · [`09-CI-CD.md`](../09-CI-CD.md)
- Optional upstream: [amElnagdy/review-skills](https://github.com/amElnagdy/review-skills)
