# SvelteKit 3 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Importing private environment variables into shared or client code | Secrets in the browser bundle, or a build error | `$app/env/private` only in server modules ([Server-only modules](https://svelte.dev/docs/kit/server-only-modules)) |
| A universal `load` that needs credentials | Credentials sent to the browser | Use a server `load` ([Loading data](https://svelte.dev/docs/kit/load)) |
| Sequential awaits in `load` | Request waterfalls and slow pages | Start requests in parallel ([Performance](https://svelte.dev/docs/kit/performance)) |
| Using `$effect` to derive state | Extra renders and update loops | `$derived` ([`$effect`](https://svelte.dev/docs/svelte/$effect)) |
| Upgrading from v2 without the migration guide | Broken config, imports and stores | Follow [Migrating to SvelteKit v3](https://svelte.dev/docs/kit/migrating-to-sveltekit-3) |
| Turning off CSRF protection to allow one partner | Every site can post forms to the app | List that origin in `csrf.trustedOrigins` ([Configuration](https://svelte.dev/docs/kit/configuration)) |
