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

## Checklist: chat

1. **Chat history and sending require server-checked membership for each conversation, never a trusted client channel ID.** Mistake: join accepts any room ID and streams private messages to outsiders. Proof: outsider session reads and posts to a seeded chat; expect denial and no history.
2. **Live handshakes allow only exact-listed origins, even with a valid cookie, so another site cannot open a socket as the user.** Mistake: any site connects with cookies because sockets seem exempt from CORS. Proof: foreign-origin handshake with a valid cookie must be rejected.
3. **Removing or blocking a member ends the live stream and refuses sending, history and reconnect at once, on every server.** Mistake: an open socket keeps receiving messages after the member is removed. Proof: remove a connected member, send a message, confirm nothing arrives and reconnect fails.
4. **Retried or double-clicked sends with the same client ID store and broadcast one message and return the original result.** Mistake: each click or retry adds another message copy. Proof: submit one client ID twice, including after timeout; history and feed each show one message.
5. **Each conversation has a server-assigned sequence; clients sort by it, drop duplicate event IDs, and resync on gaps.** Mistake: clocks order messages, so late or duplicate events reshuffle the transcript. Proof: inject shuffled duplicate events with skewed clocks; every client shows one identical order.
6. **History loads in 50-message cursor pages without gaps or duplicates; an empty chat says so.** Mistake: offset paging skips or repeats older messages while new ones arrive. Proof: seed 200 messages, page through while sending new ones, and verify one complete ordered transcript.
7. **Reconnect checks membership again, resumes from the last sequence, fetches misses, and retries with jittered backoff, avoiding loss and duplicates.** Mistake: reconnect only listens for new events, skipping messages sent during the outage. Proof: drop a client while messages arrive; reconnect and see each once in order.
8. **Slow clients hit a buffer cap and are dropped or coalesced without delaying others; memory stays bounded.** Mistake: the server buffers every update for a dead phone until memory runs out. Proof: stall a reader in a burst; memory stays flat and others receive.
9. **Idle connections close within two heartbeat intervals; timing fits the proxy and load-balancer limits and is documented.** Mistake: messages vanish into dead sockets because no ping notices a silent drop. Proof: block heartbeats in a staging proxy; connections close and reconnect within the interval.
10. **Messages cap at 4,000 characters and 10 per 10 seconds per user; empty or oversized text returns an error.** Mistake: oversized payloads or message floods freeze others and fill storage. Proof: empty, oversized, and fast bursts each get a reason while others stay connected.
11. **Messages show sending, sent, or failed; a failed send keeps its text and retries same ID without duplicating.** Mistake: a failed send looks delivered or clears text, forcing retyping. Proof: force a failure, see failed state and kept text, then retry for one message.
12. **Deleting removes the body from history and live events; only the author or a moderator can delete.** Mistake: delete hides the bubble locally while the API still serves the message. Proof: delete as author; another member's history omits it, and another role cannot delete.
13. **Blocking stops new direct messages and hides presence immediately without telling the blocked person; reports reach only moderators.** Mistake: blocking only hides the chat while messages still arrive. Proof: block one side, send from the other; expect rejection, no delivery, and a moderator-only report.
14. **Unread counts agree across devices and clear only when seen; push previews hide message text by default.** Mistake: read messages stay bold on another device or lock-screen previews expose text. Proof: read on one device, check the other, confirm default notifications contain no body.
15. **Presence and typing expire within 10 seconds, show only to members, are never stored, and hide after a block.** Mistake: 'online' sticks forever after a crash or typing indicators appear in history. Proof: disconnect ten seconds; presence clears, and reloaded history shows no typing.
16. **One-way feeds use server-sent events when replies use ordinary requests; WebSockets cover two-way streams, binary data, or proven latency needs.** Mistake: every live badge becomes a WebSocket with its own reconnect bugs. Proof: inspect each live path's transport; only genuinely two-way paths use WebSockets.
17. **Both sides agree on the shape of each event, no secret stands in an address that a proxy logs, and the new door is in the threat model** ([cross-surface](cross-surface-compatibility.md), [threat modeling](threat-modeling.md)). Mistake: a token in the query string, or a field that only one side renamed. Proof: a contract test for each event, and a search of the proxy log.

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
