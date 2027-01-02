# Judgment — payments, billing, and provider agents

**Last checked:** 2027-01-02.

How money code behaves once a gateway is chosen. Which gateway, and what each market pays with: [`payment-gateways.md`](payment-gateways.md). What to ask for it: [`pricing.md`](pricing.md). This page maps provider guidance (hosted checkout, webhooks, agent tooling) onto this factory; it does not repeat a provider's manual.

**Read what your work needs:**

| You are | Read |
|---------|------|
| Planning payments for a product that has none | All of it, then fill [`templates/docs/PAYMENTS.md`](../templates/docs/PAYMENTS.md): every open decision and every bad sequence is already listed there |
| Joining a product that already takes money | § [Audit what already runs](#audit-what-already-runs) first. Fix what it finds in that order; do not rebuild what holds |
| Building or changing anything | The section it touches, and [the checklist](feature-checklists.md#checklist-payments): always, without being asked |

What follows are **properties that must hold**, and one proven way to get each. Another way that keeps the property is as good, and a simpler one is better. What a small product does not have (renewals, plan changes, disputes in volume) it does not build.

## The one idea: easy outside, strict inside

The buyer decides two things, what to buy and how to pay, and never sees a rule. The server trusts nothing: not the page, not the return address, not the order of messages, not its own memory of a call that timed out. Every hard case below is solved behind the screen, so that the buyer never has to be careful.

## Four records, and the shape that makes mistakes impossible

"Order paid: yes or no" cannot describe real life: one order can be paid twice, a payment can come for an order that was replaced, a refund can fail. Keep four things apart, and let the **database** refuse the illegal state, because two requests can pass the same `if` at the same moment.

| Record | What it is | What its table enforces |
|--------|------------|--------------------------|
| **Purchase** | One wish of one person: this plan for this period, this pack, this renewal | One column `used_payment_id`, unique, pointing only at a payment of this purchase. **One purchase is given once**, whatever arrives, in any order |
| **Order** | One try to pay for it, with one method and one frozen price | At most one open order for a purchase; amount, currency and item never change after creation |
| **Payment** | One successful charge at the provider | Unique by provider and the provider's id; append-only |
| **Refund** | One wish to give money back, with its own state: asked, sent, done, refused, unclear | Its own key; the sum of refunds never exceeds the payment |

- **A second payment for a purchase that has one is not an error to log.** Nobody wants to buy one month twice in a minute: send it back by itself, tell the buyer, and count it. Decide what is "the same thing": every further payment for the same purchase is a duplicate, while somebody who comes back later and buys the same pack again has started a new purchase; a different plan is a second purchase that also has to be honoured, and next month's payment by hand belongs to the renewal of that month, or is a new purchase when nothing renews. The purchase stays open until it is *paid*, not until its page runs out; otherwise a late payment of the old page and a second try both count.
- **What the buyer has is worked out, not typed over.** Keep the list of what was paid, used and refunded, and calculate the current plan and balance from it. A number that five places add to and subtract from will be wrong one day, and nobody will know why.
- **Freeze what was agreed on the order:** price, currency, tax, name of the item, version of the terms. A later price list must not change an old receipt.

## Every call that moves money: write, send, ask

1. **Write the intent and commit it.** Then send. A crash in between leaves a row that says "maybe sent", never a charge that nobody knows about. What was written and never sent needs an owner too: the job that checks open orders takes it up.
2. **Hold the claim** (a row lock, a state change from `ready` to `sending`) so that two workers cannot both send. The first may sleep while the job that checks takes over: only the one whose write changes "not sent" to "sent" calls the provider, and one that wakes up late finds the claim gone. What is marked "sent" is never sent by anybody else: from then on only the provider's answer decides. That is why the provider's own idempotency, where it exists, is always used as well.
3. **A timeout, a 5xx or an answer you cannot read is "unclear", not "failed".** Ask the provider by your own reference what happened. Only a clear refusal permits another try. "It does not exist" permits a new call only when it can no longer be "not yet": ask again after the delay that the provider states, and when it states none, let a person get its word before anything is sent again.
4. Give the call the provider's idempotency key when there is one. **When the provider documents none, your own reference is only the way to ask,** and step 3 is the protection: make it stable (the same for the same intent) and unguessable.
5. **The message from the provider and your own check use the same code.** Messages get lost and come late; a job that asks about open orders finds them. While the buyer is waiting on the page, ask at once and not in five minutes.
6. **Check more than the signature.** The amount, the currency, the mode (test or live), your account and the provider's own order number, against the order you stored. Read which fields the signature really covers: some providers do not sign *your* reference, and some send the very same signature through the buyer's browser, so a cheap genuine payment can be presented for an expensive order.

## What the buyer sees

- **The offer is checked, not trusted.** The page shows the total, the next charge and its date, and sends back exactly what the server told it. If a price, coupon or date has changed meanwhile, the server says so before anything opens, and charges nothing. This removes the whole family of "I saw another price".
- **Changing the mind costs nothing:** another method, coupon or period opens a new page at once. Do not lock people out until an old page expires; the purchase record already makes a double payment harmless.
- **Each state says whether money moved, and has one button.** "Your bank refused this try. It took no money. Try another card or a wallet." ("Nothing was charged" is true only once no try of the whole purchase can still go through; until then the word is "wait".) "We are asking your bank. Don't pay again. You can close this page; we will write to you." Never "something went wrong" when you know what, and never "failed" when you do not.
- **A lost or stolen card is reported to the buyer as an ordinary refusal** ([Stripe, decline codes](https://docs.stripe.com/declines/codes), checked 2026-12-31).
- **Cancelling always works:** one step, at any time, in every state, without a limit on how often, and it wins over a renewal that has not been sent yet and over every payment page that is still open with "renew" chosen. Decide which single write is the border between "cancelled in time" and "already sent".
- **Someone who paid keeps what they made.** An expired plan stops new work; it does not lock old work.

## Renewals and saved cards

The card networks write the rules here, the provider enforces them, and breaking them shows up as fines and refusals. From Visa's public rules of 24 October 2026 ([PDF](https://usa.visa.com/content/dam/VCOM/download/about-visa/visa-rules-public.pdf), Tables 5-20, 5-21 and 7-2); other networks have their own, so ask the acquirer for them:

- Consent before the card is stored: amount, dates or interval, how to cancel. Keep the version that was accepted. If the first payment is refused, the card may not be stored.
- A stored-card charge carries its own marker. Ask the provider in writing how it sends unattended charges; a mail-order marker is not the same thing.
- At least 7 days' notice before a trial or an introductory price ends; in Europe also after more than 6 months without a charge, or when the amount, date or terms change.
- A refused renewal: tell the customer in writing and give at least 7 days to pay another way. Do not take the access away on the first day.
- With Visa some refusals are final for that card (among them 04, 07, 12, 14, 15, 41, 43, 46, 57, R0, R1, R3): never send it again. The others allow at most 20 tries in 30 days, which is a ceiling and not a plan. Other networks give the same numbers another meaning, so ask the acquirer for their list, and do not repeat a code you do not know until they have said that it may be.

Beyond the rules: **no reminder sent, no charge,** and a reminder stands for one charge only: this agreement, this card, this amount, this day. When one of them changes, or the day passed while you were down, a new one goes out first; no silent catching up. An expired card is not tried at all. A price change reaches a subscriber only through a notice that states it. And when nobody has confirmed that unattended charges are allowed, sell one period at a time: it is honest, simple and legal almost everywhere.

## Changing plans, buying again, giving back

Write the rules as a table of examples with dates before any code, then prove them with a small model that plays thousands of random histories (buy, upgrade, renew, refund, in every order) and checks sentences such as these:

- Nobody loses time or value that they paid for.
- No order of steps is cheaper than the best public price, and buying and refunding in a circle gives nothing free.
- A refund takes back what that payment gave, and nothing that another payment gave.
- Undoing something later gives the same result as if it had never happened. Try it with purchases made at different prices: buy another plan, give it back at once, and every date is where it was.

Twenty written examples will not find the bug; twenty thousand random ones find it in seconds, on the first evening.

## When things go wrong at the provider, at the bank or here

- **A dispute** freezes the refund of that payment: whoever asks both the bank and you must not be paid twice. Record it at the payment as an event of its own, not as a refund of yours. Won: everything stays as it was. Lost: what that payment gave goes, by the same calculation as after a refund, and the daily comparison knows the amount and the bank's fee. Someone reads the message and knows the date by which to answer.
- **A refund done by hand** in the provider's dashboard, a partial one, and one that is refused after it was accepted are normal events. Handle all three.
- **A backup restored after a bad hour** has forgotten payments that the provider still has. Keep a small journal outside the database (ids, amounts, times, no names): before each money call, and right after the commit for what is decided without one (which payment counts, a deleted account), tried again until it is written. Where the loss of one such decision would hurt somebody, write it there before you tell the person that it is done. A cancellation from the lost hour is a "no" that you no longer know about, and a new reminder is not a new "yes": after a restore, switch every renewal off and let each customer switch it on again in one step. Rehearse the way back: read the journal, ask the provider, then open the shop.
- **One command stops all money calls at once,** waits for those under way, and leaves cancelling and reading open.
- **Once a day compare** what the provider took with what was given, in both directions, and tell a person about every difference. Silence must mean "checked and equal", so the message also comes on a good day.
- **A limit on automatic refunds** in a day, after which a person looks: a fault of ours must not empty the account.

## Ask these before you build

An answer in writing, from the provider or from its sandbox. Each one has changed a design:

1. Does it take a business registered here, for exactly what is sold? Name the riskiest part of the product, not the friendliest: one plan that the provider forbids can close the account for all of them.
2. Which fields are signed? Is my own reference among them? What does the browser get?
3. Is there an idempotency key for create, charge and refund? If not, can I find a payment by my reference, and does that show every attempt or only the last?
4. Are failed messages sent again, how often, for how long? Can I list payments by date?
5. Unattended charges: which marker, which card schemes, which refusal codes do I get to see?
6. Refunds: by program, partly, after how many days, from which balance? What does a dispute send me?
7. Fees with tax for each method, the smallest charge, and when the money arrives.
8. Is a payment page closed when I say so, or can it still be paid?

The seller's own country adds its questions for a lawyer and a tax adviser: the days to withdraw and what "used" means, the language and content of a receipt, tax inside the price, how long records stay, and whether the *business itself* needs a licence. For each: what happens with yes, with no, and while nobody has answered ([`markets.md`](markets.md)).

## Audit what already runs

For a product that already takes money. Work down the list; the first rows cost the most. For each row write the exact sequence that breaks it, or the line that prevents it.

| # | Try this | It is broken when |
|---|----------|-------------------|
| 1 | Pay for the cheapest item and present that genuine message or return address for the dearest order | It unlocks |
| 2 | Pay the same purchase in two tabs, or by card and by wallet | Two payments, one benefit, nobody told |
| 3 | Kill the process after the provider call and before the answer is stored, then run the job again | A second charge, a second refund, or an order that hangs for ever |
| 4 | Send the same event twice at the same moment, and two events for one payment | Given twice |
| 5 | Let the success arrive after the order expired, was replaced or was cancelled | Money taken, nothing given, no refund |
| 6 | Cancel while the renewal job is running | Charged after "cancelled" |
| 7 | Change the price or the coupon between looking and paying | Another amount than shown |
| 8 | Refund in the provider's dashboard; refund partly; refuse a refund | The product does not know |
| 9 | Delete the account with an open order, a saved card and a renewal | A charge without an owner, or tax records gone |
| 10 | Read the logs, the error tracker, the web server's access log and the export | A signature, card token, key or email in them |
| 11 | Compare last month's payout with the orders | Nobody can explain the difference |
| 12 | Restore last night's backup in a test and ask "who has paid?" | Nobody knows |

Old paid customers come first in every repair: move old records aside and read them, do not reinterpret them.

## Adopt (map onto existing docs)

| Idea | Lands in |
|------|----------|
| Hosted checkout by default, so PAN never touches the product server (low PCI surface); the provider's embedded fields only with a recorded decision that also changes RL-03 and SR-07 | `SECURITY.md` SR-07 / WH · `COMPLIANCE.md` RL-03 · `requirements.md` §4 |
| Entitlement and plan changes only after **verified** provider events (webhooks), never from a browser “success” redirect alone | `SECURITY.md` WH · `API_CONTRACT.md` billing errors · BE TESTING |
| Verify webhook signatures; fail closed; process each event **once** (by event id), **and grant each payment once**: the grant is keyed to the payment or entitlement operation, because a provider can send two different events for one payment ([Stripe: handle duplicate events](https://docs.stripe.com/webhooks#handle-duplicate-events), checked 2026-12-23) | `SECURITY.md` WH · BE TESTING · CodeRabbit BE guidelines |
| Prefer current Payment Intent / Checkout Session / Setup Intent style APIs; save methods with Setup Intent — not deprecated Sources / Charges / Tokens for new work | Implementation FEATURE design · agent prompts · CodeRabbit |
| Separate sandbox/test credentials for **local** vs **CI** so automated runs do not poison shared test data | `09-CI-CD.md` · BE TESTING · DEPLOYMENT |
| Pin SDK versions from the registry (or lockfile), not from model memory; re-verify before go-live | SRS §2 · REFERENCES · supply-chain SC |
| When agents implement payments: use the provider’s **MCP + agent skills** (or `… agent setup`) for live docs and sandbox keys — still obey product SECURITY / COMPLIANCE | Day loop · Context7 / official `.md` docs URLs · this note |
| Go-live: rotate keys, register **live** webhooks, handle duplicate/delayed/out-of-order events, defensive API errors, no secrets in logs | BE DEPLOYMENT · Pre-launch SECURITY / COMPLIANCE checklists |
| Money / billing features default to **Comprehensive** (or Standard with explicit money mitigations) — never Lightweight for first-time checkout or webhook entitlement | [`04-FEATURE_SDLC.md`](../04-FEATURE_SDLC.md) |

## Forbid

| Do not | Why |
|--------|-----|
| Store or log raw card numbers, CVCs, or full PANs | PCI / RL-03 / SR-07 |
| Trust client-reported “paid” flags or thank-you query params for plan upgrades | Fraud and chargeback-shaped bugs |
| Recommend Sources API, Charges-first flows, or Tokens for **new** integrations when Intent/Checkout/Setup paths exist | Provider LLM agent best practices; obsolete rails |
| Put secret API keys in the frontend, prototype, or chat | Secrets red lines |
| Use the same sandbox/test project for local tinkering and CI | Flaky tests and polluted fixtures |
| Copy the entire provider docs tree (Connect, Issuing, Terminal, Tax, …) into the factory | Forever-generic; product-specific only when the product needs that surface |
| Treat “agentic commerce / Directory / sell-through-agents” as required product scope | Optional market later; not a planning default |
| Weaken webhook verification “for the prototype” in implementation | Prototype stays mock-only; real BE must verify |

## Day workflow hook

Same as [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md): money paths get an explicit adversarial pass before Done (replayed webhook, forged signature, success-URL without payment, double-click checkout). CI stays on fakes or an isolated sandbox — never live keys.

## Sources

| Claim | Source | Checked |
|-------|--------|---------|
| A key returns the first answer; other parameters with the same key are an error; keys go after 24 hours or later; no personal data in a key | [Stripe, idempotent requests](https://docs.stripe.com/api/idempotent_requests) | 2027-01-02 |
| Signature over the raw body, constant-time comparison, five minutes of tolerance by default and never zero, a quick 2xx, work in a queue | [Stripe, webhooks](https://docs.stripe.com/webhooks) | 2027-01-02 |
| A message that was not answered with 2xx is sent again, for up to three days in live mode | [Stripe, webhooks](https://docs.stripe.com/webhooks#automatic-retries) | 2027-01-02 |
| A 500 leaves the outcome open: the same key again, never a new one before the first outcome is known; 409 (the first one still runs) and 429 are tried again after a wait, with the same key; any other 4xx is corrected, not repeated | [Stripe, low-level errors](https://docs.stripe.com/error-low-level) | 2027-01-02 |
| One central handler for what nobody caught, a 5xx with a fixed text, details only in protected logs | [OWASP, Error Handling](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html) | 2027-01-02 |
| Currencies without decimals, and amounts in the smallest unit | [Stripe, currencies](https://docs.stripe.com/currencies) | 2027-01-02 |
