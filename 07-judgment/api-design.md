# Judgment — API design (consumer-first REST and agent-tool craft)

Absorb **API design** craft as **judgment only**. Map it onto planning `API_CONTRACT.md`, SECURITY, FEATURE Design/Integration gates, and the day pipeline — never vendor a course PDF, SOAP/gRPC tutorial tree, or a second OpenAPI bible beside the contract.

**When this applies:** any day that **adds or changes** HTTP endpoints, error codes, auth headers, resource shapes, or versioning rules, or tools an AI agent calls (an MCP server, § Agent-facing tools). Pure internal refactors with no contract change: mark **N/A**.

Pairs with:

- [`api-readiness.md`](api-readiness.md) — environments / CI / smoke (ship readiness)
- [`cross-surface-compatibility.md`](cross-surface-compatibility.md) — sibling consumers (integration honesty)
- [`integration-engineering.md`](integration-engineering.md) — any external partner (adapters, retries, SoR)

This file is the **design bar** (how the interface should look and behave for humans and clients).

## Problem this prevents

APIs that are “correct” in code but hostile to consumers: RPC verbs in paths, wrong HTTP method semantics (unsafe GET, non-idempotent PUT), vague errors without stable `code`s, docs that drift from reality, breaking changes without a version story, and security theater (passwords in headers, Digest/Basic as “good enough”). Joint FE/BE testing then fails late.

## Adopt (map onto existing docs)

| Practice | Pass when | Where |
|----------|-----------|--------|
| **Consumer-first** | Before new endpoints, name who consumes them and which **tasks** they complete (not “expose the table”) | Contract § + Design note |
| **API as UI** | Paths, fields, and errors are scannable; a new developer can call the happy path from the contract alone | `API_CONTRACT` + mocks |
| **Resource orientation** | Collections are plural nouns; IDs in the path; nesting only when ownership is real (avoid deep `/a/{id}/b/{id}/c/...` trees) | Contract paths |
| **HTTP method semantics** | GET/HEAD **safe**; PUT/DELETE **idempotent**; POST for non-idempotent creates; PATCH for partial updates — matches what the server actually does | Contract + BE tests |
| **Status + stable error `code`** | Success/error status codes match intent; machine-readable `code` strings; messages never leak PII or stack traces | Contract § Errors + SECURITY |
| **Content-Type honesty** | Requests/responses declare the media type the handler actually parses; no “JSON body with form Content-Type” | BE validation |
| **Idempotency where earned** | Money, queue starts, checkouts, and other unsafe retries take an idempotency key (or equivalent) as the product already requires | Contract + payments/booking |
| **Versioning honesty** | Additive fields OK (consumers ignore unknown); breaking changes need a new major (`/api/v2`) or a coordinated dual-seat release | Contract § Versioning |
| **Docs = the agreement** | Contract (and any published docs) stay **current the same day** as the change; “Getting started” examples use fictional data only | Contract + day summary |
| **Authn ≠ authz** | Authentication proves identity; authorization proves permission — every mutating route has an owner check | SECURITY + BE TESTING |
| **Protocol choice via ADR** | REST vs GraphQL vs gRPC is a **stack/ADR** decision from requirements — not fashion mid-Story | [`stack-selection.md`](stack-selection.md) + DECISIONS |

### Wire conventions (defaults when the contract has no house rule)

Pin each choice once in the contract's conventions section, then apply it to every endpoint. A product that already has its own shape keeps it; these are the defaults to propose when it has none.

