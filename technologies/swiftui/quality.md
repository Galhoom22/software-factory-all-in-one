# SwiftUI — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax lives in [`best-practices.md`](best-practices.md) and [`swiftui-27/`](swiftui-27/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**; apply them in SwiftUI form.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | SwiftUI shape |
|------|---------------|
| Names reveal intent | `OrderSummaryView`, `isShowingDeleteConfirmation`, models named for the domain |
| Functions do one thing | Small views; extract a subview when `body` mixes concerns or grows past one screen |
| One source of truth | Each piece of state has one owner (`@State` or the model); children get values or bindings ([Managing user interface state](https://developer.apple.com/documentation/swiftui/managing-user-interface-state)) |
| No side effects in `body` | Work goes in `.task`, actions or the model |
| Errors are part of the design | Every async load has loading, empty, error and content states; errors reach the user |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Observable models holding state and logic; thin views | Business logic and networking inside views |
| Feature modules (Swift packages) with their views and models together | One giant target, or a global "store" every view writes to |
| Environment for app-wide dependencies | Passing the same object through ten initialisers, or singletons |
| Data-driven navigation with an owned path | Navigation decided by scattered booleans |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Observation is already the observer pattern; do not add another layer (view models for trivial screens, coordinators for one stack) unless the screen's complexity earns it.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — HIG conventions, accessibility checked with VoiceOver, no deprecated API on the pinned SDK.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read [SwiftUI updates](https://developer.apple.com/documentation/updates/swiftui) and the [upcoming requirements](https://developer.apple.com/news/upcoming-requirements/) this session.
