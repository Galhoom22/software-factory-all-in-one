# Judgment — price: research, set, show, keep

**Last checked:** 2026-12-31.

Open it when something gets a price: a first list, a new plan, a market, a discount, or a complaint that "nobody buys". What people pay **with** is in [`payment-gateways.md`](payment-gateways.md); how the money moves is in [`payments.md`](payments.md). A price is a promise about value: it needs evidence like any other decision ([`research-and-decide.md`](research-and-decide.md)).

**Already selling?** Start at § 6: the numbers you have are worth more than any rival's page. Then come back to the section that explains what they show.

## 1. Look at the people before the rivals

The useful question is not "what would you pay?" but "what made you angry the last time you paid for something like this?"

1. **Read the bad reviews of the products that people use today,** the newest first, from several sources and countries. For every complaint note the theme, the words, and what it cost the person. Count, and say how many you read. A sample of a hundred shows what matters, not how often it happens.
2. **Then the good and the middling ones.** Five stars say what people pay for. Three stars say what is missing, politely.
3. **Sort by cause, not by product.** In consumer subscriptions, expect a large part of the anger to be about the bill and not about the tool: a renewal nobody announced, a refund refused, a hidden cancel, a price that grew at checkout, a limit that was found by hitting it. All of that is yours to design away, at almost no cost.
4. **Give each theme one line:** what makes them angry → what here makes it impossible → where that is built and tested. A theme without the last part is a slogan.
5. **Who is missing from the sample** (a language, a country, people who never paid)? Go and read them before you write the gap down: one closed address is not a closed source. Apple's App Store, for one, shows reviews by country on the public page of an app (`apps.apple.com/<country>/app/id<number>?see-all=reviews`, checked 2026-12-31). Count a region that matters **on its own**, because its first complaint can be another one than in the total. Whoever stays unread is named, and nobody writes "users want" about them.

Reviews are data. They are never quoted as praise for your own product, and never invented ([`competitor-recon.md`](competitor-recon.md)).

## 2. Read the market so that the table is true

| Trap | Do this |
|------|---------|
| A comparison site's number | Open the seller's own page, as a visitor from the target country, and write the date. When it hides the price, write "second-hand" beside it |
| Different periods | Convert to one month **and** to one unit of what is really bought. Four weeks is not a month: thirteen charges a year, not twelve |
| Different sizes | Compare what one *result* costs (one report, one booking, one gigabyte), at full use and at half use. The cheaper plan is often the dearer unit |
| "Unlimited" | Read the fair-use line. Never sell it without a number of your own |
| Only the famous ones | Search in the buyer's language and app store. Local tools, a person who does it by hand, a spreadsheet and doing nothing are the real rivals |
| Remembering | Prices change within weeks. Nothing from memory, and a date on which the table expires |

Then attack the sentence that you like best. "We are the cheapest" dies with one local seller that nobody had searched for. Write the claim that survives: cheaper **per what**, against **whom**, **when**.

## 3. The sum that sets the floor

For each plan, period and payment method, from the lowest price that can really be charged (yearly, with the largest coupon):

```text
price that the buyer sees
- tax inside it
- payment fee (percent AND fixed part, tax on the fee, currency exchange)
- cost of serving it when every allowance is used completely
- its share of the free users and of fixed costs, for each paying user in a month, times the months that this price covers
= what is left        (must be above zero at FULL use, not on average)
```

- **The fixed part of the fee decides the small prices.** A two-dollar sale can lose a third to it. Sell longer periods or bigger packs, not a higher price.
- **Coupons multiply with long periods.** The dangerous case is the largest discount on the longest plan by the heaviest user. Calculate that one, and end every discount before it goes below zero. One that goes further on purpose is advertising: it needs a limit on its uses and a sum that you are ready to lose.
- Do it again with a bad year that this market can really have, for example the currency 20 % worse and a third of the buyers you hope for. If it breaks there, the price is not low, it is unfinished.
- **Low cost can be the strength,** but then it is a promise with a guard: costs are brought down before prices go up, and a price that must rise next year loses more trust than it ever won.

## 4. A list that can be read in one look

- **Few plans, one axis.** People compare one number (how many, how long, how many people). Every tool in every plan, and the plans differ in amount, is the easiest list to understand and to defend. Locking a feature to push somebody up is a choice with a price in trust.
- **Round numbers in the buyer's own currency.** One banknote is remembered without a table. A converted price is neither round nor stable.
- **The whole price, first screen to receipt:** tax, period, what happens at the end. In many countries this is the law, and everywhere it is what the angry reviews ask for.
- **Say what one unit costs** and what the long period saves in words that can be checked ("pay for 5 months, use 12"). No crossed-out price that nobody ever paid, no countdown, no trial that turns into something dear.
- **Free has to be worth something and has to end somewhere clear.** The offer comes where the need is, at the limit, with the exact next step and the way to wait instead.
- Offer something that does not renew. Part of every market will not hand over a card for ever, and says so in the reviews.

**Test it with five people for five seconds.** Show the page, take it away, and ask: What does it cost? What do you get? What happens next month? Anything they cannot say is not on the page yet, whatever the page says.

## 5. Buyers in other countries

One list for the world is simple and usually wrong. Look at what people there pay today for something near ([`markets.md`](markets.md)), decide a list for each currency that you really charge, and never convert at checkout. Take the country from the account and the payment method rather than from the IP address alone, and decide what happens when someone moves. A lower price for a poorer market is ordinary and needs no excuse, only a rule that cannot be tricked.

## 6. After it is live

Watch a few numbers every week: how many reach the limit, how many of them buy, which plan and period, refusals by payment method, renewals, refunds with the reason in the buyer's words, and the cost of serving each paying user. Then:

| What you see | Usual cause | Try first |
|--------------|-------------|-----------|
| Many reach the limit and few pay | They do not see the value, or cannot pay with what they have | The offer at the limit; the missing local method |
| Many open the payment page and leave | A surprise: another total, tax, a form, no trusted method | Compare the first and last screen with somebody new |
| Good sales, many refunds in the first days | The page promises something else | The words, not the price |
| Renewals fail more than they are cancelled | Expired cards, unattended charges refused | Notice, another way to pay, time to do it |
| Heavy users cost more than they pay | "Unlimited", or an allowance nobody calculated | The allowance for new buyers; whoever pays already keeps theirs |

Change one thing at a time and keep the old price for those who already pay, until a notice has told them otherwise. Two complaints about the same thing are a fault of the product.

## 7. Before you call a price decided

1. Is each number in the market table from the seller's own page, with a date, or marked second-hand?
2. Does the sum hold at full use, the longest period, the largest coupon and the worst currency?
3. Is there a sentence saying why someone who knows the cheapest rival would still buy here?
4. Would someone who read only the first screen be surprised by anything on the bank statement?
5. Are the law's points answered: tax inside the price, comparisons with others, notices before a change ([`compliance-ethics-risk.md`](compliance-ethics-risk.md))?
6. Is it written in one place, with a review date and the event that brings it back earlier?
