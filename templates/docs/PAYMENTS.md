# Payments plan

*Optional: keep this document only when the product takes money.* It is finished when somebody can build from it without asking. Method: factory [`07-judgment/payments.md`](../software-factory-all-in-one/07-judgment/payments.md), [`payment-gateways.md`](../software-factory-all-in-one/07-judgment/payment-gateways.md), [`pricing.md`](../software-factory-all-in-one/07-judgment/pricing.md). Delete rows that do not apply and say in one line why; add what this product needs. The rows are a memory aid, not a form.

**For a product that already takes money:** fill the column "Today" in § 4 first. It is the audit.

## 1. Decisions

| # | Question | Decision | Why, and the source |
|---|----------|----------|---------------------|
| 1 | Who is the seller (legal entity, country, licence for this business)? | | |
| 2 | Who pays, where, with what (cards, wallets, transfers, cash codes)? | | |
| 3 | Provider for each country, and the one that was second | | |
| 4 | What is sold: item, period, amount, currency, tax inside? | | |
| 5 | Does anything renew by itself? Who switches it on? Notice when? | | |
| 6 | What is "the same purchase", so that a second payment goes back? | | |
| 7 | Buying again, changing up, changing down: what starts when, and what happens to the rest? | | |
| 8 | Refunds: until when, also after use, how, by whom, how often? | | |
| 9 | A renewal is refused: how long does access stay? | | |
| 10 | Discounts: largest, on which periods, with how many uses? | | |
| 11 | What stays after an account is deleted, how long, without which fields? | | |
| 12 | Who looks every day, and who can stop all charges? | | |

## 2. Questions for others

Nothing here blocks the build. It blocks only the switch that depends on it.

| # | Question | Who answers | Yes means | No means | Until then |
|---|----------|-------------|-----------|----------|------------|
| 1 | Is everything that we sell allowed on this account? | Provider, in writing | | | Closed |
| 2 | Which marker do unattended charges carry, and on which card schemes? | Provider | | | One period at a time |
| 3 | Which fields are signed, and does the browser get the same signature? | Sandbox | | | Order matched by the provider's own number |
| 4 | Days to withdraw, and what counts as used | Lawyer | | | The reading that is kindest to the buyer |
| 5 | Tax, receipts and invoices for each kind of buyer | Tax adviser | | | |

## 3. States

| Record | States | What moves it | What the buyer reads, and the one button |
|--------|--------|---------------|-------------------------------------------|
| Purchase | open, paid, closed without money | | – |
| Order | being made, open, paid, refused, expired, replaced | | |
| Payment | received (used, or going back) | | |
| Refund | asked, sent, unclear, done, refused | | |
| Renewal | on, notice sent, sending, unclear, done, refused, ended, off | | |

## 4. Bad sequences

Each one ends in a test. "How it cannot happen" names a constraint, a lock or a stored state, not a good intention.

| # | Sequence | What must be true afterwards | How it cannot happen here | Test | Today |
|---|----------|-------------------------------|---------------------------|------|-------|
| 1 | The pay button is pressed twice, or in two tabs | One order, or one payment used and the other returned | | | |
| 2 | Card page left open, wallet paid, then the card too | One benefit, the second payment goes back by itself, the buyer is told | | | |
| 3 | The message arrives twice at the same moment | Given once | | | |
| 4 | The message never arrives | Found by asking, within minutes, or at once while the buyer waits | | | |
| 5 | "Refused" arrives after "paid" | Stays paid | | | |
| 6 | A genuine cheap payment is shown for a dear order | Refused and reported | | | |
| 7 | Price, coupon or terms change between page and click | Buyer sees the new offer, nothing is charged | | | |
| 8 | The last coupon is used by two people at once | One of them has it | | | |
| 9 | Crash before the provider was called, or after | Before: taken up again. After: "unclear", asked about, never sent blindly again | | | |
| 10 | A payment succeeds on an order that expired or was replaced | Used when nothing else paid for this purchase and it can still be delivered, otherwise returned | | | |
| 11 | Cancelled in the same second as the renewal, or while an older page with "renew" is still open | One order of events, and the buyer's screen says which; nothing renews afterwards | | | |
| 12 | The renewal is refused, then paid by hand while a retry runs | One payment used, access without a gap | | | |
| 13 | Refund in the provider's dashboard, or of a part | Known here, with the right effect | | | |
| 14 | A refund is refused after it was accepted | Benefit and records are right again, a person knows | | | |
| 15 | The buyer asks the bank and us for the same money | Paid back once | | | |
| 16 | Upgrade, then the refund of the older purchase | Each keeps what its own payment gave | | | |
| 17 | The account is deleted with an open order and a renewal | No later charge, records kept without the person | | | |
| 18 | The scheduler stands still for three days | No charge without its notice, no access lost | | | |
| 19 | The database goes back by an hour | Payments of that hour come back, no charge is sent twice, nobody who cancelled is charged | | | |
| 20 | A key leaks | The page that says what to do, and it was rehearsed | | | |
| 21 | The browser sends another price, discount, tax or currency | Refused, recorded as a security event, nothing charged; many from one account raise an alert | | | |
| 22 | The same idempotency key twice at once; and again with another body | One charge and one answer; 409 or 422 | | | |
| 23 | A message with a forged signature, an old one sent again, one whose body was re-written | Refused before anything is looked up | | | |
| 24 | The success address is opened without paying | Nothing is given | | | |
| 25 | The job after a payment fails for good | A person is alerted and runs it again: one effect | | | |
| 26 | A test key in production, a live key elsewhere | The program does not start | | | |

## 5. What the buyer meets

1. Decisions on the way to paying (aim at two): ______
2. Same amount and currency on the first page, the payment page and the receipt (a bank may convert it or add its own fee; say so to buyers from abroad): proven by ______
3. For every state in § 3: the sentence in every language, whether money moved, one button.
4. Cancel: ______ steps, from ______. Refund: asked at ______, answered within ______.
5. Keyboard, screen reader, small phone, every text direction: checked by ______
6. Five people, five seconds: what does it cost, what do I get, what happens next month? Result: ______

## 6. Before the first real charge

- [ ] `node scripts/check-todo.mjs --done payments` prints FEATURE FINISHED (each number of the payments checklist has ✅ with its proof or ➖ with its reason, none is ⬜ or ⏳), and `check-payments.mjs` is green. A proof that cannot apply here stands below as `payment-proof-not-needed: <id> because <reason>`
- [ ] The sandbox has shown: success, refusal, two messages for one payment, a late message, refund in full and in part, and each payment method
- [ ] One command compares settings, keys, mode, prices, texts and addresses with this plan, and refuses to open when one is wrong
- [ ] One real payment by the owner, seen on the statement, refunded, and seen again
- [ ] The daily comparison, the stop command and the restore have each been run once
- [ ] Every answer in § 2 that a switch depends on is here, with its date
- [ ] Nobody who paid in the old system has less than before
