# Judgment — verification engineering (prove AI-written change), debugging and TDD

Absorb **verification engineering** as **judgment only**: the craft of building **checks, environments, and evidence** so an agent-produced change is trustworthy before Done — not reading every line by hand, and not accepting “the agent said it works.”

**Name collision:** in chip design, “verification engineer” often means hardware design verification (SystemVerilog / UVM). This file is about **software / AI-coding-agent** verification. Do **not** vendor LightSprint, Simulithic, or any one product’s sandbox UI into the factory.

**When this applies:** every implementation day that ships code (or non-trivial tests). Doc-only days: mark **N/A** for runtime layers; still keep honest evidence for doc claims when they affect delivery.

## Problem this prevents

Agents write faster than humans can line-review. Teams then either (a) become the bottleneck reading every diff, or (b) merge on hope. A green unit test can still miss the agreed criterion (login button clicks, session never created). Builder-written tests alone are an **activity**, not independent proof. “Completion without evidence” is the failure mode.

**Target:** every must-finish checkbox maps to **objective evidence** against **pre-stated criteria**; independent checks (CI / review) judge the builder; residual uncertainty is named; humans own validation of whether the ask was right.

## Testing vs verification vs validation

| Word | Question | In this factory |
|------|----------|------------------|
| **Testing** | Did the checks we built pass? | Unit/integration/E2E runs, lint/types |
| **Verification** | Does the change meet the **agreed criteria**? | Acceptance ↔ evidence map; FEATURE verification matrix; day gates |
| **Validation** | Do those criteria solve the **real** problem? | Owner / Outcome Achieved — not the agent’s call alone |

