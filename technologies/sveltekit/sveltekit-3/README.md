# SvelteKit 3 — version slice

**Release line:** SvelteKit **3** (`@sveltejs/kit` **3.7.1**) with Svelte **5.64.0** — [npm](https://www.npmjs.com/package/@sveltejs/kit)  
**Breaking changes from v2:** [Migrating to SvelteKit v3](https://svelte.dev/docs/kit/migrating-to-sveltekit-3) — configuration in the `sveltekit` Vite plugin, `#lib` subpath import instead of `$lib`, `$app/stores` removed for `$app/state`, `$env/...` deprecated for `$app/env/private` / `$app/env/public`, `invalidateAll` deprecated for `refreshAll`, `csrf.checkOrigin` replaced by `csrf.trustedOrigins`.  
**TypeScript:** 3.5.0 added support for **TypeScript 7.1** and later — [changelog](https://github.com/sveltejs/kit/blob/main/packages/kit/CHANGELOG.md)  
**3.7.1 (2026-12-31):** corrections and speed only. Two that a product may notice: a web worker that imports a server-only module now stops the build, and a built, immutable chunk that contains `$app/manifest` data gets a new name when that data changes, so browsers no longer run an old copy of it after a deployment (the files that the manifest lists keep their names) — [release](https://github.com/sveltejs/kit/releases/tag/%40sveltejs%2Fkit%403.7.1)  
**Svelte 5.64.0 (2026-12-30):** no breaking change; `$derived.deep.by` is new — [release](https://github.com/sveltejs/svelte/releases/tag/svelte%405.64.0)  
**3.7.0 (2026-12-22):** no breaking change. `enhance` from `$app/forms` also works as an attachment, next to `use:enhance` — [release](https://github.com/sveltejs/kit/releases/tag/%40sveltejs%2Fkit%403.7.0)  
**3.6.0 (2026-12-22):** no breaking change. Adapters can read the Vite `root` as `builder.root`; `response.text()` on an empty response during server rendering now gives an empty string; the client starts inside lazy-loaded iframes in Safari — [changelog](https://github.com/sveltejs/kit/blob/main/packages/kit/CHANGELOG.md)  
**Checked:** 2026-12-31

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on SvelteKit 3 |
| [`stop-using.md`](stop-using.md) | Removed or deprecated — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |
