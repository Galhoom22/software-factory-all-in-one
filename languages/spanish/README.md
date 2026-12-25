# Spanish

| | |
|--|--|
| **BCP 47** | `es` |
| **Direction** | ltr |
| **Script** | Latin (+ áéíóúüñ ¿¡) |
| **Intent** | Ship Spanish UI with accents, inverted punctuation, pluralization, and explicit es-ES vs es-419 (Latin America) choices. |

## Summary

Agent guidance for building **product** experiences in **Spanish**. This pack is written in **English only** (SF-21) — it teaches how to handle the locale; it does not switch the kit's documentation language.

Open only after [`07-judgment/languages.md`](../../07-judgment/languages.md) names this locale. Never paste packs into products (SF-23).

## UI / UX

Inverted punctuation is not optional decoration — it is orthography.

### Must

- Preserve accents and ñ; use ¿ ? and ¡ ! correctly in full sentences
- Choose es-ES vs LatAm (es-419 or country) for vocabulary (ordenador vs computadora) and document it
- Allow expansion vs English; avoid cramped buttons
- tú/usted consistency per product surface

### Avoid

- ASCII n for ñ in user-facing text
- Mixing Spain and Mexico terminology randomly

### Review prompts

1. Does the first viewport read correctly in LTR?
2. Is address/tone (formal vs informal) consistent?
3. Do strings fit without clipping after translation expansion?

## Frontend

Sort order: ñ is a distinct letter after n in standard Spanish collation; the `traditional` variant also separates ch and ll, so do not choose it just for ñ — verify engine behavior.

### Must

- ICU plurals for Spanish
- Fonts covering ñ and accented vowels
- Date/number formats via Intl for the chosen regional locale

### Avoid

- Uppercase that corrupts accents inconsistently
- Assuming one Spanish for all markets

### Stack pointer

Apply with the product's pinned UI stack packs under [`technologies/`](../../technologies/README.md). Locale rules in this folder win over generic English assumptions.

## Backend / API

Phone and ID formats vary by country — do not hardcode one country.

### Must

- UTF-8; accept ñ and accents in names/addresses
- Message catalogs per regional locale if you ship both ES and LatAm

### Avoid

- Treating ñ as n in unique keys/slugs without a redirect strategy

### Contract notes

- Locale fields belong on account/session where the product stores preference.
- Do not invent endpoints outside the product API contract.

## Data and search

Export/PDF fonts must include Spanish glyphs.

### Must

- Collation supporting ñ
- Search policy for accent/ñ insensitivity documented if used

### Avoid

- latin1
- Folding ñ to n on storage by default

### Exports

PDF/DOCX/CSV must preserve Unicode and, when relevant, direction.

## Pitfalls

### Common failures

- Omitting ¿¡ in questions/exclamations
- Spain-only copy for LatAm users
- Slugifying away ñ and breaking deep links

### Confused with

| Other | Note |
|-------|------|
| french pack | See selector |
| english pack | See selector |

### Combines with

- english
- arabic when shipping MENA + ES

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
