# API description + clients — import packs

**Purpose:** from the **first** landed HTTP route, keep an always-current OpenAPI Description and one-click imports for Postman, Insomnia, and Apidog. Humans can open the pack any day of the build — not only at ship.

**Source of truth:** product `docs/API_CONTRACT.md` (human) → inventory / **OpenAPI 3.1** (machine hub) → generated Postman / Insomnia / Apidog env. Never invent endpoints in a client folder.

**Standards:** [OpenAPI](https://www.openapis.org/) · [learn.openapis.org](https://learn.openapis.org/) · [Swagger](https://swagger.io/)

**Judgment:** [`software-factory-all-in-one/07-judgment/api-clients.md`](../../software-factory-all-in-one/07-judgment/api-clients.md)

## Layout

```text
docs/api-clients/
  README.md
  inventory.json            ← edit this; start from inventory.example.json
  openapi/                  ← OpenAPI 3.1 hub (`openapi.json`) — Swagger/Postman/Insomnia/Apidog
  postman/                  ← Collection v2.1 + environment
  insomnia/                 ← export format 4 + environment
  apidog/                   ← imports the Postman pack (scripts) + env notes
```

## Runnable on import

In Postman and Insomnia: import → pick **local** → Send works, auth flow included; what each client leaves to you is in [the sign-in table](../../software-factory-all-in-one/07-judgment/api-clients.md#which-client-can-run-which-sign-in). The server answers JSON on API paths without an `Accept` header; packs set `Content-Type`, `Origin`/`Referer` (`frontendUrl`), the CSRF token of each unsafe request and the key of each attempt. Humans type only `baseUrl` and `frontendUrl` when theirs differ (`frontendUrl` must be an origin, with port, in the server's stateful-domains list, for example `http://localhost:5173` for a Vite frontend), fictional credentials and resource IDs. Set `"auth": "cookie-session"` in `inventory.json` for Sanctum-style SPAs so `check-api-clients` enforces it. Judgment: [`api-clients.md` § Runnable on import](../../software-factory-all-in-one/07-judgment/api-clients.md#runnable-on-import).

## The inventory

Copy [`inventory.example.json`](inventory.example.json) to `inventory.json` and list your own requests; `generate-api-clients.mjs` writes every other file from it. The `*.template.*` files in the folders are what the generator makes of the example, so you can see the result before you have a route.

| Field | Meaning |
|-------|---------|
| `auth` | `cookie-session`, `bearer` or `none`; what each client can do with it: [which client can run which sign-in](../../software-factory-all-in-one/07-judgment/api-clients.md#which-client-can-run-which-sign-in) |
| `baseUrl`, `frontendUrl` | The local addresses, without a path (`http://localhost:8000`) |
| `csrfPath`, `sessionCookie` | Cookie sessions only: where the CSRF cookie comes from, and the name of the session cookie |
| `folders[].requests[]` | `name`, `method` and `path` (`{orderId}` for a parameter, never `:orderId`; it becomes a variable to fill in; `{token}` and `{user-id}` become `path_token` and `path_user_id`) |
| `query`, `headers` | Example values, as an object. The header value `"@attempt"` is for an `Idempotency-Key`: one UUID for one attempt, sent again on a retry until the server has decided (no answer, 202, 408, 409, 425, 429 and 5xx leave that open); it stands in an `attempt_…` variable, and emptying that starts a new attempt. `"@uuid"` is a new UUID on every send, for a request ID. `"@secret"`, in a header or a query, is for a key or a token such as `X-Api-Key`: it becomes an empty variable (`secret_x_api_key`) whose value you fill in in your client. The check refuses the key itself here. `Authorization`, `Cookie` and the CSRF headers are refused: `auth` signs in, and this file is committed. So are `Host` and `Content-Length`, which the client writes |
| `body` or `form` | A JSON body, or the fields of a form, where `"@file"` marks a file to upload. In every example value, `{{orderId}}` is the variable of that name in the environment, such as the one that the path parameter `{orderId}` makes; any other text, `{{name}}` included, arrives as you wrote it. A JSON type of your own (`application/vnd.api+json`) goes into `headers` as `Content-Type`, and the description takes it over |
| `responses` | Status and what it means, in made-up words and values: the packs repeat it |
| `schema` | A JSON Schema (2020-12) of the body or the form. Without it, one is worked out from the example (from every element of a list, so show each kind of element that the API takes). The example must fit it, so a field that the contract renamed fails the build. Every word that limits a value is compared by the rules of the standard; `format` and the notes for people (`title`, `example`, `x-…`) limit nothing. Any other word is refused with its reason: `$ref` and `$defs` (write the part out), `unevaluatedProperties` (name every field in `properties`, beside `"additionalProperties": false`), `nullable` (use `"type": ["string", "null"]`), a misspelt one. In a form, a field counts as text and as the number or the true or false that it spells, and `tags[]`, `tags[0]` and `user[name]` as the list and the object that the server makes of them (numbers with a gap, such as `qty[42]`, may be either). Of an uploaded file and of a text with a variable only the type is compared; the name of a field is compared as it stands |
| `public` | No sign-in needed. `webhook`: `true` for a request that a provider sends, so it goes out without cookies and tokens; the provider's own signature header stands in `headers`, with a fictional value (a secret that it sends as it is, such as `X-Webhook-Secret`, is `"@secret"`). A path that speaks of a webhook needs it, with `false` when a person who signed in calls it, such as a list of webhooks. With `bearer`, `{{token}}` is refused in the values of both, and in every `query`, because an address stays in logs. Everywhere, a variable inside the name of another (`{{to{{id}}ken}}`) is refused |
| `tokenFrom` | Bearer only, on the login request: where the token stands in the answer, such as `data.token` |

Any other field is refused, so a misspelt one cannot be left out without a word. A name that starts with `_` or `$` is yours, for a note.

## Cadence (non-negotiable)

| When | Action |
|------|--------|
| First API Story merges | Bootstrap inventory + generate all packs in the **same** PR |
| Any route/method/header/body change | Update inventory → regenerate → commit generated files |
| Before merge | CI `check-api-clients` must pass (no drift; route parity) |

## How to use

1. Once, copy [`generate-api-clients.mjs`](../../software-factory-all-in-one/templates/implementation/scripts/generate-api-clients.mjs) and [`check-api-clients.mjs`](../../software-factory-all-in-one/templates/implementation/scripts/check-api-clients.mjs) into `scripts/` of the API repository. After that, regenerate with `node scripts/generate-api-clients.mjs`. The check writes nothing into this folder: it generates into a temporary one (`--out <folder>`) and compares both ways, so a file that nobody generates any more fails too. An environment file of your own (staging) may stay. It is committed too, so a variable whose name speaks of a token, a password or a key, and any that Postman marks as secret, stays empty there; the value lives on your computer (in Postman the local value, in Insomnia a private environment). Unless `auth` is `none`, an address outside your own network starts with `https://`.
2. Import the file for your tool (see each folder README), or open `openapi/openapi.json` in [Swagger Editor](https://editor.swagger.io/).
3. Select the **local** environment; never commit real secrets (the check finds those in environment files and in the headers and queries of the inventory, the secret scan of CI most of the others).

## After a contract change

Same PR / Story: update `API_CONTRACT.md` → update inventory → regenerate → Feature tests green → optional one Send in Postman/Swagger.
