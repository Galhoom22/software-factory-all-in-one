# SvelteKit 3 — stop using these

Sources: [Migrating to SvelteKit v3](https://svelte.dev/docs/kit/migrating-to-sveltekit-3), [Svelte 5 migration guide](https://svelte.dev/docs/svelte/v5-migration-guide), [`$effect`](https://svelte.dev/docs/svelte/$effect).

| Stop using | Use instead |
|------------|-------------|
| `svelte.config.js` | Options on the `sveltekit` Vite plugin |
| `$lib` imports | `#lib`, declared in the `imports` field of `package.json`, with the file extension in every import of a file (`#lib/foo.js`); `#lib` alone stays the index file ([Migrating to SvelteKit 3](https://svelte.dev/docs/kit/migrating-to-sveltekit-3)) |
| `$app/stores` (`$page`, `$navigating`, `$updated`) | `$app/state` without the `$` prefix, and `$derived` for `$:` statements that read it ([$app/state](https://svelte.dev/docs/kit/$app-state)) |
| `$env/static/*`, `$env/dynamic/*` | `$app/env/private`, `$app/env/public`, after defining each variable in `src/env` (`public: true` for public ones, `static: true` for former static ones) ([Environment variables](https://svelte.dev/docs/kit/environment-variables)) |
| `invalidateAll` | `refreshAll`, which keeps `page.state`, so clear it yourself where you relied on the reset ([$app/navigation](https://svelte.dev/docs/kit/$app-navigation)) |
| `csrf.checkOrigin` | `csrf.trustedOrigins` |
| `json` and `text` helpers (deprecated) | The alternatives in the v3 migration guide |
| `export let`, `$:`, `on:click`, slots | `$props`, `$derived` for values (`$effect` only for side effects, which do not run on the server), `onclick`, snippets ([Svelte 5 migration](https://svelte.dev/docs/svelte/v5-migration-guide)) |
| `$effect` to keep two pieces of state in sync | `$derived` |
