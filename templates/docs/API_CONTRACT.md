# API Contract — {{PRODUCT}}

> ⚠️ **Planning only.** This repository is for product planning only. It is **not** the implementation repository.

| Field | Value |
|-------|-------|
| Document | API Contract (frontend ↔ backend) |
| Product | {{PRODUCT}} |
| Status | Draft |
| Consumers | {{FRONTEND}} frontend |
| Provider | {{BACKEND}} API |
| Source of truth | [`requirements.md`](../requirements.md), [`SRS.md`](SRS.md) |

This document is the single agreement between the frontend and backend. Any change to an endpoint, field, or error is made **here first**, then implemented on both sides. It is the only endpoint list; [SRS §7](SRS.md#7-api-outline) points here.

---

## 1. Conventions

| Topic | Rule |
|-------|------|
| Base URL | `/api/v1` |
| Format | JSON, UTF-8. |
| Field names | Follow the backend framework's default (for example `snake_case`). |
| IDs | Opaque strings; the frontend never parses or builds them. |
| Timestamps | ISO 8601 in UTC. |
| Nullability | Optional fields are always present with `null`, never omitted. |
| Localization | `Accept-Language` selects the language of validation and error messages. |
| Versioning | Breaking changes need `/api/v2`; additive changes are allowed, and the frontend ignores unknown fields. |
| Resource paths | Plural nouns for collections (`/jobs`, `/jobs/{id}`); nest only for real ownership; no RPC verbs in paths (`/createJob` ❌). |
| HTTP semantics | GET/HEAD safe (no side effects); PUT/DELETE idempotent; POST for non-idempotent creates; PATCH for partial updates. |
| Lists | Every list is paginated, and the server enforces a maximum page size. Default: an opaque `next` cursor. Page numbers only for small lists that change slowly. |
| Repeated requests | Payments, job starts and other requests that must not run twice take an `Idempotency-Key` header (a new random one for each thing the person wants done, the same one for every retry of it until the outcome is known, without personal data). The server keeps it for {{IDEMPOTENCY_TTL}} (default 48 hours) with a hash of the request: the same request gets the first result again, another body gets 422 `idempotency_key_reused`, and while the first still runs 409 `request_in_progress` with `Retry-After`. |
| Lost updates | A record that people edit returns an `ETag`; its update sends `If-Match`. |
| Input limits | Every string, array and number in a request states its maximum. |
| Caching | A response with personal data sends `Cache-Control: no-store`. |
| Consumer tasks | Each endpoint group states which consumer tasks it enables (API-as-UI). |
| Docs currency | This file is the agreement; keep it current the same day as the change. Optional OpenAPI is a **view** of this contract — never a second SoT. |

The rows on lists, repeated requests, lost updates, limits and caching are defaults (factory [`07-judgment/api-design.md`](../software-factory-all-in-one/07-judgment/api-design.md) § Wire conventions). Change one here when this product needs another, then apply it to every endpoint.

### 1.1 Response Envelope

Use the framework's default resource format; no custom envelope.

### 1.2 Errors

Every error has one shape, `application/problem+json` ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)). The frontend decides by `code`, never by the text; `errors` appears only with `422`, one entry per field.

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "Check the marked fields.",
  "code": "validation_failed",
  "errors": [{ "field": "email", "code": "required", "message": "Enter your email address." }]
}
```

| HTTP | `code` | When |
|------|--------|------|
| 401 | `unauthenticated` | Not signed in or session expired. |
| 403 | `forbidden` | Not allowed. |
| 404 | `not_found` | Does not exist or is not visible to the user. |
| 409 | `conflict` | The record's state does not allow it, for example an order that is paid already. Final, except with the code `request_in_progress`: then send the same request with the same key again. |
| 412 | `precondition_failed` | Someone else changed the record first; load it again. |
| 422 | `validation_failed` | Field validation errors. |
| 429 | `rate_limited` | Too many requests; respect `Retry-After`. |
| 500 | `server_error` | Unexpected error; show a retry option. The answer carries the request's number for support. |

Error messages never contain personal data or internal details: a fixed text for each code, never the text of the exception, a query, a path or what another service answered.

**What the client does by itself.** No answer, `request_in_progress`, `429` and `5xx` (apart from a code that this contract calls final, such as a refund the provider refused): the same request again, with the same `Idempotency-Key` where the route takes one, after growing waits with some chance in them (or the time in `Retry-After`), {{RETRY_LIMIT}} times at most (default three). Every other `4xx` is final: show it, and let the person correct it. A request that changes something and has no key is never repeated by itself.

## 2. Authentication

How the frontend signs in and sends credentials (prefer HTTP-only cookie sessions over tokens in browser storage).

## 3. Data Types

<!-- One block per type, exactly as the API returns it. Prototype mocks copy these shapes. -->

## 4. Endpoints

### 4.1 {{AREA}} (F-01)

| Method | Path | Body | Success |
|--------|------|------|---------|
| GET | `/{{RESOURCE}}` | — | `200` |

## 5. Main Flow (sequence)

1. The ordered calls of the core user flow.

## 6. Ownership and Working Agreement

| Topic | Backend developer | Frontend developer |
|-------|-------------------|--------------------|
| This contract | Drafts new or changed endpoints | Reviews and approves before implementation |
| Validation | Authoritative, server-side | UX only, shows `422` errors |
| Business rules | Implements all of them | Never re-implements them |
| Mock data | Provides example responses | Builds screens on mocks until the endpoint is live |

### 6.1 Change Process (contract-first)

Design bar (consumer tasks, naming, method semantics): factory `07-judgment/api-design.md`.

1. Whoever needs a change opens a pull request that edits **this file only**.
2. The other developer approves it. No code is written against an unapproved change.
3. Both implement in parallel: the backend builds the endpoint; the frontend builds against mocks in the new shape.
4. Integrate, run the main flow (§5) end to end, then remove the mock.
