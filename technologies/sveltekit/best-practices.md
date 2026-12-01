# SvelteKit — best practices (modern baseline)

Defaults for agents writing **SvelteKit 3 / Svelte 5** under this pack. Version notes live in [`sveltekit-3/`](sveltekit-3/README.md).

## 1. Svelte 5 reactivity ([runes](https://svelte.dev/docs/svelte/what-are-runes))

- Declare state with `$state`, derived values with `$derived`, and component properties with `$props` — the Svelte 5 replacements for `let`, `$:` and `export let` ([Svelte 5 migration guide](https://svelte.dev/docs/svelte/v5-migration-guide)).
- Treat **`$effect` as an escape hatch** for things like analytics and direct DOM manipulation, and avoid using it to synchronise state — derive it instead ([`$effect`](https://svelte.dev/docs/svelte/$effect)).
- Use snippets instead of slots, and event attributes instead of `on:` directives and component events (migration guide).

## 2. Data loading ([Loading data](https://svelte.dev/docs/kit/load))

- Use a **server** `load` (`+page.server.js`) when you need a database, the filesystem or private environment variables; use a **universal** `load` (`+page.js`) to call an external API that needs no private credentials and allows browser requests from your origin (CORS), because universal loads also run in the browser ([Loading data](https://svelte.dev/docs/kit/load)).
- Avoid request waterfalls: start independent requests in parallel and do not await data you do not need for the first render ([Performance](https://svelte.dev/docs/kit/performance)).

## 3. Forms ([Form actions](https://svelte.dev/docs/kit/form-actions))

- Handle mutations with form actions in `+page.server.js`; forms then work without client-side JavaScript, and `use:enhance` progressively enhances them. Return validation failures with `fail(...)`, whose status code the response carries.

## 4. Secrets and server-only code ([Server-only modules](https://svelte.dev/docs/kit/server-only-modules))

- Read private environment variables only from `$app/env/private`, which can be imported only into server-only modules such as `hooks.server.js` or `+page.server.js`.
- Mark your own server-only modules with a `.server` segment in the file name (`secrets.server.ts`) so SvelteKit refuses to bundle them into client code.

## 5. Security ([Configuration](https://svelte.dev/docs/kit/configuration))

- Keep CSRF protection on, and list cross-origin form posters explicitly with `csrf.trustedOrigins`.
- Configure a Content Security Policy through the `csp` option (`directives`, optionally `reportOnly`).
- Centralise authentication and request handling in the `handle` hook, and map errors in `handleError` without leaking internals ([Hooks](https://svelte.dev/docs/kit/hooks)).

## 6. Deployment ([Adapters](https://svelte.dev/docs/kit/adapters))

- Pick the adapter for the host — `adapter-node`, `adapter-static` for static generation, or the official Cloudflare, Netlify or Vercel adapters.
