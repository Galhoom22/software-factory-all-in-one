# Flutter — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax lives in [`best-practices.md`](best-practices.md) and [`flutter-3.50/`](flutter-3.50/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**; apply them in Flutter form.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Flutter shape |
|------|---------------|
| Names reveal intent | Role names (`HomeViewModel`, `UserRepository`); no "widget" or "manager" grab-bags |
| Functions do one thing | Small widgets split by how they change; `build()` only builds |
| One source of truth | Repositories own data; ViewModels own screen state; widgets are "dumb" |
| Errors are part of the design | Loading, empty, error and content states; failures reach the user |
| Campsite rule | Touch only what the task needs; analyzer and `flutter_lints` clean |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Data layer (repositories, services) + UI layer (views, ViewModels) | Network or database calls inside widgets |
| Abstract repositories injected through the widget tree | Global singletons |
| Immutable models and unidirectional data flow | Widgets mutating shared model objects |
| One state-management approach used consistently | Mixing several state libraries in one app |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). The recommended architecture already defines repositories, ViewModels and commands; add use cases or extra layers only when the "conditional" rules in the [recommendations](https://docs.flutter.dev/app-architecture/recommendations) apply.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — architecture recommendations followed, no logic in widgets, accessibility checked.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the [breaking changes](https://docs.flutter.dev/release/breaking-changes) for the pinned release this session.
