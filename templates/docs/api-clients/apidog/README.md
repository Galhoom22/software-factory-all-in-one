# Apidog

**Official:** https://apidog.com/

Apidog’s portable SoT for this kit is the committed, generated packs (OpenAPI + Postman), not a proprietary project dump (those drift and are hard to review in git).

## Import (runnable)

1. Apidog → **Settings** → **Import Data** → **Postman** → select the generated collection **and** environment from [`../postman/`](../postman/README.md) together. In the preview choose **Create a new module**, then **Confirm**. Its request-level scripts (the CSRF token, the stored login, the key of an attempt) come along; an OpenAPI import cannot carry scripts, so it leaves the auth flow to manual steps.
2. Select the environment that ends in **local**, fill in the ID variables (such as `orderId`: they are empty on purpose, and an empty one gives a `404` for a path with `//`), and Send **Log in** first — no hand-added headers. For an upload, choose the file by hand.
3. **Before a webhook, clear the cookies of that host** (**Cookies**, at the bottom of the window). Apidog ignores the switch in the pack that keeps cookies out of one request, and a script that removes the `Cookie` header does not help either. A strict server then refuses the webhook. If you send webhooks often, put this into the **Pre Processors** of that one request in Apidog; it also signs you out:

   ```js
   pm.cookies.jar().clear(pm.variables.replaceIn('{{baseUrl}}'), (err) => { if (err) console.error(err); });
   ```
4. For docs/mocks only, also import `../openapi/openapi.json` (example: [`openapi.template.json`](../openapi/openapi.template.json)); env names match [`environment.template.env`](environment.template.env).

**What was proved, and where:** Apidog 2.8.52 on Windows, 2026-12-26. Both imports arrived complete (8 of 8 requests), in cookie-session mode. The requests went to a small server that insists on the origin, the CSRF token, the login cookie, the idempotency key and a webhook without cookies. Seven came back **Passed** with the documented status, the webhook after step 3. The eighth, an upload with a file chosen by hand, was sent from the pack as it was before it named its statuses, and answered its documented `201`. Bearer mode was not tried in Apidog. In a newer version, look once under **Actual Request**: an unsafe request shows `X-XSRF-TOKEN`, a webhook no `Cookie`.

## Best practices

- Treat Apidog docs as a **view** of your OpenAPI/contract — push fixes back to the contract, then re-import.
- Use Apidog’s test scenarios for happy-path smoke; keep CI Feature tests as the judge plane.
- Separate local / staging / production environments; lock production behind approval.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| “Auto sync from production URL” as SoT | Import your committed OpenAPI |
| A correct `201` is shown as failed | Apidog expects the status of the first saved answer. Name the exact statuses in the API inventory (`201`, not `2XX`), regenerate and import again. When a request documents two successes, the lower one counts |
| Editing only inside Apidog cloud without git | Export or regenerate OpenAPI into the repo |
| Sharing team workspace with live secrets | Env secrets / vault; fictional samples in git |

## Files

| File | Role |
|------|------|
| [`environment.template.env`](environment.template.env) | Env var names for Apidog environments |
| `../postman/*.json` | Runnable import (collection + environment) |
| `../openapi/openapi.json` | Reviewable description (docs/mocks) |
