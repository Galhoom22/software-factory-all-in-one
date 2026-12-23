# Judgment — code quality (clean code a person reads in one pass)

**Always on** for any code you write or change, in any language, before you call it done. This guide is the stack-neutral bar and the router to the on-demand [`code-quality/`](../code-quality/README.md) library, one pack per topic. A stack's own form of the same rules lives in its `technologies/<slug>/quality.md`; this guide wins when they disagree on principle, the pack wins on syntax and framework idiom (SF-36).

Siblings: in-process shapes → [`design-patterns.md`](design-patterns.md). Reviewing someone's diff → [`human-code-review.md`](human-code-review.md). Reactive AI-output second pass → [`diff-guards.md`](diff-guards.md). Hot paths → [`dsa-performance.md`](dsa-performance.md). Data and migrations → [`database-engineering.md`](database-engineering.md). Trust boundaries → [`threat-modeling.md`](threat-modeling.md). Proving it works → [`verification-engineering.md`](verification-engineering.md). Packages over hand-written code → [`packages.md`](packages.md).

## What "quality" means here

Code is good when it is, in this order:

1. **Correct** — does what the acceptance criteria say, on the edge cases too, proven by tests.
2. **Secure** — validates at trust boundaries, leaks nothing, grants least privilege.
3. **Readable** — a person new to it understands what it does and why in one pass.
4. **Simple** — the fewest moving parts that do the job; no speculative flexibility.
5. **Changeable** — the next likely change touches one place (low coupling, high cohesion, clear boundaries).
6. **Fast enough** — meets the product's stated performance budget, measured, not guessed.

When two of these pull apart, the earlier one wins. These map onto the product-quality characteristics of ISO/IEC 25010 (functional suitability, security, maintainability, performance efficiency, reliability and others); use that vocabulary in NFRs.

**Honest limit:** no reference makes code free of defects. Quality comes from this bar **plus** tests that would fail without the change, independent review, and the CI gates. Never claim "bug-free"; claim what the evidence shows.

## The core bar (every change)

1. **Names say what and why** — intention-revealing, from the product's domain words; no abbreviations a newcomer must decode. → [`naming/`](../code-quality/naming/README.md)
2. **Functions do one thing** at one level of abstraction, with few parameters, early returns, no hidden side effects. → [`functions/`](../code-quality/functions/README.md)
3. **Comments explain why**, never what; public contracts are documented; dead code is deleted. → [`comments-and-documentation/`](../code-quality/comments-and-documentation/README.md)
4. **Errors are designed** — fail fast and loudly at boundaries, never swallow an error, return typed results or domain errors the caller can act on. → [`error-handling/`](../code-quality/error-handling/README.md)
5. **One responsibility per module**, dependencies point toward stable abstractions (SOLID, when it earns its keep). → [`solid/`](../code-quality/solid/README.md)
6. **Concerns stay separated** — business rules never mixed with transport, persistence, UI or framework glue. → [`separation-of-concerns/`](../code-quality/separation-of-concerns/README.md)
7. **High cohesion, low coupling** — DRY for real duplication, KISS, YAGNI, talk only to near neighbours. → [`cohesion-and-coupling/`](../code-quality/cohesion-and-coupling/README.md)
8. **Objects protect their invariants** — encapsulation, composition over inheritance, tell-don't-ask, value objects. → [`object-oriented-design/`](../code-quality/object-oriented-design/README.md)
9. **State is explicit and minimal** — immutable by default, mutation in few, obvious places. → [`immutability-and-state/`](../code-quality/immutability-and-state/README.md)
10. **Testable by construction** — dependencies injected at the edges, logic pure where possible, a test that fails without the change. → [`testability-and-tests/`](../code-quality/testability-and-tests/README.md)
11. **No known smell left behind** in the code you touched; refactor in small, test-covered steps. → [`code-smells-and-refactoring/`](../code-quality/code-smells-and-refactoring/README.md)
12. **Built to be maintained** — consistent with the codebase, dependencies current and few, versioned contracts. → [`maintainability/`](../code-quality/maintainability/README.md)
13. **Scales by design, optimised by measurement** — no queries in loops, bounded inputs and results, stateless request handling. → [`scalability-and-performance/`](../code-quality/scalability-and-performance/README.md)
14. **Safe under concurrency** — no check-then-act races, idempotent retries, transactions where invariants span writes. → [`concurrency/`](../code-quality/concurrency/README.md)
15. **Secure by default in the code itself** — validated input, encoded output, parameterised queries, no secrets in code. → [`secure-coding/`](../code-quality/secure-coding/README.md)
16. **Observable and configurable** — structured logs without personal data, correlation IDs, configuration outside the code. → [`logging-and-configuration/`](../code-quality/logging-and-configuration/README.md)

