# English

| | |
|--|--|
| **BCP 47** | `en` |
| **Direction** | ltr |
| **Script** | Latin |
| **Intent** | Treat English as the baseline LTR locale and the instruction language of this kit — clear UI copy, consistent locale formats, and no US/UK silent mix. |

## Summary

Agent guidance for building **product** experiences in **English**. This pack is written in **English only** (SF-21) — it teaches how to handle the locale; it does not switch the kit's documentation language.

Open only after [`07-judgment/languages.md`](../../07-judgment/languages.md) names this locale. Never paste packs into products (SF-23).

## UI / UX

English UI can still be secondary to Arabic (or another) market default — check product SEO/locale defaults.

### Must

- html lang=en dir=ltr unless embedding other scripts
- Pick one regional default for the product (en-US vs en-GB) for dates, spelling, and currency examples — document it in DESIGN
- Plain language; avoid idioms that fail for non-native readers when the audience is global
- Sentence case vs Title Case: follow the product DESIGN consistently

### Avoid

- Mixing color/colour and mm/dd vs dd/mm in the same product without locale tags
- US-only assumptions (ZIP, state) on global forms

### Review prompts

1. Does the first viewport read correctly in LTR?
2. Is address/tone (formal vs informal) consistent?
3. Do strings fit without clipping after translation expansion?

## Frontend

Kit docs stay English (SF-21); product UI English is separate.

### Must

- i18n ready even if English-only today: keys not hardcoded mega-strings in many files
- Intl.DateTimeFormat / NumberFormat with explicit locale
- Plural rules via ICU (one/other is not enough for all future locales — keep messages structured)

### Avoid

- String concat for whole sentences
- toLocaleString() without locale argument in shared code

### Stack pointer

Apply with the product's pinned UI stack packs under [`technologies/`](../../technologies/README.md). Locale rules in this folder win over generic English assumptions.

## Backend / API

Agent replies to humans in English per standing — that is communication, not this pack.

### Must

- Default message catalogs in English for logs and admin when no locale is set — never leak other locales into kit docs
- UTF-8; ASCII transliteration only when a legacy interface requires it and is documented

### Avoid

- Assuming all names are ASCII
- Logging PII in English prose dumps

### Contract notes

- Locale fields belong on account/session where the product stores preference.
- Do not invent endpoints outside the product API contract.

## Data and search

Full-text English stemming is engine-specific — pin in product DECISIONS.

### Must

- Collation appropriate for English (case-insensitive search policy documented)
- Store timestamps in UTC; render with locale

### Avoid

- Local server timezone as source of truth

### Exports

PDF/DOCX/CSV must preserve Unicode and, when relevant, direction.

## Pitfalls

### Common failures

- Hardcoding en-US formats in a product whose market is en-GB or mixed
- Using English as the only stored content while claiming bilingual
- Putting non-English kit instructions 'for authenticity' (forbidden — SF-21)

### Confused with

| Other | Note |
|-------|------|
| Kit documentation language (always English) | See selector |
| Product UI English locale | See selector |

### Combines with

- arabic (bilingual MENA products)
- other locale packs when adding languages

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
