# Anti-slop — {{PRODUCT}}

Distilled **anti-slop** rules for product UI. Visual authority stays with `DESIGN.md` and the locked tokens. Do **not** install external taste / landing packs as always-on authority.

## Locked dials (set once per product)

| Surface | Variance | Motion | Density | Notes |
|---------|----------|--------|---------|-------|
| Core product UI | low–medium | low | product-appropriate | Prefer calm operable screens |
| Marketing / landing only | medium | low–medium | lower | Persuade without rewriting the product look |

If an external skill suggests high variance / cinematic motion on operable screens: **ignore it** — the lock above wins.

## AI tells — banned in the product

- Generic AI purple/pink gradients, dark mesh, glassmorphism, neumorphism, six white bento boxes
- Replacing locked fonts with Inter / Geist / Outfit / display serif “because the skill said so”
- Uppercase eyebrow spam above every section
- Scroll-magnetic / parallax / spring on every card / infinite pulse
- Fake foreign names and companies when the market expects local context
- English marketing clichés: Elevate · Seamless · Unleash · Next-Gen · Game-changer · Delve
- `Lorem ipsum` · `Oops!` · `window.alert` · buttons pointing to empty `#`
- Emoji as UI icons
- A caption under every picture explaining or labelling it; licence credits go in one footer line
- Carousels, tilt-on-hover and auto-rotating tabs that hide content behind a timer
- Shader grounds, particle scenes or WebGL on a product whose subject is not technical; show its real screens or real photographs instead
- Content that sits off the grid: left and right content edges differ, or one block bleeds to a single side
- A visual slot that renders only its background (blank canvas, photo never loaded, reveal that never fired) at any supported width

## Copy tells — banned in the product

A model writes the phrasing that fits the most pages; the specific must come from the product docs, never from style. One tell proves little; clusters are the signal. Each ban needs the positive move beside it, or the nearest substitute appears.

| Tell | Write instead |
|------|---------------|
| Hype words standing in for a fact (powerful, robust, effortless, world-class) | The fact the word hides: the figure, the failure case, the setup steps |
| Stock lines ("Join thousands of", "Ready to transform your…?", "X made simple") | What the product does, for whom, in a plain sentence |
| Invented specifics (exact times, batch numbers, "38% fewer") used as decoration | Only details the requirements give; otherwise a plainer line |
| A strip of three or four unsourced figures under the hero | Each real number inside the sentence it proves |
| Every section shaped eyebrow → claim → lede → three cards | Shape each section from the reader's next question |
| Two-fragment or number-pair headings ("Twelve rooms. Three ways.") on every section | A heading with a noun that says what the section holds |
| "Not X but Y" and its substitutes (rather than, instead of, without the) | State the positive fact alone |
| Virtue words about ourselves (honest, calm, genuinely, thoughtful) | Show it with a fact or an admission |
| A quip or moral closing every paragraph | End on information; spend humour in microcopy |
| The model's default cast of person and company names | Fictional names that fit the market, locale and era |
| Polished testimonials, "Most popular" badges, round proof figures | None until real ones exist (never fabricated social proof) |
| The page talking about itself ("Below you'll find", "This section shows") | Just the content |
| Perfectly even cards and paragraphs | Length follows the material |
| Hand-tuned hero over stock errors and a stock thank-you | Write microcopy in the same voice |

**Over-correction is its own tell:** banning dashes breeds full-stop drumbeats, banning hype breeds calm-word filler, "be specific" breeds invented numbers. Counter each with a fact, not a new habit.

## Anti-slop that fits Operate

| Do | Don't |
|----|-------|
| Audit → fix inside locked tokens | Rewrite the stack for a marketing look |
| Visible focus; light hover/active | No focus / pointless instant transitions |
| Content-shaped empty/loading states | Spinner in an empty middle; silent blank |
| Clear current nav | Dead links |
| Motion via transform/opacity if needed | Animating layout properties casually |
| Semantic HTML; tokenized z-index | Div soup; `z-index: 9999` |
| Organic fictional data | Fake round vanity numbers |

## With the pre-delivery checklist

Before closing a screen: `PRE-DELIVERY-UX.md` **and** this scan. Log owner-reported defects in `DESIGN-ERRORS.md`.
