# SvelteKit — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`sveltekit-3/`](sveltekit-3/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | SvelteKit shape |
|------|-----------------|
| Names reveal intent | Routes and components named for the domain |
| Functions do one thing | Small components; data in `load`; mutations in form actions |
| One source of truth | `$state` owned by one component; `$derived` for the rest; no state-syncing effects |
| Secrets never reach the client | `$app/env/private` and `.server` modules only, and no private value in data a server `load` or action returns, because it is serialized to the browser ([Server-only modules](https://svelte.dev/docs/kit/server-only-modules), [Loading data](https://svelte.dev/docs/kit/load)) |
| Errors are part of the design | `fail(...)` for validation; `handleError` for the rest |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Server `load` and actions for anything touching the database | Calling the database from components |
| Shared code under `#lib`, server code in `.server` files | Mixing server and client code in one module |
| Forms that work without JavaScript, enhanced with `use:enhance` | JavaScript-only submissions for core flows |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Runes and SvelteKit's file conventions cover most needs; add a store or state library only when state is genuinely shared across routes.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — no private env in client code, no `$effect` used to sync state, CSRF and CSP configured.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the migration guide for every major crossed.
