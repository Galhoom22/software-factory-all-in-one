# Code quality library

On-demand, **stack-neutral** reference for writing code a person understands in one pass and can change safely: clean code, SOLID, separation of concerns, object-oriented design, testability, refactoring, maintainability, scalability, concurrency, secure coding and observability. Prose is original, **English only** (SF-21) and **forever-generic**. Examples are short TypeScript-style sketches; the stack's own idiom lives in `technologies/<slug>/quality.md`.

## How to load

1. [`07-judgment/code-quality.md`](../07-judgment/code-quality.md) is **always on** for code; its core bar names the pack behind each rule.
2. Open only the packs whose rule is in play for the change (usually 1–3).
3. Apply them in the product's code and cite the rule in review; never paste packs into products (SF-36).

Siblings: [`design-patterns/`](../design-patterns/README.md) (named in-process shapes) · [`technologies/`](../technologies/README.md) (per-stack syntax and idiom) · [`07-judgment/human-code-review.md`](../07-judgment/human-code-review.md) (reviewing a diff).

## Index

| Pack | Topic | Intent |
|------|-------|--------|
| [`naming/`](naming/README.md) | Naming | Names that reveal intent in the domain's own words, so code reads like a sentence. |
| [`functions/`](functions/README.md) | Functions | Small functions that do one thing at one level of abstraction, with honest signatures. |
| [`comments-and-documentation/`](comments-and-documentation/README.md) | Comments, documentation, formatting | Comments explain why, contracts are documented, layout is consistent and automatic. |
| [`error-handling/`](error-handling/README.md) | Error handling | Failures are designed: fail fast at boundaries, never swallow, return errors callers can act on. |
| [`solid/`](solid/README.md) | SOLID principles | Five dependency and responsibility rules that keep modules changeable, applied when they earn their keep. |
| [`separation-of-concerns/`](separation-of-concerns/README.md) | Separation of concerns | Business rules apart from transport, persistence, UI and framework glue; modules hide their decisions. |
| [`cohesion-and-coupling/`](cohesion-and-coupling/README.md) | Cohesion, coupling, DRY, KISS, YAGNI | Things that change together live together; modules know as little about each other as possible. |
| [`object-oriented-design/`](object-oriented-design/README.md) | Object-oriented design | Objects that protect their invariants: encapsulation, composition, tell-don't-ask, value objects, polymorphism. |
| [`immutability-and-state/`](immutability-and-state/README.md) | Immutability and state | Minimal, explicit, mostly immutable state with mutation in few, obvious places. |
| [`testability-and-tests/`](testability-and-tests/README.md) | Testability and tests | Code designed to be tested, and tests that prove behaviour without freezing implementation. |
| [`code-smells-and-refactoring/`](code-smells-and-refactoring/README.md) | Code smells and refactoring | Recognise the surface signs of deeper problems and fix them in small, safe, test-covered steps. |
| [`maintainability/`](maintainability/README.md) | Maintainability | Consistency, small dependencies, versioned contracts and a codebase the next person can own. |
| [`scalability-and-performance/`](scalability-and-performance/README.md) | Scalability and performance in code | Code that keeps working as data and traffic grow: bounded work, no queries in loops, stateless handlers, measured optimisation. |
| [`concurrency/`](concurrency/README.md) | Concurrency | No check-then-act races, idempotent retries, atomic invariants, safe async code. |
| [`secure-coding/`](secure-coding/README.md) | Secure coding | Validated input, encoded output, parameterised queries, least privilege and no secrets in code. |
| [`logging-and-configuration/`](logging-and-configuration/README.md) | Logging, observability, configuration | Structured, useful, privacy-safe logs and configuration that lives outside the code. |

**Count:** 16 packs.

## Applying a pack

Each pack is **one file**: the principle, why it matters, best practices, common mistakes with their fix, a short before/after example, a review checklist, relations and sources. What every pack shares lives here once.

1. **Apply the smallest change that meets the rule** (Ponytail): a rule never justifies a rewrite outside the task.
2. **Prefer the codebase's existing conventions** when they meet the rule; when they do not, fix what you touch and note the rest.
3. **Let tools enforce what tools can** — formatter, linter, type checker, static analysis in CI — and keep reviews for what tools miss.
4. **Cite the rule in review** ("naming: reveals intent", "concurrency: check-then-act") so feedback is specific and learnable.

**Common misuse:** applying every principle to a three-line fix, introducing abstractions to "follow SOLID", arguing style that a formatter should decide, refactoring without tests.

**Review checklist:** the change meets [`07-judgment/code-quality.md`](../07-judgment/code-quality.md) § Before you call it done · each opened pack's checklist passes · no new smell in touched code.