Open a pack when its rule is in play for the change (a new module → SOLID and separation; a new endpoint → error handling, secure coding, scalability; a refactor → smells). Never open the whole tree for a small change.

## Before you write (non-trivial change)

1. **State the behaviour** in one or two sentences and list the edge cases (empty, one, many, huge, duplicate, concurrent, unauthorised, malformed, failure of a dependency).
2. **Find the home** — which module owns this concern? Extend it the way the surrounding code does; do not invent a new layer for one call site. When that code does the job in more than one way, choose with [`codebase-health.md`](codebase-health.md) § 1: the most common way is not always the approved one.
3. **Choose the smallest design** that is correct on those edge cases (Ponytail): existing helper → standard library → installed dependency → a few clear lines → new abstraction only with a written reason ([`design-patterns.md`](design-patterns.md)).
4. **Write or update the test first** when the behaviour is new or a bug is being fixed.

**Check the value of a proposed layer.** Mentally inline it at each caller. If every caller now has to implement retry limits or interpret vendor errors, the layer owns a real policy. If only forwarding disappears, prefer the simpler call unless the layer enforces a required contract, access check or compatibility boundary. [Design heuristic](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/codebase-design/SKILL.md), checked 2026-12-19.

## Before you call it done (self-review)

- [ ] Every name reads as intent in the product's language.
- [ ] No function does two things; no file mixes layers.
- [ ] Every error path is handled or deliberately propagated; nothing is swallowed.
- [ ] Inputs validated at the boundary; outputs encoded; no secret or personal data in code or logs.
- [ ] No duplication of meaning; no unused code, parameter, option or abstraction.
- [ ] No query or remote call inside a loop over growing data; every list is bounded or paginated.
- [ ] Shared state changes are atomic or serialised; retries are idempotent.
- [ ] New behaviour and bug fixes: a test fails without the change and passes with it; refactors: tests of the existing behaviour pass before and after; edge cases covered by risk.
- [ ] The diff matches the codebase's style, structure and conventions; the formatter and linter pass.
- [ ] A newcomer could explain the change from the code and its tests alone.

## Forbid

| Do not | Why |
|--------|-----|
| Clever one-liners a reader must decode | Readability beats brevity |
| Abstractions, interfaces or patterns "for later" | YAGNI; speculative flexibility is cost now |
| Swallowing errors or returning `null` for failure | Hides data loss and moves the crash elsewhere |
| Mixing business rules into controllers, views or queries | Untestable, duplicated rules |
| Comments that repeat the code or excuse bad names | Noise; fix the code instead |
| Copy-paste of logic that shares meaning | Two places to fix every bug |
| Premature optimisation without a measurement | Complexity without proven benefit |
| Rewriting working code outside the task | Scope creep and new risk |
| Claiming code is "perfect" or "bug-free" | Only evidence counts ([`verification-engineering.md`](verification-engineering.md)) |

## Day workflow hook

[`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) applies this bar while building and again in the human code-review step; reviewers cite the pack rule they rely on. A quality mistake that reached review twice becomes a lesson in [`06-LESSONS.md`](../06-LESSONS.md) with an enforced prevention (a lint rule, a test, a template).

## Sources

| Source | Checked |
|--------|---------|
| ISO/IEC 25010 product quality model — https://iso25000.com/index.php/en/iso-25000-standards/iso-25010 | 2026-11-30 |
| Kent Beck's rules of simple design — https://martinfowler.com/bliki/BeckDesignRules.html | 2026-11-30 |
| What to look for in a code review — https://google.github.io/eng-practices/review/reviewer/looking-for.html | 2026-11-30 |

Classic books the library distils in original prose (not fetched): Robert C. Martin, *Clean Code* and *Clean Architecture*; Martin Fowler, *Refactoring* (2nd ed.); Eric Evans, *Domain-Driven Design*; Joshua Bloch, *Effective Java*; John Ousterhout, *A Philosophy of Software Design*.