| Concern | Default | Why |
|---------|---------|-----|
| **Error body** | `application/problem+json` per RFC 9457 (which obsoletes RFC 7807): `type`, `title`, `status`, `detail`, plus the contract's stable `code` and, for validation, an `errors` array of `{ field, code, message }` | One shape every client parses; field errors map straight to form fields |
| **Lists** | Every list is paginated with a server-enforced maximum page size. Large or frequently appended collections use **keyset (cursor) pagination**: an opaque `next` cursor over a stable, unique sort key (for example `(created_at, id)`). Offset pagination only for small, slow-changing lists. Return a total count only when it is cheap and a screen needs it | Offset pages get slow and skip or repeat rows while data changes |
| **Lost updates** | Mutable resources a person edits return an `ETag`; updates send `If-Match` and get `412 Precondition Failed` when someone else changed it first. Pairs with the version check in [`database-engineering.md`](database-engineering.md) | Two tabs or two staff silently overwrite each other otherwise |
| **Caching** | Responses with personal data send `Cache-Control: no-store` (or `private` when a browser cache is intended); public, cacheable GETs send a validator (`ETag` or `Last-Modified`) so clients get `304 Not Modified` | Shared caches must never hold one user's data for another |
| **Throttling** | `429 Too Many Requests` with `Retry-After`, and a stable error `code` the client can show calmly | Clients back off instead of hammering |
| **Long-running work** | `202 Accepted` with a status resource the client polls, or a webhook ([`asynchronous-request-reply`](../architecture-patterns/asynchronous-request-reply/README.md)) | No request held open past the gateway timeout |
| **Retirement** | A deprecated endpoint sends `Deprecation` (RFC 9745) and `Sunset` (RFC 8594, not earlier than the deprecation date) plus a `Link` to the migration note, and the contract records the dates | Consumers learn about the removal from the response, not from the outage |
| **Credentials** | Tokens and API keys travel in headers or cookies, never in the query string | Query strings land in logs, history and referrers |
| **Bounded inputs** | Every request schema bounds what it accepts: strings have a maximum length, arrays a maximum item count, numbers a range, and patterns are anchored and simple. One test walks every route's schemas and fails on an unbounded field: a string without a maximum length, an array without a maximum item count, a number without a range, an object that allows unlisted properties. For JSON Schema, also compile each schema against Ajv's secure meta-schema, which catches unsafe patterns and formats but does not on its own require every bound | Oversized payloads and catastrophic regular expressions (ReDoS) take a service down with one request |
| **Writable fields** | Each create or update names the fields a client may set; the handler binds only those (OWASP API3:2023, broken object property level authorization) | A client cannot set `role`, `owner_id` or `price` by adding them to the body |

### OpenAPI / Swagger (optional)

OpenAPI may be **generated from** or kept as a **view of** the planning contract for interactive try-outs. It is **never** a second source of truth. Dual-editing contract + OpenAPI by hand is forbidden (drift).

### Hypermedia / HATEOAS (optional, rarely earned)

Useful for highly generic clients discovering actions at runtime. For a first-party SPA/mobile that already knows routes from the contract, **do not** require HATEOAS envelopes. Prefer stable paths + error codes. If a product truly needs hypermedia, pin it in an ADR — never as silent default.

### Agent-facing tools (MCP servers)

