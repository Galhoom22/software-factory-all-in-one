# Insomnia

**Official:** https://insomnia.rest/

## Import (runnable)

The export brings its own [scripts](https://developer.konghq.com/insomnia/scripts/): they store the bearer token of a login, set `X-XSRF-TOKEN` and keep the key of an attempt. Import this file, not the Postman collection: Insomnia does not run every Postman script. An older Insomnia without scripts sends the requests bare, so update it first (tried with 13.5.0 on 2026-12-24).

1. Insomnia → **Import** → choose `*.insomnia.json` (export format **4**).
2. Or import `../openapi/openapi.json` and overlay the environment values from `environment.template.json` (browsing only: it sends no `Origin`/`Referer`, so a cookie session will not stick).
3. Activate the local environment; set `baseUrl`. Cookie-session products using the format 4 export also set `frontendUrl` (it feeds `Origin`/`Referer`) to an origin, with port, in the server's stateful-domains list.
4. Cookie sessions: send the request for the CSRF cookie (`csrfPath`) once before the first login. Each answer that renews the cookie renews the token too. If a request is refused for its token (419 or 403), send that request again.

## Best practices

- Prefer regenerating the export from the shared inventory/OpenAPI.
- Keep request groups aligned with contract sections.
- Store secrets in environment / OS keychain — not in the committed export.
- Keep the request for the CSRF cookie and the login first in the inventory: a run of the whole collection follows that order.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Mixing Design and Debug docs as SoT | Contract + OpenAPI remain SoT |
| Committing `.insomnia` app data with cookies | Export clean resources only |
| Skipping TLS verification “forever” | Local only; never as a habit for staging |

## Files

| File | Role |
|------|------|
| [`collection.template.json`](collection.template.json) | Insomnia export format 4, generated from the example inventory |
| [`environment.template.json`](environment.template.json) | Variable names to mirror in Insomnia env |
