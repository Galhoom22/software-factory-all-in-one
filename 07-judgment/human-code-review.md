# Judgment — human code review (senior / tech-lead bar)

Absorb **human-first code review** as **judgment only**. Map it onto the day pipeline, Clean Code rules, `technologies/<slug>/quality.md`, and CodeRabbit — never invent a second review product, a “style committee,” or a ritual that replaces CI.

**When this applies:** every implementation day that changes production code (or non-trivial tests). Doc-only / config-only days: mark **N/A** for syntax/framework checks; still skim prose clarity when docs are agent-facing.

## Problem this prevents

Code that only an AI “gets”: dense one-liners, lying names, nested control flow, outdated language idioms, ignored framework conventions, and “it passes tests” while a human senior would reject the PR. Companies fix that with a **tech-lead / senior review** after the builder finishes. Agents must apply that bar **before** Done — CodeRabbit assists; it does not excuse inhuman code.

**Target:** a competent human **and** an AI can read the change in one pass and understand intent.

## Review axes (senior pass)

Run these on the day’s diff (touched files only — Ponytail: no drive-by rewrites):

| Axis | Pass when | Fail looks like |
|------|-----------|-----------------|
| **Human readability** | Names reveal intent; small functions; early returns; structure readable without a decoder ring | Cryptic abbreviations, deep nesting, comment-as-excuse, “clever” density |
| **Clean Code bar** | Meets [`code-quality.md`](code-quality.md) § Before you call it done and the project's Clean Code / Principal Engineer rules (campsite: leave touched code clearer); findings cite the [`code-quality/`](../code-quality/README.md) pack rule | SOLID/pattern theater on a three-line fix; noise comments |
| **Modern syntax (pinned line)** | Uses current idioms of the **product-pinned** language/framework line (SRS §2); pack `use-these` / official docs / Context7 checked when non-trivial | Deprecated APIs, old syntax while the pack/line moved on, copy-paste from outdated tutorials |
| **Framework best practices** | Follows house architecture + `technologies/<slug>/best-practices.md` + `quality.md` for the day’s stack | Fighting the framework; inventing parallel patterns; ignoring pack `stop-using` |
| **Correctness & edges** | Happy path + honest edges at trust boundaries | Tests green but validation/authz/error paths weak |
| **Essential, not accidental, complexity** | Every new piece of state, flag, layer or option is needed by the user's problem; derived data is recomputed unless storing it is a stated performance choice; in order: tests pass → reveals intent → no duplicated **knowledge** → fewest elements | Cached copies that can drift from their source, mutable state shared across calls, options for hypothetical futures, two abstractions for one concept, "deduplicating" code that only looks alike but means different things |
| **Error handling** | A function that cannot do its job fails loudly where it knows that, with context, and the error reaches a level that can put the system back in a safe state (retry, roll back, reject the request) | Empty `catch`; catch-log-continue on half-written state; returning a default or `null` on failure; floats or local time where money and instants need exact types (silent wrong values are worse than crashes) |
| **Tests at the right seam** | Tests drive behavior through the public surface (HTTP route, use case, port); a pure refactor changes no test; mocks stand in for ports at the boundary | A test per private method; mocks of internals or of a third-party SDK directly (wrap it, and integration-test the wrapper); assertions on call order instead of outcomes |
| **Security / privacy** | No secrets, no real PII, trust-boundary checks intact | Logging PII, skipping authz “for speed” |
| **Diff hygiene** | Only what the task needs; no unrelated churn | Drive-by renames, formatting wars outside scope |

Performance/DSA stays the existing hot-path check ([`dsa-performance.md`](dsa-performance.md)). Architecture fit stays FEATURE / [`sad-adr.md`](sad-adr.md) / [`enterprise-system-design.md`](enterprise-system-design.md) when consequential.

## Look at what the diff does not show

New code is often right on its own and wrong beside something it did not touch. For each change below, leave the diff and open the other side.

| The change | Open |
|------------|------|
| Edits one item of a set (a status list, a field list, a case per type) | Every other place that lists the set, and every default branch that would hide a missing case |
| Adds a validation or permission check | Every other route to the same action: API, job, import, admin screen, command line |
| Writes a value | The code that reads it, including older stored rows |
| Adds a field to an object that is saved and rebuilt | The rebuild path, where a dropped field looks like an empty one |
| Adds a second way to do something | Everything the first way refused or recorded |

**Two copies that must agree are a finding even while they agree.** A "keep in sync" comment marks the spot, it does not solve it. Remove the second copy: import it, derive it, generate it, or add a test that compares the two. Quote both sides in the finding. When one member of a set turns out wrong, search for the rest before reporting, so the fix covers the class.

