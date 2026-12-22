# TypeScript 7.1 — version slice

**Line:** TypeScript **7.1** (npm `latest` **7.1.2**, checked 2026-12-22) — native Go port of the compiler + LSP  
**Docs hub:** [typescriptlang.org/docs](https://www.typescriptlang.org/docs/) (checked 2026-11-28)  
**Announce:** [Announcing TypeScript 7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/) · [7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)  
**Prior major for migrate:** [TypeScript 6.0 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html) (defaults + deprecations that 7 hard-errors)

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these modern TS 6/7 defaults and language features |
| [`stop-using.md`](stop-using.md) | Removed / hard-error / legacy — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

Parent pack: [`../README.md`](../README.md) · Best practices: [`../best-practices.md`](../best-practices.md)

**Toolchain honesty:** Prefer TS 7 for `tsc` and editor speed. Keep TS 6 available when a tool needs the **programmatic API** (eslint, some framework language plugins) until that tool supports the new API. TypeScript 7.1 ships its own API (`typescript/sync` and other entry points), but it is not the old one under a new version number: a plugin written for TS 6 does not run on it unchanged.

**Coming from 7.0:** 7.1 adds features and one stricter check (see [`common-mistakes.md`](common-mistakes.md)); the defaults are the same. A product still pinned to 7.0 can use this slice except for the rows marked 7.1.
