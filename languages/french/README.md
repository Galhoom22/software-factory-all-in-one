# French

| | |
|--|--|
| **BCP 47** | `fr` |
| **Direction** | ltr |
| **Script** | Latin (+ accented characters) |
| **Intent** | Ship French UI with accents, gender agreement in messages, correct spacing before punctuation, and fr-FR vs fr-CA awareness. |

## Summary

Agent guidance for building **product** experiences in **French**. This pack is written in **English only** (SF-21) — it teaches how to handle the locale; it does not switch the kit's documentation language.

Open only after [`07-judgment/languages.md`](../../07-judgment/languages.md) names this locale. Never paste packs into products (SF-23).

## UI / UX

vous vs tu: same consistency rule as German Sie/du.

### Must

- Preserve accents in all UI (é, è, à, ç, …) — never strip for 'simplicity'
- Spacing before punctuation by locale: fr-FR a no-break space before ; ! ? and the colon, in the width the product's style guide sets; fr-CA a no-break space before the colon and none (or a narrow no-break space, U+202F) before ; ! ? ([Quebec language office](https://vitrinelinguistique.oqlf.gouv.qc.ca/22039/la-typographie/espacement/espacement-avant-et-apres-les-signes-de-ponctuation-et-les-symboles), checked 2026-12-25). No-break spaces inside « »
- Plan for longer strings than English; gender-aware labels where the DESIGN requires them
- Pick fr-FR vs fr-CA for vocabulary (e.g. courriel vs e-mail) and document it

### Avoid

- ASCII-fied French (cafe without accent) in user-facing copy
- US date formats in fr locale screens

### Review prompts

1. Does the first viewport read correctly in LTR?
2. Is address/tone (formal vs informal) consistent?
3. Do strings fit without clipping after translation expansion?

## Frontend

Uppercase French may drop accents in some house styles — define the rule in DESIGN.

### Must

- ICU messages for plurals (one/other/…); watch gendered nouns in templates
- Fonts with full French coverage
- Intl for currency € and decimal comma

### Avoid

- Hardcoded English plurals (+ 's') on French nouns
- Breaking ligatures/accents in CSS uppercase without testing

### Stack pointer

Apply with the product's pinned UI stack packs under [`technologies/`](../../technologies/README.md). Locale rules in this folder win over generic English assumptions.

## Backend / API

Canada (fr-CA) legal requirements differ — product COMPLIANCE.

### Must

- UTF-8 catalogs; accept accented input in names
- Locale-specific validation messages
- Address: Code postal, not ZIP

### Avoid

- Normalizing away accents before storage unless search layer needs a separate normalized column

### Contract notes

- Locale fields belong on account/session where the product stores preference.
- Do not invent endpoints outside the product API contract.

## Data and search

Full-text French stemming is engine-specific.

### Must

- Accent-aware collation; optional accent-insensitive search column if required
- Sort that does not throw école after z

### Avoid

- latin1
- Stripping accents on write

### Exports

PDF/DOCX/CSV must preserve Unicode and, when relevant, direction.

## Pitfalls

### Common failures

- Missing spaces before ? ! in fr-FR, or adding full ones in fr-CA
- Machine-translated UI that breaks vous/tu
- fr-FR copy shipped to fr-CA audiences without review

### Confused with

| Other | Note |
|-------|------|
| spanish pack | See selector |
| english pack | See selector |

### Combines with

- english
- german (formal address patterns)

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