Source: Archon's [boundary review](https://github.com/coleam00/Archon/blob/50d670c6ca1c8fe431aeef0dab83681f20728f03/.archon/workflows/sdlc/review/commands/review-seams.md) (MIT, checked 2026-12-22; method only, original wording).

## How this relates to CodeRabbit / CI

| Gate | Role |
|------|------|
| **Human code-review bar (this file)** | Builder (agent) acts as senior: readability + modern syntax + best practices before claiming the slice Done |
| **CI** | Clean-runner proof (tests, lint/format, secret scan) |
| **AI PR reviewer** (for example CodeRabbit, if used) | Mechanical second pass; fix **blocking** findings | 

None replaces another. When the product uses an AI PR reviewer (for example CodeRabbit Free CLI), it is the closeout review assist ([`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md)). A green CodeRabbit run does **not** waive unreadable or outdated code the agent can see.

## Instructing an AI reviewer

An AI reviewer is worth its noise only when every comment asks for an action. Write its instructions (for example `.coderabbit.yaml` path instructions, `.github/copilot-instructions.md`, or `.github/instructions/*.instructions.md` with `applyTo` globs) so that it:

1. **Comments only on problems.** No overview, change list, file table or praise; silence means approval. Each comment is one to three sentences and names the line and the fix.
2. **Orders findings by severity:** security and correctness first, then missing tests for new behaviour, then outdated tests, then pull-request hygiene (title, linked issue, screenshots for UI changes).
3. **Flags missing tests precisely.** Only when functional code changed (a fix, a feature, a new route, validation or transformation) and no test changed with it, naming the scenarios to add. It does not flag documentation, configuration, formatting, type-only or comment changes, nor areas the repository does not test.
4. **Flags outdated tests:** assertions on behaviour the change replaced, fixtures that no longer match the data shape, test names that no longer describe what they check.
5. **Checks test quality lightly:** a happy path plus at least one error or edge case, meaningful names, and no mock of the thing under test. Style preferences never block a pull request with adequate coverage.

Keep the instructions in the repository, next to the code they govern, and update them in the same change as the testing rules they repeat.

## Professional bar (checklist)

Before merge / before marking must-finish Done on code days:

- [ ] A human could follow the touched functions in one pass (readability)
- [ ] Names and structure match Clean Code / project engineering standards
- [ ] Syntax and APIs match the **pinned** language/framework line (re-check pack + official docs when unsure)
- [ ] Pack best-practices / quality applied (or N/A — no pack for this stack yet)
- [ ] No secrets / real PII; trust boundaries still validated
- [ ] Diff scoped to the task
- [ ] No accidental state or speculative options; failures surface instead of being swallowed
- [ ] Tests target behavior at a public seam, so the next refactor will not break them
- [ ] AI PR reviewer (for example CodeRabbit) run per day pipeline when the product uses one; blocking items fixed

## Day workflow hook

1. **While coding** — write for the next human reader; prefer pack `use-these` over memory.
2. **Before PR** — self-review the day’s diff against the axes above (senior pass).
3. **Closeout** — CI green → **human code-review bar** (this file) + the AI PR reviewer if used → fix blockers → merge.
4. Day summary: note **human code-review** pass (or **N/A — docs only**) plus AI reviewer evidence (or N/A).

Candor: refuse “ship ugly; AI understands it” — rewrite for human readability in the same session when the bar fails (SF-07).

## Related homes

- Clean Code / engineering standards: [`code-quality.md`](code-quality.md) and its [`code-quality/`](../code-quality/README.md) packs (stack-neutral), project `.cursor/rules/clean-code.mdc`, `technologies/<slug>/quality.md` (stack form)
- [`technologies/`](../technologies/README.md) packs · [`context7-docs.md`](context7-docs.md) · [`agent-skills.md`](agent-skills.md) five-axis review · [`review-failover.md`](review-failover.md) automated CodeRabbit → Claude Code failover · [`adversarial-pr-review.md`](adversarial-pr-review.md) two-model debate + babysit loop · [`diff-guards.md`](diff-guards.md) reactive AI-output guards
- Method: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) · CodeRabbit templates
- Sources distilled (ideas only): Moseley & Marks, *Out of the Tar Pit* (2006: state as the main source of complexity; essential vs accidental); Corey Haines, *Understanding the Four Rules of Simple Design*; Joe Armstrong, *The Do's and Don'ts of Error Handling* (2018); Ian Cooper, *TDD, Where Did It All Go Wrong* (2013); Kent Beck, *Test-Driven Development: By Example*
