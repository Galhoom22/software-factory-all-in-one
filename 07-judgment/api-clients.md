# Judgment — API description + clients (OpenAPI · Swagger · Postman · Insomnia · Apidog)

Human-verify the HTTP API **from the first route that lands**, not after the actor is finished. Complements automated tests — never replaces them.

**Standards / tools:** [OpenAPI Initiative](https://www.openapis.org/) · [OpenAPI learning](https://learn.openapis.org/) · [Swagger](https://swagger.io/) · [Postman](https://www.postman.com/) · [Insomnia](https://insomnia.rest/) · [Apidog](https://apidog.com/)

## Problem this prevents

- Waiting until “the project is done” to get a usable collection — then discovering contract drift.
- Three hand-edited Postman/Insomnia/Apidog trees that disagree with `API_CONTRACT` and with each other.
- Treating a client dump as a second source of truth.
- Secrets or real PII inside committed collections.
- “Green Feature tests” while nobody can open Swagger/Postman and exercise the live API in one import.

## Adopt (always-current — day one)

1. **Contract stays human SoT.** Product `docs/API_CONTRACT.md` (or equivalent) is the agreement. Machine artifacts are **derived**.
2. **OpenAPI is the machine hub.** Maintain an **OpenAPI 3.1** Description (`openapi` + `info` + `paths` / `components` — see [learn.openapis.org structure](https://learn.openapis.org/specification/structure)). Commit the **JSON** (the CI gate reads it); a YAML copy beside it is optional, as long as the generator writes it. Swagger Editor / Swagger UI, Postman, Insomnia, and Apidog all import OpenAPI. OpenAPI 3.2 is out, and [Swagger UI](https://github.com/swagger-api/swagger-ui#compatibility) and [Postman](https://learning.postman.com/docs/integrations/available-integrations/working-with-openAPI) read it; Insomnia and Apidog do not say so in the documentation we found (checked 2026-12-24). Stay on 3.1, which all of them open, until every client your team uses reads 3.2.
3. **One inventory → many clients.** From that OpenAPI (or a single endpoint inventory that generates it), produce:
   - OpenAPI 3.1 (hub)
   - Postman Collection **v2.1** + environment
   - Insomnia export (format 4) + environment
   - Apidog pack = import the **Postman pack** when the auth flow needs scripts (OpenAPI cannot carry them); OpenAPI stays the reviewable description. Never rely on proprietary project dumps as SoT
4. **Bootstrap on the first API Story.** Empty or stub folders are fine on day 0 of coding; the **first** HTTP route that merges must update inventory/OpenAPI + regenerate clients in the **same** change. Then **every** Story that adds, renames, removes, or changes a path/method/header/body updates the pack again — same PR. Never “we’ll fill Postman at the end.”
5. **CI drift gate.** Implementation API repos run a check that regenerates clients and **fails if git would change** generated files, and that inventory paths stay aligned with the framework route table. Stale collections cannot merge.
6. **Environments, not hard-coded hosts.** `baseUrl`, tokens and resource IDs are variables of the environment file. Production secrets never ship in git.
7. **Auth as the product does it.** Document CSRF/cookie vs Bearer in each client README. Wrong auth in the collection lies to the team.
8. **Day evidence.** On API days: contract IDs + regenerated clients + Feature tests. Optional: one happy-path Send in Postman/Swagger against local. Collections are the **human verify plane**; CI Feature tests are the **judge plane**.
9. **Runnable on import.** In Postman: import → pick the local environment → Send works, including the auth flow; for the other clients the table below says what stays manual. Humans type only what nobody can derive: `baseUrl` if it differs, fictional credentials, resource IDs. Everything else is built in (see § Runnable on import).

## Runnable on import

Each concern has one owner, so no client depends on a hand-added header:

| Concern | Owner | How |
|---------|-------|-----|
| `Accept: application/json` | **Server** | API paths answer JSON whatever the client sends: a global (pre-routing) middleware, or the framework's "render JSON when" hook, covers 401/404/422/500. A guest without `Accept` must get a JSON 401, never an HTML error page or a redirect to a web login route the API does not have |
| `Content-Type` on bodies | **Spec + packs** | OpenAPI `requestBody` declares the media type; generated Postman/Insomnia requests set the header, and the gate compares the two, so a type of your own (`application/vnd.api+json`) stands in both. The two kinds of form (`formdata`, `urlencoded`) are the exception: Postman writes their header itself ([request body](https://learning.postman.com/docs/use/send-requests/create-requests/parameters/), checked 2026-12-24). Do not have the server sniff bodies (clients like curl default to form encoding) |
| Cookie-session origin (Sanctum-style SPA) | **Packs + env** | Every session request sends `Origin`/`Referer` from a `frontendUrl` variable. That origin, **with its port**, is in the stateful-domains list in every committed env (`.env.example`, Compose, CI) |
| CSRF token | **Packs** | A generated pre-request script on each unsafe method sets the header. In Postman (Apidog imports it) it fetches the CSRF cookie itself; it stands at the request, so importers keep it, and the token rotates on login, so it is never cached. In Insomnia a script's own request has no cookies, so the script takes the token from the cookies of that host |
| Bearer token | **Packs** | A login script stores the token in the environment; the other requests send it |
| `Idempotency-Key` | **Packs** | `"@attempt"` in the inventory: a script makes one key per attempt and keeps it while the outcome is open (no answer, 202, 408, 409, 425, 429, 5xx), so a retry cannot run the action twice; after any other answer the next send gets a new key. To start a new attempt earlier, empty its `attempt_…` variable |
| Webhooks | **Packs** | A provider calls them without a session: marked `webhook`, they go out without the cookie jar, the bearer token and the CSRF token. Apidog alone sends the cookies all the same: clear them first ([steps](../templates/docs/api-clients/apidog/README.md)) |
| Expected status | **Packs** | Each exact status is a saved answer in the Postman pack, successes first, as long as the inventory names at least one exact success (`201`); `2XX` and `default` are never saved. Apidog takes the first one as the status that it expects, so without an exact success it has none to compare with |

### Which client can run which sign-in

"Runnable on import" is a promise of the Postman and Insomnia packs. Read the others by this table. Both generated examples were run on 2026-12-24, with newman 6.2.3 and Insomnia's inso 13.5.0, against a small server that refuses a wrong origin, a stale CSRF token, a missing bearer token and a webhook that carries a session: every request was accepted, in both modes, and a payment kept its key through a 503, a lost answer and a 409. The cookie-session pack was also imported into the Apidog 2.8.52 application on 2026-12-26 and sent from there ([result](../templates/docs/api-clients/apidog/README.md)). Nobody has yet imported the packs into the Postman and Insomnia applications themselves; what is proved for those two is their command-line runners. The Swagger UI row follows the documentation.

| Client | No sign-in | Bearer token | Cookie session with CSRF |
|--------|------------|--------------|--------------------------|
| Postman (collection + environment) | Runs | Runs; the login stores the token | Runs; each unsafe request fetches its token |
| Apidog (imports the Postman pack) | Runs | Runs once you have seen its script work in your version | Runs; each unsafe request fetches its token. Clear the cookies before a webhook |
| Insomnia (format 4 export) | Runs | Runs; the login stores the token | Runs once the request for the CSRF cookie was sent ([steps](../templates/docs/api-clients/insomnia/README.md)) |
| Swagger UI, or any OpenAPI import | Runs when the server allows the origin | Paste the token under Authorize | Browsing only: no `Origin`, no CSRF token |

Generator: the template `generate-api-clients.mjs` writes all of these files from `inventory.json`. Gate: the template `check-api-clients.mjs` fails when a client file is missing, left over or lacks a request of the inventory, when an environment leaves the address of a request empty, when a body goes out as another type than the description says, when a webhook takes the session along, when an environment file, or a header or a query of the inventory, holds a secret, when an environment would send a sign-in over `http://` to a host outside your network, and, with `inventory.auth = "cookie-session"`, when a session request lacks `Origin` or an unsafe one lacks the CSRF pre-request. Server side: one Feature test sends a guest request **without** `Accept` and asserts a JSON 401. Evidence: one scripted smoke (CSRF → login → `GET` current user → logout) against local with no hand-added headers.

Product template: [`templates/docs/api-clients/`](../templates/docs/api-clients/README.md).  
Scripts to copy into the API repository: [`generate-api-clients.mjs`](../templates/implementation/scripts/generate-api-clients.mjs) and [`check-api-clients.mjs`](../templates/implementation/scripts/check-api-clients.mjs); they run in [`templates/implementation/github-actions/backend-ci.yml`](../templates/implementation/github-actions/backend-ci.yml).

## Forbid

| Forbid | Why |
|--------|-----|
| Deferring collections until actor/ship day | Unusable mid-build; drift accumulates |
| Hand-maintaining three full collections as independent SoTs | Drift; wrong paths ship |
| Committing tokens, cookies, webhook secrets, or real PII | Security / COMPLIANCE |
| Replacing Feature/CI tests with “I clicked Send” | Builder-only verification |
| OpenAPI that invents fields not in the contract | Cross-surface breakage |
| “Auto sync from production URL” as SoT in Apidog/Swagger | Live scrape ≠ contract |
| Skipping the CI drift check | Stale packs merge silently |
| A pack that needs hand-added headers or copied tokens before the first Send | Every importer repeats the same manual steps, and the first guest call fails confusingly |

## Best practices

### OpenAPI / Swagger

- Keep `openapi: 3.1.0` (or the line your tools pin); bump `info.version` when the **description** of the API changes.
- List `servers` with clear descriptions (local / staging); use variables, not secrets.
- Path item parameters for `{id}`-style segments; reusable pieces under `components` when they repeat.
- Operation `summary` / `description` carry expected status and business `code`s the UI branches on.
- Import the same file into [Swagger Editor](https://editor.swagger.io/) for a quick read; Swagger UI for browse — still regenerate from inventory/contract, do not edit only in the UI.

### Postman / Insomnia / Apidog

- Folders match contract sections.
- Fictional example bodies only (`@example.test`).
- Example bodies use the contract's current field names: when a contract type changes (a field renamed or merged), update the inventory's examples in the same change, and write the request schema beside it: the kit's generator refuses an example that does not fit, and one of your own should too, so a stale field fails the build. Schemas allow extra properties by default, so check examples strictly (no unknown fields) for every type the contract closes.
- One `Idempotency-Key` per intentional money/job action, the same for its retries (`"@attempt"` in the inventory). `"@uuid"` is new on every send, so it is for a request ID.
- After contract change: regenerate → re-import or refresh → smoke one path.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| “Collections later when FE is ready” | Backend owns the pack from first route |
| Editing only inside Postman/Apidog cloud | Change contract → inventory → regenerate → commit |
| OpenAPI without path parameters for `{id}` | Declare them; clients need them |
| Inventory missing new artisan/framework routes | CI route-parity fails until inventory catches up |
| Same Idempotency-Key forever, or a new one on a retry | One per user action, reused on its retries (`"@attempt"`) |
| HTML 500 `Route [login] not defined` for a guest without `Accept` | Server forces JSON on API paths before routing (§ Runnable on import) |
| Login returns 200, next call 401 (cookie session) | The frontend origin's **port** is missing from the stateful-domains list in Compose/env, or the pack sends no `Origin` |

## Related homes

- [`api-design.md`](api-design.md) — how the HTTP API should look
- [`api-readiness.md`](api-readiness.md) — local / CI / staging smoke bar
- [`verification-engineering.md`](verification-engineering.md) — criteria → evidence
- [`cross-surface-compatibility.md`](cross-surface-compatibility.md) — FE/BE handshake
- Day pipeline: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) API + clients gate
- Product `docs/API_CONTRACT.md` · Feature tests · 09-CI-CD
