# SvelteKit 3 — use these

| Prefer | Why / source |
|--------|--------------|
| Project configuration passed to the `sveltekit` plugin in `vite.config.js` | `svelte.config.js` is no longer supported ([v3 migration](https://svelte.dev/docs/kit/migrating-to-sveltekit-3)) |
| A `#lib` alias in `package.json` `imports` | Replaces the generated `$lib` alias (same page) |
| `$app/state` | Replaces the removed `$app/stores` (same page) |
| `$app/env/private` and `$app/env/public` | Replace the deprecated `$env/...` modules (same page) |
| `refreshAll` | `invalidateAll` is deprecated (same page) |
| `csrf.trustedOrigins` | Replaces `csrf.checkOrigin` (same page, [Configuration](https://svelte.dev/docs/kit/configuration)) |
| `$state`, `$derived`, `$props`, snippets | Svelte 5 syntax ([migration guide](https://svelte.dev/docs/svelte/v5-migration-guide)) |
| Form actions with `use:enhance` | Progressive enhancement ([Form actions](https://svelte.dev/docs/kit/form-actions)) |
