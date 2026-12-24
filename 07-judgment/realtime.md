# Judgment — realtime (WebSockets, SSE)

Use this when adding or changing **live** channels: WebSockets, Server-Sent Events (SSE), or similar push streams. Polling REST is not covered here — open [`api-design.md`](api-design.md) for request/response APIs.

**When this applies:** chat, live dashboards, collaborative edits, notify streams, device telemetry; choosing WS vs SSE; reconnect and auth design; backpressure incidents.

**Pairs with:** [`api-design.md`](api-design.md) · [`api-readiness.md`](api-readiness.md) · [`threat-modeling.md`](threat-modeling.md) · [`enterprise-system-design.md`](enterprise-system-design.md) · [`cross-surface-compatibility.md`](cross-surface-compatibility.md).

**Do not duplicate** framework WS adapters in technology packs — open those for APIs. This guide is the **realtime contract**.

**Last checked:** 2026-12-24.

---

## 1. Rules

1. **Authenticate the channel.** Tickets / cookies / tokens are validated on connect (and re-validated on resume when the product requires it). An open socket is not anonymous by default for private data. A browser sends its cookies with a WebSocket handshake from any site, and CORS does not apply, so compare the `Origin` header with an exact allow-list on every handshake and refuse the rest.
2. **Authorize per subscription.** Joining a room or topic checks the same rules as the equivalent HTTP read; do not trust client-supplied “channel ids.”
3. **Reconnect is normal.** Clients must reconnect with backoff + jitter; servers must tolerate duplicate connects from the same user.
4. **Events are idempotent at the consumer.** Deliver at-least-once unless you have a stronger guarantee; clients dedupe by event id / version.
5. **Backpressure is designed.** Slow clients must not unbounded-buffer the server; drop, disconnect, or coalesce with a documented policy.
6. **Prefer SSE for one-way server→client** when that is enough; use WebSockets when you need bidirectional or binary frames — do not default to WS for every “live” badge.
7. **Heartbeats / idle timeouts** match proxy and load-balancer limits; document max idle and ping interval.

---

## Prefer / avoid

| Prefer | Avoid |
|--------|-------|
| Short-lived connect tickets + normal session auth | Long-lived tokens only in the query string (logs, Referer) |
| Event envelopes with `id`, `type`, `payload`, `ts` | Ad-hoc JSON with no id for dedupe |
| Explicit subscribe/unsubscribe messages | Implicit “send everything to everyone” |
| Coalesce high-frequency updates (last-write or snapshots) | Per-keystroke full-state dumps with no limit |
| Contract tests for reconnect and auth failure | Happy-path demo only |

---

## Checklist

- [ ] Connect path rejects unauthenticated / unauthorized users with a clear close code or SSE error.
- [ ] A handshake from a foreign `Origin`, sent with a valid session cookie, is refused (test it).
- [ ] Reconnect + duplicate-delivery tested; client dedupes by id.
- [ ] Idle / proxy timeout behavior verified in staging (not only localhost).
- [ ] Backpressure or max-buffer policy documented and enforced.
- [ ] No secrets in query strings that intermediaries log.
- [ ] Threat model updated for the new trust boundary ([`threat-modeling.md`](threat-modeling.md)).
- [ ] FE and BE agree on event shapes ([`cross-surface-compatibility.md`](cross-surface-compatibility.md)).

---

## Common mistakes

| Mistake | Cost | Prevention |
|---------|------|------------|
| Auth only on first HTTP upgrade, never on resume | Stale sessions keep streaming | Re-check on reconnect / ticket TTL |
| No event ids | Double-apply on retry | Idempotent consumers |
| Unbounded server buffers | OOM under slow clients | Cap, drop, or disconnect |
| Tokens in query strings | Leak in access logs | Header / cookie / first-message auth |
| Treating realtime as “just WS” | Extra complexity for one-way feeds | SSE when enough |

---

## Sources

| Claim area | Official URL | Checked |
|------------|--------------|---------|
| WebSockets API (MDN) | https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API | 2026-12-05 |
| RFC 6455 The WebSocket Protocol | https://datatracker.ietf.org/doc/html/rfc6455 | 2026-12-05 |
| Origin check, cross-site WebSocket hijacking (OWASP) | https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html | 2026-12-24 |
| Server-sent events (WHATWG HTML) | https://html.spec.whatwg.org/multipage/server-sent-events.html | 2026-12-05 |

## Kit homes

- [`api-design.md`](api-design.md) · [`api-readiness.md`](api-readiness.md)
- [`threat-modeling.md`](threat-modeling.md) · [`enterprise-system-design.md`](enterprise-system-design.md)
- [`cross-surface-compatibility.md`](cross-surface-compatibility.md)
- [`integration-engineering.md`](integration-engineering.md) — when the stream is a partner webhook alternative