A passing test without a criterion cell is incomplete verification. Outcome Achieved stays separate from Done ([`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md)).

## Principles (day-usable)

1. **Specify success before (or with) the ask** — must-finish / acceptance criteria are specific enough that a check can confirm them.
2. **Separate author and judge** — the builder agent does not sole-certify Done. CI and a reviewer other than the builder (a human, a separate agent session or an AI PR reviewer such as CodeRabbit) are the judge plane; the builder's own human code-review pass comes first and never replaces them ([`software-factory.md`](software-factory.md) independent review).
3. **Prefer deterministic checks before model opinion** — failing/passing tests and CI beat “another model said LGTM.”
4. **Verify in a running environment when the surface needs it** — local HTTP / browser / staging smoke by phase ([`api-readiness.md`](api-readiness.md), product TESTING docs). Isolated unit-only is not enough for auth, money, or user journeys.
5. **Save evidence of execution** — CI run links, command outputs, contract IDs, screenshots/recordings when UI — bound to the commit under review.
6. **Match depth to risk** — copy fix ≠ migration; FEATURE Lightweight / Standard / Comprehensive + day gates (DSA, API, SEO, booking, compliance).
7. **No self-certification** — builder-authored tests may support a cell; they do not **alone** close high-stakes criteria. Protected CI + independent review required for Done on code days.
8. **Name residual uncertainty** — what was not verified stays explicit (N/A with reason, or open follow-up) — never silent.

## Verification layers (fast → slow)

Use the cheapest layer that answers the criterion; escalate for risk:

| Layer | Examples in this method |
|-------|-------------------------|
| Static | Lint, format, types, secret scan |
| Automated tests | Unit / integration / contract per TESTING docs |
| Running app / API | Local HTTP proof, E2E, staging smoke (phase B/C) |
| Independent mechanical review | The product's AI PR reviewer, if any (for example CodeRabbit Free CLI/IDE) |
| Senior human bar | [`human-code-review.md`](human-code-review.md) |
| Domain gates | API readiness, cross-surface, SEO+GEO, booking, compliance |
| Human merge / validation | Owner approval of criteria and consequential release |

Fast layers should run while building so the agent can self-correct. Slow layers run before claiming Done / before merge.

**Budget the verification.** Fast checks while shaping the change; the full suite at the PR boundary and after the last material fix; mutation, deep security or broad E2E only where the risk warrants them (or on a separate cadence). A two-minute doc fix and an auth migration do not pay the same verification cost; a reviewer re-running an eight-minute suite on ten tiny PRs is 80 minutes of nothing learned.

## Debugging intermittent failures

1. **Define the symptom.** Save a redacted input, expected result, observed failure signature and repeatable command. A setup failure does not count as reproduction. If the symptom stays elusive, report what was tried and the missing observation. Keep the cause unconfirmed.
2. **Narrow the trigger.** In an isolated environment remove one input, operation or participant per run. Retain the original scenario. For intermittent failures record failures per attempt, seed, timing and concurrency. Compare equal workloads before and after. Zero failures in a short run cannot prove a race is gone.
3. **Distinguish causes.** Predict different observations for competing explanations before adding a probe. For a duplicate receipt, count submissions and committed records for one synthetic request ID. Two submissions suggest replay. One submission with two records directs attention to the write path. Trace only the distinguishing event and remove temporary probes afterward.
4. **Test at the failing boundary.** A single sequential call cannot exercise two concurrent writers. Coordinate both writers at the contested operation and assert the final persisted state. Verify the fix on the reduced case and the original workload. Name any remaining coverage gap.

When using TDD, take one externally visible behavior through a failing assertion and the smallest passing change before choosing the next example. Keep the independent proof below.

Method sources checked 2026-12-19: [bug diagnosis](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/diagnosing-bugs/SKILL.md) and [test-driven development](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/tdd/SKILL.md).

## Checks the judge runs that no gate makes

1. **Prove the test tests something.** Remove the fix, keep the new test, run it: it must **fail**. A test that passes without the fix is worse than no test, because it tells the reviewer something was proven. Template: [`templates/implementation/scripts/prove-test.mjs`](../templates/implementation/scripts/prove-test.mjs) (`node scripts/prove-test.mjs <base-sha> [--test-path <test-or-fixture-dir>]... [--expect <text>] -- <focused test command>` on a clean, committed branch; it first requires the test to pass with the fix, so a broken command cannot pose as proof, then a failed assertion without it that is gone when the changed test is taken away as well, and restores the tree itself). Read the `PROOF:` reason. A test that cannot load without the fix (`test-did-not-load-without-fix`) has proved nothing: commit an empty version of the new module first (same exports, no behaviour) and pass that commit as `<base-sha>`. Proof needs a failed assertion that the script recognises; `--expect` can only ask for more, a text that this failure prints and the passing run does not. A runner whose assertions it does not recognise gives `MISCONFIGURED`, never proof: use a usual assertion library in that test. When the fix and its regression test live in the same file, a lone change is a configuration error (`MISCONFIGURED`, `reason=no-non-test-change`); another changed non-test file can instead yield `FAILED` with `reason=test-passed-without-fix` because the same-file fix is not reverted. Neither is proof — accept with reservations and do not claim proof. `--test-path` replaces default detection: whenever it is used, pass every changed test file and every changed fixture path, including those in default locations, or an unlisted path is reverted as non-test and a missing test or fixture can look like `PROVEN`. Confirm the failure without the fix comes from the removed fix, not from a missing test or fixture.
2. **Existing tests are load-bearing.** Agents rewrite assertions to match broken behavior. Any edit to a **pre-existing** test file (`git diff --stat <base>...HEAD -- <test paths>`) needs a stated reason and a human read of that hunk, even when CI is green; new test files are fine.
3. **Read the diff cold.** The judge reads the diff, the criteria and the repository — not the builder's summary — and re-runs the gates itself. A result that differs from the one the builder pasted is an automatic rejection.
4. **Check scope and the criterion literally.** Files beyond the plan, unrelated cleanup or a dependency nobody approved is a finding; "is the stated criterion now true?" is the question, not "does this look better?". A criterion too vague to check is a planning failure: say so. Read the criterion, its expected values and its limits as they stand on the base commit (`git show <base>:<file that holds them>`), and look for edits to them in the diff of that file. Criteria that were not in git at that point are read from the brief or task that was approved before the work began. When the change that they judge also rewords them, however slightly, the new wording is a separate decision for whoever owns the requirement, and the work is judged by the old wording until that decision is made.
5. **Reject when uncertain.** A rejection costs one more pass; a false accept spends trust the reviewer has not earned and makes the next diff read less carefully. Green CI is necessary, never sufficient.
6. **A second, different lens for load-bearing changes.** Reviewers with different failure modes catch different defects, so add a critic that argues the case *against* the change — unstated assumptions, one-caller abstractions, behavior change the suite never covered, orphaned code, blast radius, "would a stranger understand this in six months?". The critic does not re-run gates or argue style, and says "no objection" in one line when that is true.

Report the judge's result as a short fixed block (verdict accepted / accepted-with-reservations / rejected · gates as produced · test proves fix yes/no · existing tests modified · scope · criterion met · must-fix list) so it cannot be paraphrased into a softer one.

## Independent acceptance scenarios

When a rule spans several tasks, have a reviewer derive a scenario directly from the requirement before implementation. Share the rule with the builder. To keep the exact case unseen (a **holdout**), restrict access to the verifier and check that the builder cannot read it through search, logs or artifacts. If isolation is unavailable, describe it as a shared regression test.

Record the rule, affected behaviors, starting state, user actions and observable result. For example, if revoking access must cover every route, open a document, revoke access from another session, then retry both the saved link and the download. Check that neither returns the document.

- Select cases by changed behavior, including indirect effects. Run uncertain cases and keep all required gates. Run the full set on the default branch to catch gaps in selection.
- For each pass, verify that the current run produced evidence for that case and revision and that it shows the expected result. A stale screenshot or a successful command with zero matching cases leaves the criterion unverified. Keep sensitive evidence restricted and report the observed discrepancy to the builder.

Method sources checked 2026-12-20 — [scenario design](https://github.com/coleam00/ai-software-factory/blob/3c696c853f519da20459e91fc52c1112c5d262f8/template/.factory/holdout/HOLDOUT.md) and [selection and evidence decisions](https://github.com/coleam00/ai-software-factory/blob/3c696c853f519da20459e91fc52c1112c5d262f8/DECISIONS.md).

## Calibrate the running-app check

An end-to-end check that has never been seen to fail proves nothing. Before its verdict gates a merge:

1. **Bind evidence to the build.** The app reports the revision it runs (a health or version endpoint returning the commit or candidate ID). The check confirms that revision before asserting anything, and starts each attempt from fresh state, so a stale server or leftover data cannot pass for the candidate.
2. **Calibrate three ways.** Run the check against the candidate build as delivered (must pass), against the same build with a deliberate fault in the behavior it covers (must fail) and against a server reporting the wrong revision (must be inconclusive, never pass).
3. **Assert user value.** Drive real transitions through the public surface and assert the exact value a user should see. A presence-only check never stands alone: "the page loads" passes against an empty body forever. Zero or empty is a valid expectation only when the test proves where it came from: the journey caused it (deleting the last item leaves a count of zero), or the test set up a known starting state and is checking the empty-state behaviour itself (a new user sees the empty notifications message). Never seed the final state directly.
4. **Journeys describe what the product does today.** A required journey added before its behavior exists turns the default branch red and fails every unrelated change until the behavior lands. New behavior adds its journey in the change that delivers it. A product that starts from a requirements document is the exception: its first task is the smallest runnable path (start command, health and revision endpoints, tests, CI), and that path is its gate. Each product journey joins the gate in the change that delivers its behavior.
5. **Record which layer caught each planted defect.** Checks stop at the first failure, so when unit tests catch every planted defect the later layers stay unproven. Aim at least one defect at each layer, make it one the earlier layers cannot see (a wrong status code is caught by a unit test, a style that no longer follows the state is not), confirm in the report that the intended layer caught it, write down a layer no defect can reach (for example no browser check exists) instead of claiming coverage.
6. **Plant faults of different kinds.** Useful logic faults: a reversed comparison, a counter that never moves, a constant answer, an error path that reports success, a save that never happens, a limit off by one. Useful screen faults: a color that ignores the state, an element that should have disappeared, a size fixed by hand. A fault that escapes usually exposes a loose assertion, such as "a table exists" on a page that has three.
7. **Separate the verdict from the conditions.** A timing taken on a busy machine is inconclusive: rerun it when the machine is quiet, never relax the limit. A real defect the change did not cause becomes its own tracked item with its evidence and does not fail this change; required gates on the default branch still apply.
8. **Hold floors on counts a human controls.** A minimum number of journeys or scenarios is stable; the number of assertions an agent-driven run makes varies on unchanged code, and a floor raised to the most thorough run fails every ordinary one after it.

Sources checked 2026-12-21 — [coleam00/ai-software-factory](https://github.com/coleam00/ai-software-factory) (MIT): [runtime evidence policy](https://github.com/coleam00/ai-software-factory/blob/main/template/factory/WORKFLOW_POLICY.md), [setup guidance](https://github.com/coleam00/ai-software-factory/blob/main/README.md) and [incident log](https://github.com/coleam00/ai-software-factory/blob/main/docs/incidents.md). Judgment only; its Archon workflows and installer are not vendored. Points 5 to 7 also draw on general ideas from [factory-mission-control](https://github.com/coleam00/factory-mission-control/tree/3b859e4f7a3da914e8ad57becb6385388e4903ba) (public, no licence, checked 2026-12-22; original wording, nothing reused).

## Fail closed

- **A required check that cannot run is red, not skipped.** A missing test script, absent tool or unset command must fail the gate (`MISCONFIGURED`), never pass quietly. Optional skips stay visible in the output for the human to judge. Example: a CI step guarded until a file exists is fine only while that file is genuinely optional; once the product ships it, the guard goes.
- **Quote the verdict, never paraphrase it.** Copy the gate's own final line (or the CI run link) into the PR or day summary; do not report a result that contradicts it. First check that the line comes from this run: the log's commit, folder and time. The state of something others change (a tracker card, another repository's branch) is read again right before it is written down, and the text names the commit or the time it describes.
- **A green run is not a done task.** Scheduled or cloud agent runs report "exited without an infrastructure error", not "the task worked". Each unattended run leaves its own record of what it checked, what it found clean and why it stopped — silence must be distinguishable from "did not run".
- **Never silently truncate.** A sweep or triage that capped its input says how many items it skipped.
- **Treat "nothing found" as unknown until proven.** A lookup that returns nothing, blank fields or zero matches means "unknown" unless the lookup itself shows it was complete and matched on a field the source fills (a query that succeeded against the right key may confirm a deletion). A liveness check that matches running jobs on a field the source leaves blank concludes every job is dead, and the cleanup that follows acts on a false premise. Treat empty as its own result: fail, retry or ask.
- **Check the artifact, not a description of it.** A checker fed a hand-kept list, a recorded outline or a summary passes when that description shrinks, and whoever wants a green run can shrink it. Read the input from the artifact itself. Where that is impossible, compare the two and fail when the description covers clearly less than what ships. A report of zero findings names what it did not look at.
- **Prove each check is still wired.** Testing that a checker works does not show it still runs. Assert separately that every required check exists, that the pipeline calls it and that its settings are present and valid for that check (an empty list can be valid when it is the strictest setting, such as an allowlist that admits nothing). A missing or invalid setting fails; it never falls back to an empty default, which prints a pass on the hole it was meant to close. Deleting a gate step must turn something red.
- **No default borrowed from another stack.** A template command for a different language can pass while checking nothing: a Python compile step in a JavaScript repository compiles zero files and exits 0. Replace a default that does not match the detected stack with this stack's command. A required check left without one is `MISCONFIGURED`; only an optional check is reported as skipped.

## Migrations: name the oracle first

A migration can compile, typecheck, pass every existing test and still behave differently, because the tests never covered what changed. Before migrating, answer **what proves old and new behave the same?** Then slice in this order: (1) build on the current stack, (2) typecheck, (3) pin current behavior with characterization / golden-master tests, (4) only then migrate, wide and fast, against that oracle. If no oracle can be named, the migration is not ready. For a rewrite or performance change the oracle can be differential: run the old and new builds over every input corpus the repository holds and compare each result field by field, including byte-identical output where the format is meant to be deterministic ([sculta parity check](https://github.com/wrong-nebula/sculta/blob/main/bench/README.md), checked 2026-12-21). Build the verification budget first; it is what buys the autonomy.

## Day workflow hook

1. **Start** — for each must-finish item, know the success criterion (Story AC, feature file, or explicit day checkbox).
2. **Build** — implement; keep a mental **criterion → evidence** map (FEATURE matrix when a feature file exists).
3. **Before PR** — run the same local checks CI will run; fill evidence cells; mark every gap that is still open as Failed.
4. **Closeout** — CI green → human code-review + AI PR reviewer if used → merge → verify on default branch → CD/smoke when configured. Day summary cites verification evidence (links), not “tests passed” alone.
5. **Never** mark tracker/day Done on builder narrative without the judge-plane gates above.

## How this relates to existing homes

Time-dependent reminders/ladders: injectable clock craft lives in [`ai-engineering.md`](ai-engineering.md) § Injectable clock.

| Home | Role |
|------|------|
| [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md) | Verification matrix, DoD ≠ Released ≠ Outcome |
| [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) | Calendar proof + closeout order |
| [`09-CI-CD.md`](../09-CI-CD.md) | Deterministic CI/CD phases |
| [`software-factory.md`](software-factory.md) | Builder vs independent review on the line |
| [`enterprise-system-design.md`](enterprise-system-design.md) | Boundary questions when verification-dominant / High-risk |
| [`human-code-review.md`](human-code-review.md) | Senior readability / modern syntax bar |
| [`diff-guards.md`](diff-guards.md) | Reactive second pass: AI failure modes, test bloat, docs-as-claims |
| Product TESTING / TestSprite docs | Owner-split test ownership; optional live-app agents |

## Anti-patterns

| Do not | Why |
|--------|-----|
| “Agent said Done” / chat claim without CI+evidence | Completion without evidence |
| Only builder-written tests for auth/money/PII | Self-certification |
| Treat CodeRabbit as replacing CI or criteria map | Mechanical assist ≠ contract proof |
| Vendor one verification SaaS into every product | Judgment only; pick tools per product |
| Chip-design UVM ceremony on a web SaaS day | Wrong domain |
| Skip human merge for consequential changes to “go faster” | Principle 6–8 |

## Professional bar (checklist)

- [ ] Success criteria known before claiming the slice Done
- [ ] Each critical criterion has an evidence link (or honest Failed / N/A)
- [ ] Deterministic CI (and required local checks) green on the commit
- [ ] Independent review ran (a reviewer other than the builder), after the builder's own human-bar pass
- [ ] New tests proven to fail without the fix (or reservation stated); edits to existing tests read by a human
- [ ] No required check skipped; verdict quoted, not paraphrased
- [ ] Running-environment proof when the surface requires it
- [ ] Residual gaps named; Outcome left to validation when appropriate

## Related

- Generated/changed **tests**: also run [`diff-guards.md`](diff-guards.md) § Test rules before merge.

## Related homes

- Method: `04` · `08` · `09` · agent-skills “evidence over hope”
- Factory: [`software-factory.md`](software-factory.md) · studio seats
- Sources distilled (not dependencies): LightSprint / Simulithic explainers; independent-assurance / harness literature on evidence-bound completion; [addyosmani/factory](https://github.com/addyosmani/factory) (MIT — negative-test proof, fail-closed gates, cold verifier, critic lens, migration oracle; judgment only, its installer and routines are not vendored)
