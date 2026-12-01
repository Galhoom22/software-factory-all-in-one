# SvelteKit 3 — stop using these

Sources: [Migrating to SvelteKit v3](https://svelte.dev/docs/kit/migrating-to-sveltekit-3), [Svelte 5 migration guide](https://svelte.dev/docs/svelte/v5-migration-guide), [`$effect`](https://svelte.dev/docs/svelte/$effect).

| Stop using | Use instead |
|------------|-------------|
| `svelte.config.js` | Options on the `sveltekit` Vite plugin |
| `$lib` imports | `#lib` |
| `$app/stores` (`$page`, `$navigating`, `$updated`) | `$app/state` without the `$` prefix |
| `$env/static/*`, `$env/dynamic/*` | `$app/env/private`, `$app/env/public` |
| `invalidateAll` | `refreshAll` |
| `csrf.checkOrigin` | `csrf.trustedOrigins` |
| `json` and `text` helpers (deprecated) | The alternatives in the v3 migration guide |
| `export let`, `$:`, `on:click`, slots | `$props`, `$derived` / `$effect`, `onclick`, snippets |
| `$effect` to keep two pieces of state in sync | `$derived` |
