# Judgment — booking and reservations

Absorb **booking / reservation** craft as **judgment only**. Map it onto product requirements, API contract, SECURITY / COMPLIANCE, FEATURE_SDLC (idempotency, state machines, money), and the day pipeline — never invent a second booking bible or bolt Livewire/admin UIs onto an SPA↔API product without an ADR.

**When this applies:** any product that reserves scarce capacity (hotel nights, appointments, seats, equipment, tables, time slots) — own inventory **or** supplier/OTA APIs. If the product has no booking surface, mark day checks **N/A**.

**Prefer these sources (re-check when advice conflicts):**

1. Product `requirements.md` / API contract / COMPLIANCE (cancellation, consumer, payments)
2. Sibling payments judgment [`payments.md`](payments.md) (webhook-first money; never confirm unpaid prepaid stays without a stated policy)
3. Inventory + hold + state-machine designs (room-night / slot capacity; short-lived holds; guarded transitions)
4. Supplier/OTA patterns: **recheck rate & availability immediately before commit**; client/external reference + idempotency keys; at-least-once webhooks with dedupe
5. Optional AI/travel tool wiring (e.g. [Nuitée Connect](https://docs.nuitee.com/reference/overview)): sandbox first; same tools as production API; **never skip price lock / recheck** because an agent “already searched”

## Problem this prevents

Double bookings, charging without a reservation, confirming a stale price, leaking holds forever, timezone wrong check-in, cancelling under the wrong policy, and AI agents that book twice after a timeout. These destroy trust faster than almost any UI bug.

## Core model (keep forever-generic)

| Concept | Meaning |
|---------|---------|
| **Inventory unit** | What cannot be sold twice for the same interval (room-type×night, seat×show, slot×resource, SKU×date). Counters must reconcile to **physical** capacity (or an explicit overbooking policy with a walk/cost model — never silent). |
| **Quote** | Priced offer; **no** inventory claim until hold. |
| **Hold / prebook** | Short-lived exclusive claim (TTL). Server expires holds; UI may show a timer. |
| **Booking attempt** | Durable row **before** supplier/payment side effects; carries idempotency + external reference. |
| **Confirmed** | Honourable reservation; inventory moved from held → confirmed. |
| **Policy snapshot** | Cancellation / no-show / penalty terms **copied onto the booking at purchase time** — never re-looked-up only at cancel. |

## State machine (minimum)

Use an explicit lifecycle (names may vary):

`QUOTED → HELD → PENDING_PAYMENT (or PENDING_SUPPLIER) → CONFIRMED`

Terminal / recovery: `EXPIRED`, `PAYMENT_FAILED`, `CANCELLED`, `REFUNDED`, plus reconciliation states when **money and reservation disagree** (e.g. captured but not confirmed).

**Guarded transitions only:** `UPDATE … SET state = :to WHERE id = :id AND state = :from` (and version when needed). Zero rows updated → another actor won; stop — do not last-write-wins.

## Adopt (map onto existing docs)

| Practice | Pass when | Where |
|----------|-----------|--------|
| **Hold before pay (prepaid)** | Traveler is never charged for nights/slots that were not claimable | API + BE |
| **Recheck before commit** | Availability + price revalidated immediately before confirm; price-up → guest must accept or abort | API + FE |
| **Idempotency + external ref** | Create/cancel/refund keyed; retries return the same booking; supplier client reference stops duplicates after timeouts | API + BE |
| **Atomic inventory** | Hold/confirm/release for the full interval in one transaction (or equivalent CAS); search indexes are not the source of truth for decrement | BE |
| **TTL + expiry worker** | Holds expire server-side; payment arriving after expiry needs a new hold on the same terms, or the captured money goes back at once and the guest is told — never a silent confirm, never money kept without a booking | BE jobs |
| **Timezone honesty** | Store property/local rules explicitly; display guest TZ carefully; “night” boundaries use property local date | API + FE |
| **Webhook / poll truth** | Supplier webhooks verified + deduped by event id; poll status after ambiguous failures; UI says “processing” until confirmed | BE + FE |
| **Cancel path** | Quote penalty → show guest → cancel with new idempotency key; refunds tracked separately from inventory release | API + payments |
| **Sandbox / fakes** | Local + CI use sandbox or fakes; no real supplier bookings in CI; no production keys in git | TESTING + CI |
| **AI / MCP agents** | If using travel MCP (e.g. Nuitée): sandbox key first; tools mirror official API; agent must run lock/recheck/book tools in order; treat tool errors as recoverable — never invent confirmation numbers | AI.md + BE |

## Forbid

| Forbid | Why |
|--------|-----|
| Confirming from search-cache counts alone | Double booking |
| Skipping price/availability recheck “to go faster” | Surprise charges / sold-out at confirm |
| Retrying create-booking without the same idempotency key **and** external reference after timeout | Duplicate supplier reservations |
| Showing “Confirmed” while status is processing / awaiting review | Deception (ethics + support hell) |
| Looking up today’s cancellation policy instead of the snapshot on the booking | Wrong penalties; compliance risk |
| Long DB transactions that hold locks across payment provider HTTP | Deadlocks / stuck inventory |
| AI assistant booking with production keys in demos / committing API keys | SECURITY |
| Silent overbooking without an explicit product decision + walk handling | Reputational + ethics |

## Checklist: booking

1. **Only the owner or authorized staff can view or change a reservation; an ID or reference code alone grants nothing.** Mistake: a public lookup exposes guest details or cancels by guessed reference. Proof: another account or bare reference cannot open or cancel; lookups throttle.
2. **Holding or confirming a slot claims inventory atomically, so two concurrent requests for the last unit cannot both win.** Mistake: check-then-insert races let two people confirm the same slot. Proof: two simultaneous confirmations for the last unit: one succeeds, the other reports sold out.
3. **No silent overbooking: capacity matches inventory, zero oversell by default; deliberate oversell needs a written walk or refund plan.** Mistake: overselling is discovered only when two guests arrive for one room. Proof: book to full capacity; extra requests refuse unless the walk plan runs.
4. **A hold is an exclusive, server-expired claim with a TTL; after expiry the slot returns and confirmation needs a fresh hold.** Mistake: an unpaid hold blocks inventory forever or expires only client-side. Proof: hold the last slot, advance past TTL unpaid; it is released.
5. **Before confirming, the server rechecks availability and price; a price rise needs explicit consent, and sold-out charges nothing.** Mistake: price or slot changes after payment starts, yet the card is charged. Proof: raise price after hold: no confirm without consent; sell out: no charge.
6. **Create, cancel, and refund take an idempotency key; retries return the first result and produce one booking, which carries our own reference and the supplier's.** Mistake: a timeout then retry books the same trip twice or refunds twice. Proof: same key sent concurrently and after forced timeout creates one booking or refund.
7. **Payment after hold expiry gets a fresh accepted hold on the same terms, or a refund that starts at once and reads "on its way" until the provider confirms it; never keep unbooked money.** Mistake: a late payment charges the guest for a sold slot. Proof: expire a hold, pay, confirm a new accepted hold or a started refund; let the refund fail and see that a person hears of it.
8. **State changes use guarded transitions from an expected state; late, duplicate, or out-of-order events leave one valid state.** Mistake: two workers see 'pending' and last-write-wins overwrites a cancel. Proof: replay confirm and cancel out of order; no impossible step appears and one state stands.
9. **Cancellation and no-show terms are copied onto the booking at purchase; cancel uses that snapshot, never today's policy.** Mistake: policy changes later and the guest gets a penalty they never accepted. Proof: book, change policy, cancel, and check the original terms and penalty apply.
10. **Venue-local timezone sets nights and slots; times show zone, and ambiguous clock-change times are resolved or refused.** Mistake: server time shifts a late-night slot or accepts a nonexistent time. Proof: test timezone change and both clock transitions; stored dates and times match venue rules.
11. **Cancelling quotes the snapshot penalty, shows the final amount, cancels idempotently, releases inventory once, and tracks refunds separately.** Mistake: a cancel hides the penalty, double-releases stock, or loses a refund. Proof: cancel twice; expect one cancellation, one release, and a refund reaching final status.
12. **Active holds and attempts are capped per account, email, and address (default 3 holds, 20 attempts hourly), so nobody freezes inventory.** Mistake: one script locks every slot with unpaid holds. Proof: exceed both caps from one address; extra requests reject while old holds expire.
13. **A reconciliation job finds paid-but-unconfirmed, confirmed-but-unpaid, and stale holds, repairs or alerts; ambiguous bookings show processing, never confirmed.** Mistake: money and reservations disagree silently until a guest arrives without a room. Proof: seed each mismatch, run reconciliation, check repair, alert, and visible processing status.
14. **Tests use sandbox or fakes; callbacks are verified and deduplicated; ambiguous timeouts poll, never show confirmed.** Mistake: a replayed webhook double-books or a timeout shows confirmed without supplier truth. Proof: no live calls; replay signed callback and force timeout; one booking, polling sets status.
15. **Rescheduling rechecks availability and price, versions the booking, and swaps slots atomically; failed claims keep the original.** Mistake: reschedule changes the date without claiming the new slot or new price. Proof: reschedule onto sold-out slot; original stays, then a pricier slot shows the difference.
16. **While awaiting supplier truth, show processing, price, and timezone; sold-out, price-change, and failure explain and keep input.** Mistake: a slow confirmation says 'confirmed' or a generic error wipes date and price. Proof: slow, sold-out, price-change, and failed paths keep status honest and choices intact.
17. **What one unit of capacity is stands in writing** (a room type, a seat, a doctor's quarter of an hour), and test data holds no real guest. When money moves, the [payments list](feature-checklists.md#checklist-payments) goes with this one. Mistake: two parts of the program count different units. Proof: the written unit, and a test that sells the last one.

## Day workflow hook

When must-finish touches booking inventory, holds, confirm/cancel, supplier APIs, or travel MCP tools:

1. Open this file + [`payments.md`](payments.md) if money moves.
2. Prove recheck + idempotency + hold expiry (or N/A with reason).
3. Candor: refuse designs that skip holds, recheck, or idempotency — propose the safer scenario (SF-07).

Closeout day summary: cite booking proof (or **N/A — no booking surfaces**).

## Related homes

- [`payments.md`](payments.md) · [`compliance-ethics-risk.md`](compliance-ethics-risk.md) · [`api-readiness.md`](api-readiness.md)
- Method: [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md), [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md)
- Optional vendor example (not a required dependency): [Nuitée Connect](https://docs.nuitee.com/reference/overview) (checked 2026-12-24) — search, then a prebook step that confirms the rate is still available, then book; the sandbox mirrors production
