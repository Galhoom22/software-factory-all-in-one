# Angular — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`angular-22/`](angular-22/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) and the [Style guide](https://angular.dev/style-guide).

| Rule | Angular shape |
|------|---------------|
| Names reveal intent | File and class names match; handlers named for what they do |
| Functions do one thing | Presentation-focused components; logic in services; simple templates |
| One source of truth | Signals for state, `computed()` for derived values |
| Errors are part of the design | Loading, empty, error and content states in every data view |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Feature-area folders, one concept per file | Folders by file type (`components/`, `services/`) for the whole app |
| `inject()` and focused services | Components that fetch, transform and render everything |
| Zoneless with signals | Re-adding `zone.js` without a reason |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Angular's dependency injection and signals cover most needs; add a state library only when shared state outgrows services and signals.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — style guide, `track` on every `@for`, no `bypassSecurityTrust…` on user data.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — run the [Update guide](https://angular.dev/update-guide) for every major crossed.
