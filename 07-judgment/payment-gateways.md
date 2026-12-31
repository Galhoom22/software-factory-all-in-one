# Judgment: choosing and running payment gateways in any country

**Purpose:** help the agent recommend the right payment gateway for a product in any market (Egypt, the Gulf, the wider Arab world, Europe, the Americas, Asia, Africa), integrate it without the usual mistakes, and leave the product able to add a second gateway later. [`payments.md`](payments.md) covers how money code behaves once a gateway is chosen (webhook-first entitlement, idempotency, no card data on product servers). This guide covers which gateway, and the market facts that decide it.

**Pairs with:** [`payments.md`](payments.md) · [`integration-engineering.md`](integration-engineering.md) · [`compliance-ethics-risk.md`](compliance-ethics-risk.md) · [`stack-selection.md`](stack-selection.md) · [`company/finance-legal/`](../company/finance-legal/README.md) · [`EXCELLENCE.md` § Advise, adapt, and run each ask to the end](../EXCELLENCE.md#advise-adapt-and-run-each-ask-to-the-end).

**Last checked:** 2026-12-05. Merchants of record: 2026-12-31. Provider names below are market facts that change: coverage, licences and supported methods move every year. Before recommending a provider, open its official country or coverage page (and the regulator's licensed list where one exists) in the same session, and update this guide when a fact here has changed ([`playbook-freshness.md`](playbook-freshness.md)). Never quote fees from this guide or from comparison blogs; fees come from the provider's own pricing page or a written quote.

---

## How the agent advises

When a person asks "which payment gateway should I use?" or a product reaches its first money feature:

1. **Ask only the questions that change the answer** (below), each with a sensible default, in one message.
2. **Recommend one first choice, its reason, and one alternative** for the product's situation. A newcomer gets the recommendation in plain words and what to prepare (documents, bank account). A technical person gets the trade-offs table and the integration shape. Record the pick and why in the product's `docs/DECISIONS.md`, and the provider and SDK line in SRS §2.
3. **Verify before recommending:** the provider's official coverage page lists the merchant's country, it supports the local methods the customers use, and it has a sandbox, signed webhooks and the needed billing model.
4. Follow the person's choice unless it crosses a red line (Candor, SF-07): an unlicensed provider for real money, card data on product servers, or a setup that breaks the market's law.

### The questions that decide the gateway

| # | Question | Why it decides |
|---|----------|----------------|
| 1 | **Where is the legal entity registered, and where is its bank account?** | Gateways onboard merchants by the entity's country, not the customers'. This is the first filter, and the one most often missed. |
| 2 | **Where are the customers, and how do they pay today?** | Each market has a payment method people expect (a national debit scheme, a wallet, instant bank transfer, cash). Missing it loses most of the checkouts. |
| 3 | **What is sold?** Physical goods, services, digital goods or SaaS, bookings, a marketplace that pays out to sellers? | Digital sales across borders bring tax duties; marketplaces need split payouts and seller onboarding; bookings need holds ([`booking.md`](booking.md)). |
| 4 | **One-off payments or recurring?** | Subscriptions need saved methods and renewals, which some markets restrict (for example, India's e-mandate rules). |
| 5 | **Which currencies are charged and which are settled?** | Settlement currency, foreign-exchange spread and payout timing change real margins more than the headline rate. |
| 6 | **Web, mobile app, or in person?** | Digital goods sold inside iOS or Android apps fall under the app store's in-app purchase rules first; in-person needs terminals. |
| 7 | **Expected volume and ticket size?** | Small tickets are hurt by fixed per-transaction fees; high volume earns negotiated pricing and justifies a second gateway. |

---

## Decision rules

1. **The entity's country comes first.** If no global gateway onboards merchants there, choose between a licensed local gateway, a merchant of record, or (with qualified legal and tax advice) an entity in a supported country. Never route money through someone else's account.
2. **Support the local method before adding more cards.** A national debit scheme, wallet or instant-payment rail often carries most online volume in its market.
3. **Prefer one gateway that covers all launch markets** over one per country, until volume or coverage gaps justify a second.
4. **Selling digital products or SaaS worldwide from a small team:** consider a merchant of record (MoR) for consumers. Selling to a business abroad, the buyer often accounts for the tax, so a local gateway's card acceptance can be enough; inside one country, the EU included, the seller usually does. Have a tax adviser confirm it for each pair of countries: two kinds of buyer may need two routes. The MoR sells to the customer in its own name and handles sales tax and VAT, invoices and many disputes, at a higher fee. A plain gateway leaves the tax registrations to the product.
5. **Use the gateway's hosted checkout; embedded components need a recorded decision,** so card data never touches product servers ([`payments.md`](payments.md)).
6. **Licensed only.** In regulated markets (for example, Saudi Arabia, Egypt, the GCC, India, the EU), confirm the provider is licensed by the central bank or regulator for that activity, from the regulator's own list when it publishes one.
7. **Keep the gateway behind one narrow port in the billing module** (create checkout, verify webhook, refund, read status). Adding a second gateway is then one adapter, not a rewrite. Do not build multi-gateway routing (orchestration) before volume or coverage requires it.
8. **High-risk and restricted merchant categories (gambling, adult, crypto, some supplements, etc.):** only integrate when the provider's **written underwriting** covers that exact business category (MCC / business type) for this merchant. Never disguise the category, route through a third party's "friendly" account, or tell the client to claim ordinary e-commerce. Without written approval, the recommendation is **do not build** ([`compliance-ethics-risk.md`](compliance-ethics-risk.md), Candor). Re-check the provider's restricted-businesses page in the same session — lists change.

---

## Market map

Shortlist candidates, not endorsements. Verify each on its official page before recommending (see **Last checked** above).

### Global reach

| Option | When it fits | Check |
|--------|--------------|-------|
| Stripe | The entity is in one of Stripe's supported countries (official list at `stripe.com/global`; on 2026-11-30 it included the UAE, the UK, the US, Canada, the EU, Japan, Singapore, Brazil and Mexico; India and Indonesia were in preview; Nigeria, Ghana, Kenya, South Africa and Côte d'Ivoire were served through Paystack). It was **not** available for entities in Egypt, Saudi Arabia, Kuwait, Qatar, Bahrain, Oman, Jordan, Morocco, Turkey or Pakistan. | Country list, local methods enabled for the account |
| Adyen, Checkout.com, Worldpay | Larger merchants needing many markets and local methods on one contract | Minimum volume, onboarding requirements |
| PayPal / Braintree | Buyers who expect PayPal, especially cross-border consumer sales | Seller-country receiving and withdrawal rules |
| Merchant of record: Paddle, FastSpring, Polar, Creem, Stripe Managed Payments (only for a business in [its own list of countries](https://docs.stripe.com/payments/managed-payments/eligibility), which is shorter than Stripe's: no help where Stripe does not onboard; checked 2026-12-25) | Digital goods and SaaS sold worldwide, a small team, or an entity in a country global gateways do not onboard | **What may be sold, before anything else:** each has a list of forbidden and closely reviewed products, and it judges the whole account. On 2026-12-31 [Paddle](https://www.paddle.com/help/start/intro-to-paddle/what-am-i-not-allowed-to-sell-on-paddle) listed job boards among the forbidden, and [Polar](https://polar.sh/docs/merchant-of-record/acceptable-use) gave AI content, marketing, hiring and exam tools a closer review. Then seller countries, payout route, smallest charge, and the fixed fee against your smallest price. [Lemon Squeezy](https://www.lemonsqueezy.com/) takes no new sellers and closes on 31 March 2027: whoever uses it plans the move now |

### Egypt

| Customers expect | Candidates | Notes |
|------------------|------------|-------|
| Cards including the national **Meeza** scheme; mobile wallets; **Fawry** cash reference codes paid at outlets; instalments and buy-now-pay-later (for example, valU); **InstaPay** for bank-to-bank transfers | Paymob, Kashier, Fawry (FawryPay), Geidea | The Central Bank of Egypt licenses payment providers. Cash-reference payments complete later, so the order must wait for the webhook, with an expiry. Confirm whether InstaPay is open to merchant checkout before promising it. Global gateways do not onboard Egyptian entities; for worldwide digital sales from Egypt, compare a merchant of record with a local gateway's international card acceptance. |

### Saudi Arabia

| Customers expect | Candidates | Notes |
|------------------|------------|-------|
| **mada** debit cards (a must), Apple Pay, STC Pay, Visa and Mastercard, buy-now-pay-later (Tabby, Tamara), SADAD bills | Moyasar, HyperPay, Tap, PayTabs, Checkout.com, Paymob, Geidea | Licensed by SAMA (the Saudi Central Bank); check its licensed list. Onboarding usually needs a Saudi commercial registration (or freelance licence) and a Saudi bank account. Confirm the gateway is mada-certified for the channel (web, in-app). |

### United Arab Emirates

| Customers expect | Candidates | Notes |
|------------------|------------|-------|
| Visa and Mastercard, Apple Pay and Google Pay, buy-now-pay-later (Tabby, Tamara) | Stripe, Checkout.com, Network International (N-Genius), Tap, Telr, PayTabs, Amazon Payment Services, Paymob | Free-zone and mainland entities may face different onboarding documents. The UAE is the usual Gulf hub for a company that wants Stripe. |

### Kuwait, Qatar, Bahrain, Oman

| Market | National method customers expect | Candidates |
|--------|----------------------------------|------------|
| Kuwait | **KNET** debit | Tap, MyFatoorah, Amazon Payment Services, UPayments |
| Qatar | **NAPS** (QPay) debit | Tap, MyFatoorah, Amazon Payment Services, QNB and other local acquirers |
| Bahrain | **BENEFIT** and BenefitPay | Tap, MyFatoorah, Amazon Payment Services |
| Oman | **OmanNet** debit | Tap, MyFatoorah, Amazon Payment Services, Paymob, Thawani |

A GCC-wide gateway (for example, Tap or MyFatoorah) can cover several of these with one integration; confirm each national scheme is enabled for the merchant's country.

### Rest of the Arab world

| Market | Customers expect | Notes |
|--------|------------------|-------|
| Jordan | Cards, **CliQ** instant transfers, eFAWATEERcom bill payments | Check regional gateways (for example, Tap, PayTabs) for Jordanian entities. |
| Morocco | Cards through the **CMI** interbank network, cash on delivery | Local acquiring runs through CMI-connected banks. |
| Elsewhere | Cards, cash on delivery, local wallets | Coverage is thin and changes fast. Shortlist from regional gateways and merchant-of-record coverage pages, and say plainly when no licensed online option exists. |

### Europe and the United Kingdom

| Customers expect | Candidates | Notes |
|------------------|------------|-------|
| Cards with **Strong Customer Authentication** (3-D Secure 2 under PSD2); SEPA Direct Debit; local methods: iDEAL (Netherlands), Bancontact (Belgium), BLIK (Poland), Klarna; Apple Pay and Google Pay; in the UK, Bacs Direct Debit and pay-by-bank | Stripe, Adyen, Mollie, Checkout.com, Worldpay; GoCardless for direct debit; TrueLayer for UK pay-by-bank | iDEAL is moving to **Wero**: co-branding was required by 31 March 2026, the technical migration began in October 2026, and the banks and providers aim to finish it by 31 December 2027 (Dutch Payments Association, checked 2026-12-24). Ask the provider for the merchant's own date. giropay closed in 2024 and Sofort was folded into Klarna; do not build new integrations on either. Digital sales to EU consumers owe VAT where the customer lives (the One-Stop Shop scheme), or use a merchant of record. A seller established in one EU country only may charge its home VAT while such sales to other EU countries, added to its distance sales of goods there, stay within EUR 10,000 in this year and the last ([European Commission](https://vat-one-stop-shop.ec.europa.eu/one-stop-shop_en), checked 2026-12-25). |

### United States and Canada

| Customers expect | Candidates | Notes |
|------------------|------------|-------|
| Cards, Apple Pay and Google Pay, PayPal, ACH bank debits; Interac in Canada | Stripe, Braintree, Adyen, Square (in person), Authorize.net | Sales tax depends on each state's nexus rules; plan for a tax service or a merchant of record for digital goods. |

### India

| Customers expect | Candidates | Notes |
|------------------|------------|-------|
| **UPI** first, then cards, net banking and wallets | Razorpay, Cashfree, PayU; Stripe in preview | Reserve Bank of India rules: merchants may not store card numbers (card-on-file tokenisation through the network or gateway), and recurring e-mandates need extra authentication above ₹15,000 per transaction, or above ₹1,00,000 for insurance premiums, mutual funds and credit card bills ([E-mandate Framework, 2026](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13374), checked 2026-12-31). Use the gateway's mandate products for subscriptions. |

### East and Southeast Asia, Australia

| Market | Customers expect | Candidates |
|--------|------------------|------------|
| China (selling to Chinese consumers) | Alipay, WeChat Pay | Through Adyen, Stripe or Antom |
| Japan | Cards, konbini cash payments, PayPay | Stripe, KOMOJU, GMO Payment Gateway |
| Indonesia | **QRIS**, bank virtual accounts, e-wallets | Xendit, Midtrans, DOKU |
| Philippines | GCash, Maya, cards | PayMongo, Xendit |
| Thailand | **PromptPay**, cards | Omise (called Opn until March 2025), 2C2P, Stripe |
| Singapore, Malaysia | **PayNow**, **DuitNow**, cards, GrabPay | Stripe, Adyen, 2C2P, HitPay |
| Australia | Cards, PayTo, BPAY | Stripe, Adyen |

### Latin America

| Customers expect | Candidates | Notes |
|------------------|------------|-------|
| **Pix** (Brazil, the dominant method), boleto, cards with instalments; OXXO cash and SPEI transfers (Mexico) | Mercado Pago, Stripe (Brazil, Mexico), dLocal, EBANX | Cross-border sellers often use dLocal or EBANX to collect locally without a local entity. |

### Africa, Turkey, Pakistan

| Market | Customers expect | Candidates |
|--------|------------------|------------|
| Nigeria, Ghana, South Africa | Cards, bank transfers, USSD | Paystack (owned by Stripe), Flutterwave |
| Kenya | **M-Pesa** | Safaricom's M-Pesa APIs, Paystack, Flutterwave |
| Turkey | Cards with instalments (taksit) | iyzico, PayTR |
| Pakistan | JazzCash, Easypaisa, cards | Local gateways and bank acquirers; check current licensed providers |

---

## Common mistakes

| Mistake | What goes wrong | Do instead |
|---------|-----------------|------------|
| Picking the gateway by the customers' country, not the entity's | Onboarding is refused after the integration is built | Answer question 1 first; check the official coverage page |
| Launching in a market without its national method (mada, KNET, Meeza, UPI, Pix, iDEAL) | Most checkouts fail or are abandoned | Map the local method per market before choosing |
| Granting the plan on the success redirect | Paid status without payment, or lost payments when the tab closes | Entitlement only from the verified webhook ([`payments.md`](payments.md)) |
| Treating asynchronous methods (cash codes, bank transfers, boleto, OXXO) like cards | Orders stuck as "paid" or never fulfilled | Model `pending` with an expiry; fulfil on the completion webhook; cancel on expiry |
| Cancelling on expiry and ignoring a success that arrives later | The customer paid before the expiry but the delayed webhook finds a cancelled order: money taken, nothing delivered | A late success on an expired order goes to a recovery path: fulfil it if stock or capacity still allows, otherwise refund it automatically, and record which happened |
| Floats for money, or one currency assumed | Rounding errors; wrong amounts for zero- or three-decimal currencies (JPY, KWD, BHD, OMR) | Integer minor units plus an ISO 4217 currency on every amount, converted to the chosen provider's own amount rules before sending (some providers encode particular currencies differently from the ISO exponent) |
| No idempotency key on create and refund calls | Double charges and double refunds on retry | One stable key per logical operation (this charge, this refund), reused only for retries of that operation; without a provider key, the six steps named in best practice 4 below; dedupe webhooks by event id |
| Skipping 3-D Secure where the market requires it | Declines in the EU and in markets whose issuers enforce it | Use the gateway's authentication flow; test challenge and frictionless paths |
| Storing card numbers to "make renewals easy" | PCI scope and, in some markets, a direct breach of the regulator's rules | Saved methods through the gateway's tokens or mandates only |
| Two providers applied to one after the other | A refusal after weeks starts the wait again | Ask the first and the second choice on the same day, with the riskiest thing you sell named in the letter |
| Quoting fees from blogs | Margins wrong by several points | Provider pricing page or written quote; include FX spread, refund and dispute fees, and payout timing |
| No reconciliation | Payouts, fees and refunds drift from the product's ledger unnoticed | A daily job matching payouts and balance transactions to orders |
| Ignoring tax on cross-border digital sales | VAT or sales-tax liabilities found later | A tax service or a merchant of record; a decision recorded before launch |
| Selling digital goods inside a mobile app through a web gateway without checking store rules | App rejection or removal | Read the current App Store and Google Play payment rules for each region; they change |
| Live keys in CI, the frontend, or chat | Leaked keys and real charges | Live keys only in the production secret store; sandbox keys per environment |
| No plan for disputes and refunds | Lost chargebacks and angry customers | Refund and dispute flows in scope; evidence kept; refund policy shown before payment |
| Integrating gambling or another restricted category without written MCC / category approval | Account shut-off, fines, chargebacks, possible criminal exposure | Evidence of licence (where required) + provider underwriting before any adapter work; refuse misrepresentation |

## Best practices

1. **Hosted checkout** for card entry, or embedded fields with their recorded decision; the product server sees tokens, never card numbers.
2. **The webhook is the source of truth**: signature verified, deduplicated by event id, safe to receive late, twice or out of order. The business effect is idempotent too: granting a plan or credits is keyed to the payment (or entitlement operation) it belongs to, because a provider can send distinct events for the same payment.
3. **One `payments` record per attempt that reached the provider** with the provider's id, status, amount in minor units, currency and the idempotency key or reference it was sent with; state changes only forward, with the late-success recovery above as the one defined exception path.
4. **Every create, capture and refund call carries one stable identifier** for that logical operation, as the provider's idempotency key where it offers one, otherwise as your own reference. **A reference alone protects nobody:** follow all six steps of [`payments.md`](payments.md#every-call-that-moves-money-write-send-ask), above all one sender, and no second call before the provider's clear word that the first can no longer move money. The identifier is the attempt id for its charge, and its own id for each capture and each refund, the same again when that refund is retried, so that two partial refunds never share a key and one refund is never paid twice.
5. **Show the full price, currency, period and renewal** before payment, and a cancel path as easy as signing up.
6. **Test the failure paths in the sandbox:** declined card, authentication challenge, timeout after charge, duplicate webhook, forged signature, expired cash reference, partial refund.
7. **Reconcile daily** and alert on mismatches.
8. **Store each provider's ids**, so support can find a payment from either side.
9. **Log payment events without card data or personal data** beyond what support needs.
10. **Re-check the provider before launch:** licence, coverage, methods, payout account verified, live webhooks registered, keys rotated.

## Professional bar (checklist)

Before a gateway choice is recorded:

1. The entity's country is on the provider's official coverage page, checked this session.
2. The market's national or dominant methods are supported for this merchant.
3. The provider is licensed where the market requires it.
4. If the product is gambling or another restricted category: written provider approval for that MCC/business type is on file (or the work stops).
5. The billing model (one-off, recurring, marketplace payouts) is supported, with a sandbox and signed webhooks.
6. Fees come from the provider's own page or a quote, including FX and payout timing.
7. Tax handling for cross-border sales is decided (tax service, registrations, or a merchant of record).
8. The pick, its reason and one alternative are in the product's `docs/DECISIONS.md`.
