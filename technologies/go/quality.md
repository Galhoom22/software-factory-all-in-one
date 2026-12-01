# Go — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax lives in [`best-practices.md`](best-practices.md) and [`go-1.27/`](go-1.27/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) and [Code Review Comments](https://go.dev/wiki/CodeReviewComments).

| Rule | Go shape |
|------|----------|
| Names reveal intent | Short package names; `MixedCaps`; initialisms kept consistent (`userID`, `HTTPServer`) |
| Functions do one thing | Small functions; errors handled first, normal path unindented |
| Errors are part of the design | Every error checked, wrapped with `%w`, inspected with `errors.Is` / `As` |
| Explicit dependencies | `context.Context` and collaborators passed as parameters, not globals |
| Comments explain **why** | Doc comments are full sentences starting with the name ("Comment Sentences") |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Packages by responsibility, with `internal/` for private code | A `utils` or `common` package that everything imports |
| Small consumer-side interfaces | Large interfaces declared next to their only implementation |
| Concrete return types | Returning interfaces "for flexibility" |
| The standard library first (`net/http`, `encoding/json`, `log/slog`) | A framework for what the standard library already does |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Go favours composition, small interfaces and plain functions; class-hierarchy patterns rarely fit.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — gofmt, vet and `-race` clean, no unchecked errors, goroutine exits clear.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the release notes for the module's `go` version this session.