When the product exposes tools for AI agents through a [Model Context Protocol](https://modelcontextprotocol.io/specification/2026-07-28) server, the consumer is a model. On every transport the consumer-first, bounded-input, writable-field and docs rules above still apply, and authn/authz is checked on every call exactly as on the HTTP routes. The HTTP wire conventions (status codes, `ETag`, caching headers) apply only to a Streamable HTTP server, not to a stdio one. Add these rules:

| Concern | Rule | Why |
|---------|------|-----|
| **Task-shaped tools** | Name the tasks agents will do first. Then balance broad coverage, which lets an agent compose operations, against a few workflow tools for tasks that would otherwise take a long chain of calls. Do not dump the database or the module list as tools | Coverage keeps agents flexible, and workflow tools make the common tasks reliable. Which mix works best depends on the client |
| **Names** | `{service}_{verb}_{resource}` in snake_case (`orders_list_open`), unique within the server, 1–128 characters from `A–Z a–z 0–9 _ - .` | Agents load several servers at once, and a bare `create_issue` collides |
| **Description = behaviour** | The description says exactly what this tool does, what it returns and its limits. It never mentions or changes another tool ([vetting table](agent-skills.md#vetting-before-you-install-skills-agents-mcp-servers-hooks), tool poisoning) | The description is the model's only manual |
| **Bounded output** | Lists take a `limit` with a small default (20–50) and a server maximum, and return a cursor or `has_more`. Responses default to the fields a task needs. Use `outputSchema` with `structuredContent` when callers parse the result | Large dumps fill the agent's context and push out the task |
| **Errors the model can act on** | Failures of the tool itself (validation, upstream errors, business rules) return in the result with `isError: true` and a next step ("use `status=open` to narrow"). JSON-RPC errors are only for protocol faults (an unknown tool, a malformed request). No stack traces or personal data | The client passes tool errors back to the model so it can correct itself |
| **Annotations are hints** | Set `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint` honestly. The defaults assume the worst: writes, destructive, not idempotent, open world. Never rely on them for security, because clients must treat them as untrusted from untrusted servers | Hosts use them to decide when to ask the person. Authorization still lives in the server |
| **No session** | Since 2026-07-28 there is no handshake: every request names its version and the client's capabilities, and may reach another process than the one before. Keep nothing between calls; what a later call needs is an ID that a tool returns and takes as an argument. While your users' clients still open with `initialize`, answer both; the official SDKs do | State in a connection is lost behind a load balancer or after a restart |
| **Transport safety** | Streamable HTTP servers validate the `Origin` header on every connection and answer `403` when it is invalid. When they run locally they bind to `127.0.0.1`, not `0.0.0.0`, and they authenticate every connection. A stdio server writes only protocol messages to stdout and logs to stderr | Blocks DNS-rebinding attacks from web pages. A stray `print` corrupts the stdio stream |
| **Agent eval** | Before release, write about 10 questions a real user would ask. Each one needs several read-only tool calls and has one stable answer you can check by string match. Run them through an agent that uses only the server, and fix the tools where it fails. When the server's main tasks write (sending, creating, paying), also run those tasks against a sandbox or fake and check the resulting state, never against production | The tools are proven by an agent completing tasks with them, not by unit tests of the handlers |

## Forbid

| Forbid | Why |
|--------|-----|
| Designing endpoints as a dump of DB tables / internal module names | Leaks internals; breaks when schema moves |
| Unsafe GET/HEAD (mutations, credit spend, sends mail) | Breaks caches, crawlers, retries |
| Treating Digest Access / Basic-over-HTTP as production auth for modern SPAs | Weak or obsolete vs cookie sessions / OAuth / current stack pin |
| Requiring HATEOAS on every JSON API “because REST maturity level 3” | Over-engineering for owned clients |
| Hand-maintaining OpenAPI **and** `API_CONTRACT.md` as twin SoTs | Silent drift |
| Shipping breaking JSON without version bump or paired consumer Stories | Cross-surface failure |
| Putting PII or secrets in error bodies, logs, or example docs | COMPLIANCE / SECURITY |
| Dumping OSI/SOAP/course slides into the repo as AGENTS | Judgment only; forever-generic |

## Professional bar (checklist)

Before Done on a Story that changes the HTTP surface:

- [ ] Consumers + tasks named (or N/A — internal-only, no new surface)
- [ ] Paths are resource-oriented; methods match safe/idempotent semantics
- [ ] Error table covers the new failure modes with stable `code`s, in the contract's one error shape
- [ ] New lists are paginated with a maximum page size; editable resources guard lost updates; only allowlisted fields are writable
- [ ] Authn/authz and owner scoping proven in tests
- [ ] Contract updated **first**; sibling notified (cross-surface judgment)
- [ ] Examples/mocks fictional; no real PII
- [ ] Versioning rule respected (additive vs breaking)
- [ ] API readiness still green ([`api-readiness.md`](api-readiness.md))
- [ ] Agent-facing tools (or N/A): task-shaped, prefixed names, bounded output, `isError` results, honest annotations, `Origin` checked, agent eval passed

## Day workflow hook

When must-finish adds/changes endpoints or contract shapes:

1. Open this file + product `API_CONTRACT.md` + [`api-readiness.md`](api-readiness.md) + [`cross-surface-compatibility.md`](cross-surface-compatibility.md).
2. Apply the design bar **before** coding the handler.
3. Cite design evidence in the day summary (or **N/A — no HTTP surface change**).
4. Candor: refuse “just expose the model” designs — propose resource + task-shaped endpoints (SF-07).

## Related homes

- Method: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md) (API readiness gate includes this design bar)
- Templates: `templates/docs/API_CONTRACT.md`, `templates/docs/SECURITY.md`, BE `TESTING.md`
- Lessons: prefer one transferable bullet over course dumps in [`06-LESSONS.md`](../06-LESSONS.md)

## Sources (checked 2026-11-30)

- RFC 9110 *HTTP Semantics* (conditional requests, `412`, `304`); RFC 9457 *Problem Details for HTTP APIs*; RFC 9745 *The Deprecation HTTP Response Header Field*; RFC 8594 *The Sunset HTTP Header Field*; RFC 6585 (`429`).
- OWASP [API Security Top 10 (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/) — API3 broken object property level authorization.
- roadmap.sh [API Design](https://roadmap.sh/api-design) roadmap — topic map only.
- Model Context Protocol specification 2026-07-28 (checked 2026-12-24): [Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) (tool names, `isError` results, annotations untrusted), [Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) (`Origin` check, localhost binding), [stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio) (stdout rule), [Overview](https://modelcontextprotocol.io/specification/2026-07-28/basic) (statelessness), [Versioning](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) (both eras) and the [schema](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/schema/2026-07-28/schema.ts) (`ToolAnnotations` defaults); task-shaped tools and the agent eval from Anthropic's `mcp-builder` in [anthropics/skills](https://github.com/anthropics/skills) (all checked 2026-12-10).
