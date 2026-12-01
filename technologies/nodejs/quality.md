# Node.js — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`nodejs-26/`](nodejs-26/README.md); language rules live in [`javascript/`](../javascript/quality.md) and [`typescript/`](../typescript/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Node.js shape |
|------|---------------|
| Names reveal intent | Modules and functions named for the domain (`orders/createOrder.ts`) |
| Functions do one thing | Small async functions; one route handler per action |
| Never block the loop | No synchronous I/O or unbounded CPU work in request paths ([event loop guide](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)) |
| Errors are part of the design | Every promise awaited or handled; errors mapped to the API's error contract |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Domain modules separate from the HTTP layer | Business logic inside route handlers |
| Dependencies passed in | Module-level singletons with hidden state |
| The standard library first (`node:test`, `fetch`, `--env-file`) | A dependency for what Node.js already ships |
| Locked, audited dependencies | Floating version ranges in production builds ([Security](https://nodejs.org/en/learn/getting-started/security-best-practices)) |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Functions and modules first; classes when state and behaviour belong together.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — no blocking calls in hot paths, `npm ci` in CI, no experimental flags in production.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the release notes and [deprecations](https://nodejs.org/api/deprecations.html) for the pinned line this session.
