# Judgment — design hill-climb (measured UI improvement)

Absorb the **design hill-climb** method as judgment. It improves a screen in rounds: independent image-capable models score screenshots against an agreed brief, the builder fixes what they find, and a change that does not win is reverted. It turns "make it look better" into a decision backed by evidence, and stops an agent from grading its own design.

**When this applies:**

- the owner or a reviewer says a screen looks wrong, cluttered or unprofessional, and one round of `critique` → `polish` ([`03-PROTOTYPE.md`](../03-PROTOTYPE.md) § Screen Workflow) has not settled it;
- a high-visibility screen (landing, pricing, sign-up, the core flow's main screen) must reach a stated bar before a launch;
- a redesign must be shown to be better, not just different;
- someone asks for a design council, a hill-climb, or an independent design review.

**When it does not apply:**

- a defect with a programmatic check: fix it and test it;
- a single named layout fix;
- a one-off mock-up;
- a screen that still fails its deterministic gates (below).

Do those first.

## Deterministic gates come before any judge

A model's opinion is never spent on what a script can prove ([`verification-engineering.md`](verification-engineering.md)). Before every scoring call the candidate passes:

- the project's fast tests and lint;
- `impeccable detect` (or the project's design linter);
- WCAG contrast;
- no horizontal scroll at the smallest supported width;
- no clipped or overlapping text in any language;
- no private data or secrets in the captures.

A capture that fails a gate is fixed, not judged.

## Set up (agree with the owner once, then freeze)

| Decide | Default |
|--------|---------|
| **Mode** | **Review**: score once and report, no edits. **Climb**: rounds of keep or revert. **Resume**: continue a saved climb from its log. Ambiguous → review first. |
| **Scope** | One screen and its states. Quote the complaint in the person's own words. List the settled decisions, which judges must not penalize. |
| **Coverage** | Judges see the states the complaint touches, at 390 and 1440 px, in each shipped direction. The full matrix (390, 768 and 1440 px, 200 % zoom, every language and theme, empty, loading, error and success) runs through the deterministic gates, not the judges. Held fixed for the whole climb. |
| **Criteria** | Three to five, specific to the screen, each with a one-line definition of success. Every judge also gives an overall score and a one-sentence verdict. |
| **References** | Optional: one to three best-in-class screens, scored on the same rubric. |
| **Council** | One to three independent judges that can read images, from a model family other than the builder's. Three judges from different makers is best. With none available, use manual human judges or stop. Never use self-scoring. |
| **Budget** | At most four rounds. Name the cost in calls: three judges cost six calls for the baseline and six per round, plus retries, survivor checks and one call per judge per reference. Zero new paid spend unless the owner approves it. |
| **Consent** | Screenshots go to outside services only with the owner's approval, and never with real personal data. |

## Capture and baseline

- Capture each agreed state reproducibly with the project's browser tooling or Playwright ([`playwright-e2e.md`](playwright-e2e.md)). Use the same paths every round, and add a neutral `manifest.json` listing state, language, theme and viewport. Leave no version clues (timestamps, build ids, file names) in the images or the manifest.
- Inspect every image yourself before sending it.
- Score the identical baseline **twice**. The noise is the largest score movement between the two runs, with a minimum of 1. A change smaller than the noise is not evidence.
- Changing the council, the criteria, the coverage or the brief invalidates comparisons: rescore the last kept screen twice in a fresh folder.

## One round

1. Pick the fix from findings that several judges share, then high-severity ones. Removing an element is a valid fix, but judges tend to reward removal, so removing content or a feature the product needs requires the owner's yes.
2. Make it as an independently reversible change (one commit per fix where commits are authorized), recapture, and pass the deterministic gates.
3. Score the candidate, and run a **blind A/B comparison** against the last kept capture: judges are not told which version is newer, and never see other votes, the target bar or the builder's reasoning.
4. **Keep** only if a strict majority of the full council prefers the candidate **and** no judge's score on any criterion drops by more than the noise. A tie fails.
5. **Otherwise revert.** If clearly separable fixes might win alone, recapture and judge them once more against the same kept capture. Keep them only if they pass both checks in step 4. If attribution is unclear or the retry loses, revert the whole round. The retry counts as part of this round. Never patch a losing change forward.
6. A missing or malformed judge reply leaves the round **pending**: it is not counted as a loss, and it is never filled by the builder. A pending round counts toward neither the pause nor the round cap until it is decided.

## Stop, pause, finish

- **Stop** when every judge scores the last kept screen 9 or more overall with no high-severity finding, and at least as well as each reference. Also stop when the round cap or the budget is reached.
- **Pause** after two consecutive rounds with nothing kept, even in an autonomous run. Report both losses and a different next approach, then wait for the owner.
- **Finish:**
  - Verify the changed behavior in a real browser: keyboard and focus, hover and dismissal, zoom and resize, right-to-left, and slow or failed loads.
  - Run the slow checks once on the final version: the full suite and the end-to-end tests.
  - Revert any change a round rejected that is still in the tree; keep later fixes (reported as unverified below) and leave unrelated work untouched.
  - Show the owner a before/after change sheet.
  - A visual change made after the last judged round is reported as unverified.

## Briefs and report

- **Scoring brief:**
  - The product in two or three sentences, the complaint, the evidence layout and the settled decisions.
  - Scale, judged per criterion: **10** the judge cannot point to any specific flaw; **8–9** only small refinements remain; **5–7** an attentive first-time user would notice the problem; **2–4** the problem stops the screen doing its job; **0–1** the criterion is missed almost everywhere. A score under 10 must point to at least one finding.
  - The judge replies with a single JSON object: an overall `verdict` sentence; `scores` keyed by criterion, plus `overall`; a `findings` list whose items carry `criterion`, `severity`, `evidence` (a screenshot path or crop), `defect` and `fix`; and a short list of `strengths`.
  - The judge reads files only, and edits and runs nothing.
- **Comparison brief:** folders `A` and `B`, newer unknown. For each criterion and overall, the judge answers `A`, `B` or `same`, gives a one-line why, and lists regressions with their evidence.
- **Report:**
  - Lead with each judge's verdict, then one table row per judge (the criteria and overall).
  - Then the noise, the change since the last kept round, the blind vote counts and the decision (kept, reverted or pending).
  - Then the commits kept or reverted, the open findings and the next step.
- Keep round evidence (`.hillclimb/`) out of version control. Record the council, noise, budget, kept round and commits in its `rounds.md`, so a different agent can resume.

## Forbid

| Do not | Why |
|--------|-----|
| Score or break a tie with the builder's own model | The author is never the judge |
| Keep a change on a majority alone while a score fell past the noise | Wins on one axis hide regressions on another |
| Change the rubric, council or coverage mid-climb without a fresh double baseline | Scores stop being comparable |
| Climb a screen that fails tests, accessibility or layout gates | Opinions on broken UI waste rounds |
| Send screenshots with real personal data to an outside model | Privacy before polish |
| Keep climbing after two lost rounds without the owner | A stuck climb needs a new idea, not more rounds |

## Sources (method, credited)

- [amElnagdy/design-hillclimb](https://github.com/amElnagdy/design-hillclimb) (MIT, checked 2026-12-24; method only, the scale and reply shape above are written independently): a council of models, a double baseline with a noise floor, a blind A/B keep-or-revert rule, pausing after two lost rounds, and a behavior pass.
- [jernejk/jkstack `skills/design-hill-climb`](https://github.com/jernejk/jkstack/blob/main/skills/design-hill-climb/SKILL.md) (MIT, checked 2026-12-24): deterministic gates before review, reference screens, a stop bar of 9 with a four-round cap, zero paid spend by default, and the "reviewers reward removal" warning.
- [doublesharp/dsstack `skills/ds-ux`](https://github.com/doublesharp/dsstack/blob/HEAD/skills/ds-ux/SKILL.md) (MIT, checked 2026-12-24): a fixed viewport and stress matrix, judges hidden from desired scores, and a finish that restores only unaccepted changes.

To install the upstream skill itself, vet it first and pin it to a commit ([`agent-skills.md`](agent-skills.md) § Vetting). It sends screenshots to the judge services.
