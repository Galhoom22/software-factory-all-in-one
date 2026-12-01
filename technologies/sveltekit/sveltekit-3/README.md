# SvelteKit 3 — version slice

**Release line:** SvelteKit **3** (`@sveltejs/kit` **3.4.1**) with Svelte **5.59.2** — [npm](https://www.npmjs.com/package/@sveltejs/kit)  
**Breaking changes from v2:** [Migrating to SvelteKit v3](https://svelte.dev/docs/kit/migrating-to-sveltekit-3) — configuration in the `sveltekit` Vite plugin, `#lib` subpath import instead of `$lib`, `$app/stores` removed for `$app/state`, `$env/...` deprecated for `$app/env/private` / `$app/env/public`, `invalidateAll` deprecated for `refreshAll`, `csrf.checkOrigin` replaced by `csrf.trustedOrigins`.  
**Checked:** 2026-12-01

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on SvelteKit 3 |
| [`stop-using.md`](stop-using.md) | Removed or deprecated — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |
