# German

| | |
|--|--|
| **BCP 47** | `de` |
| **Direction** | ltr |
| **Script** | Latin (+ ß, umlauts äöü) |
| **Intent** | Ship German UI with correct formal address, compound words, noun capitalization, and locale formats (de-DE vs de-AT/de-CH when relevant). |

## Summary

Agent guidance for building **product** experiences in **German**. This pack is written in **English only** (SF-21) — it teaches how to handle the locale; it does not switch the kit's documentation language.

Open only after [`07-judgment/languages.md`](../../07-judgment/languages.md) names this locale. Never paste packs into products (SF-23).

## UI / UX

Legal/consumer text may require German in DACH markets — product COMPLIANCE owns that.

### Must

- Decide Sie vs du (formal vs informal) once per product surface and keep it consistent
- Allow generous UI width — German strings often expand 20–40% vs English
- Capitalize nouns in UI copy correctly; do not 'simplify' by lowercasing nouns
- Use German typographic quotes and decimal comma in number examples when locale is de

### Avoid

- Mixing Sie and du in the same flow
- Truncating compounds with ellipsis that destroy meaning

### Review prompts

1. Does the first viewport read correctly in LTR?
2. Is address/tone (formal vs informal) consistent?
3. Do strings fit without clipping after translation expansion?

## Frontend

Test sort order with umlauts (Ä often near A depending on collation).

### Must

- Normalize ß/ss only with a documented policy; do not corrupt user input
- Fonts covering umlauts and ß
- Date format TT.MM.JJJJ (or locale Intl) — not US mm/dd
- Plural and gendered terms: prefer inclusive patterns the product DESIGN defines (e.g. neutral phrasing)

### Avoid

- ASCII folding that strips umlauts in display
- Hard-wrapped English layouts that clip German

### Stack pointer

Apply with the product's pinned UI stack packs under [`technologies/`](../../technologies/README.md). Locale rules in this folder win over generic English assumptions.

## Backend / API

Formal email salutations follow the Sie/du decision.

### Must

- UTF-8; accept äöüß in names and addresses
- Validation messages in German catalogs when locale=de
- Address forms: consider Straße, PLZ, Bundesland — not US state

### Avoid

- Rejecting ß as invalid character
- Shipping English-only invoices where German is required

### Contract notes

- Locale fields belong on account/session where the product stores preference.
- Do not invent endpoints outside the product API contract.

## Data and search

Swiss German (de-CH) may prefer ss over ß — regionalize if you ship CH.

### Must

- Collation that handles umlauts predictably (document phonebook vs dictionary order if it matters)
- Search: umlaut-insensitive options if product needs them — test explicitly

### Avoid

- Latin1 encodings
- Case-fold maps that break ß

### Exports

PDF/DOCX/CSV must preserve Unicode and, when relevant, direction.

## Pitfalls

### Common failures

- English-length buttons that overflow in German
- Informal tone in a formal B2B product
- Wrong decimal/thousands separators in finance UI

### Confused with

| Other | Note |
|-------|------|
| english pack | See selector |
| french pack (also gendered, different rules) | See selector |

### Combines with

- english
- frontend technologies packs

### Checklist before Done

1. `lang` / `dir` correct on document?
2. Catalogs cover this locale for user-facing strings?
3. Collation/search policy documented?
4. No kit docs written *in* this language (instructions stay English — SF-21)?
5. Formality and regional variant chosen?

## Sources

| Source | Checked |
|--------|---------|
| Unicode / CLDR / ICU locale concepts (general) | 2026-11-28 |
| W3C i18n / WCAG direction & language (general) | 2026-11-28 |
| Product DESIGN + COMPLIANCE when market law applies | 2026-11-28 |
