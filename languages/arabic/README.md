# Arabic (Modern Standard)

| | |
|--|--|
| **BCP 47** | `ar` |
| **Direction** | rtl |
| **Script** | Arabic script (abjad); contextual letter forms; optional Eastern Arabic-Indic digits |
| **Intent** | Ship Arabic UI and data correctly: RTL layout, mixed Arabic–Latin bidi display, MSA copy, collation, display-vs-index normalization, and search without dialect leakage unless the product explicitly chooses it. |

## Summary

Agent guidance for building **product** experiences in **Arabic (Modern Standard)**.

Open only after [`07-judgment/languages.md`](../../07-judgment/languages.md) names this locale. Never paste packs into products (SF-23).

## UI / UX

Treat Arabic as a first-class locale, not an English layout flipped at the end.

### Must

- Full RTL: html dir=rtl (and lang=ar); logical CSS (inline-start/end, margin-inline) — not physical left/right for layout
- Mirror navigation, steppers, and chevrons; do not mirror brand marks or media that are not directional
- Labels, errors, and empty states in Modern Standard Arabic (MSA) unless product rules allow a named dialect
- Form fields: labels above or start-aligned; keep numbers readable (decide Western vs Eastern digits in DESIGN and stick to it)
- Diacritics: if the product shows vocalized Arabic, preserve them in the UI; do not treat tashkeel as decoration to strip for layout convenience
- WCAG: contrast and focus rings work in RTL; language switch names the other language in its own script

### Avoid

- Dialect slang in legal/pricing/consumer-facing text when MSA is required
- Hard-coded left/right padding that breaks RTL
- Mirroring logos, photos, or charts incorrectly
- Mixing digit systems in the same surface without a DESIGN rule

### Review prompts

1. Does the first viewport read correctly in RTL?
2. Is address/tone (formal vs informal) consistent?
3. Do strings fit without clipping after translation expansion?
4. Are digits and optional diacritics consistent with DESIGN?

## Mixed Arabic–Latin display (bidi)

When a line mixes Arabic with English words, paths, or code, many UIs and terminals pick direction from the **first strong letter**. A line that starts with Latin (e.g. `React بيستخدم useState…`) is laid out LTR and reads scrambled; even Arabic-first lines can flip tokens (`.env` → `env.`, `init()` → `()init`).

### Rules

1. **Display layer, not storage.** Prefer applying direction at render (CSS `dir` / isolation, or ephemeral Unicode isolates when the host only draws plain text). Do **not** bake RLM/RLI/LRI into API payloads, databases, or kit documentation — kit structure gates reject bidi controls in kit files (Trojan Source defense). Product copy in git stays plain Unicode Arabic + Latin.
2. **Arabic-reading lines:** force RTL for the line (e.g. RLM + an RLI…PDI wrapper, or equivalent CSS), even when the line opens with an English token.
3. **Isolate Latin / code runs:** wrap each whole Latin phrase, path, or code-like span in one LTR isolate (LRI…PDI, or an element with `dir="ltr"`; `unicode-bidi: isolate` alone keeps the line's RTL direction) so dots, brackets, and numbers stay with it. Never wrap the words of one phrase separately: the phrase then reads backwards.
4. **Keep markdown / commands clean.** Never inject marks inside fenced or inline code, link URLs, or English-only table cells — operators copy those strings. Keep emphasis delimiters and bracket pairs intact.
5. **Idempotent.** Strip existing bidi marks before re-applying so a second pass equals the first.
6. **Judge “Arabic line” by letters, not punctuation.** Arabic commas/question marks alone do not make a line Arabic. In a mostly-Arabic message, any line with an Arabic word may need isolation; a mostly-English message that quotes one Arabic word should stay LTR.
7. **Know the host.** Terminal emulators differ; GUI chat often renders isolates fully. Prove on the surfaces users actually read.
8. **Emails and other apps you do not control:** support for isolates is optional in the [Unicode algorithm](https://www.unicode.org/reports/tr9/#Explicit_Formatting_Characters), so use its implicit marks when the message is built: LRM on both sides of a Latin word or phrase, and RLM outside them in an Arabic sentence. Put them around the whole phrase: around each word, “John Smith” reads backwards. Without them `C#` reads as `#C` and `.NET` as `NET.`.

### Intentional isolates ≠ Trojan Source

Malicious bidi overrides that disguise code are rejected ([`07-judgment/agent-skills.md`](../../07-judgment/agent-skills.md) vet table). **Intentional** display isolation for bilingual UI/chat is the opposite problem: make mixed text readable without changing stored meaning. Cite craft: [amElnagdy/claude-arabic-bidi](https://github.com/amElnagdy/claude-arabic-bidi) (MIT) — optional Claude Code display hook; do **not** vendor the plugin as kit SoT.

## Frontend

Pair with technologies packs for the UI framework; locale rules here win for Arabic-specific behavior.

### Must

- i18n catalogs with `ar` keys; never concatenate sentences — use ICU/MessageFormat for plurals where needed
- Fonts that cover Arabic (and Latin if bilingual); test shaping for lam-alif, contextual forms, and optional diacritics
- `dir` and `lang` on the document root; per-snippet `lang` when embedding English inside Arabic
- Input: accept keyboard variants users type (`ي/ى`, `ك/ک`, `ه/ة`); **normalize for search**, not for every keystroke display
- Digits: product DESIGN picks Western (`0-9`) or Eastern Arabic-Indic; render consistently; do not silently convert in the UI without a product rule
- Clean paste: presentation-form Arabic (Unicode compatibility / Arabic Presentation Forms) should round-trip to basic letters for editing; strip non-text noise without deleting legitimate Latin/ASCII in bilingual fields

### Avoid

- Browser default fonts that miss Arabic glyphs
- Assuming `string.length ===` visual length for truncation (grapheme clusters + combining marks)
- Dediacritizing (stripping tashkeel) in the UI when the user entered vocalized text
- Client-side "Arabic cleanup" that deletes Latin-1 letters the product still needs (emails, codes)

### Letters in motion

A film, a headline that writes itself, a "wave" effect: libraries split the text into letters and move each one. Arabic letters are joined, so this breaks the word.

- Split by **word or line**. That looks calm and is right in every font.
- When single letters must move, know what breaks them: `display: inline-block` around a letter shows it in its isolated form. Tried in Chrome with eight fonts (2026-12-31): letters in plain inline spans stay joined, for colour or opacity; letters in `inline-block` spans need U+200D (zero width joiner) on each side that joins. Try it with your own font.
- A letter keeps its marks, and lam with alef stays one piece: split with `Intl.Segmenter` and join the pair again.
- `dir="rtl"` and `lang="ar"` stand on the element around the pieces, and the first word is the right one: the delay counts from the right. Screen readers get the whole sentence (`aria-label` on the holder, the pieces hidden).

## Backend / API

Product COMPLIANCE may require Arabic consumer-facing docs — keep that in product docs, not this pack.

### Must

- Store locale (`ar`/`en`/…) on the user/account; `Accept-Language` is a hint, not the only source of truth when signed in
- Validation messages and emails: MSA catalogs; no auto-translate of user content without explicit request
- APIs: UTF-8 everywhere; do not strip Arabic letters in sanitizers
- Persist **Unicode Arabic script** for names, resumes, and free text — not Latin transliteration encodings
- Auth and legal pages: Arabic available when local consumer law requires it
- Search/filter endpoints: apply the same normalization policy as [§ data and search](#data-and-search) on both write-index and query paths (idempotent)

### Avoid

- ASCII-only validators that reject Arabic names
- Silent machine translation of resumes/content
- Treating MSA and dialect as interchangeable in stored labels without an explicit product dialect policy
- Shipping Buckwalter (or similar) strings over the public API

### NLP packages (judgment)

When the product needs morphology, dialect ID, NER, or robust Arabic cleaning beyond a few documented folds, evaluate a maintained Arabic NLP suite under [`07-judgment/packages.md`](../../07-judgment/packages.md) (cost, license, OS support, model size). Do not invent a private morphology engine for a small match feature.

## Data and search

Backups and dumps must preserve UTF-8. Separate **display text** (as the user wrote it) from **search/index keys** (normalized).

### Must

- DB collation that sorts Arabic correctly (e.g. ICU / `utf8mb4_unicode_ci` class — pin what your engine supports)
- Search/index pipeline (document the order; apply to query *and* indexed fields the same way):
  1. Unicode normalize (NFC; NFKC only when you intentionally fold compatibility forms)
  2. Strip tatweel / kashida (`U+0640`) for matching
  3. Optionally strip tashkeel (diacritics) for matching — never strip them from stored user-facing content unless the product says so
  4. Fold alef variants (`أ إ آ ٱ → ا`) and often yeh / alef maksura (`ى → ي`) and teh marbuta (`ة → ه`) **for search only**
  5. Decide Eastern Arabic-Indic vs Western digits once; fold for search if both appear in input
- Full-text: prefer engines that tokenize Arabic; whitespace-only tokenizers miss clitics — test prefix/infix search on real Arabic tokens
- Exports/PDF: embed Arabic-capable fonts; set RTL in the document when needed

### Avoid

- Latin-only collations for Arabic primary data
- Case-folding rules copied from English
- Writing Buckwalter / SafeBW / HSB (or other Latin transliteration) into product databases or APIs — store Unicode Arabic script; transliteration is for NLP tooling, not user data
- Applying aggressive alef/teh-marbuta folds to *stored* display strings (breaks correct spelling and legal names)

### NLP / morphology (when the product earns it)

- Naive `split(/\s+/)` is not Arabic morphology. For search quality, spelling variants, or morphology-aware features, prefer a **verified Arabic NLP package** over a DIY character map ([`07-judgment/packages.md`](../../07-judgment/packages.md)).
- Dialect ID, NER, sentiment, and morphological disambiguation belong only when requirements name them — do not pull heavy model stacks "for later."
- Reference practice for Arabic text utilities (normalize, dediacritize, clean presentation forms): CAMeL Lab / CAMeL Tools concepts — re-verify the current library before depending on it in a product.

### Exports

## Pitfalls

### Common failures

- Shipping LTR English layout with Arabic text stuffed in
- Using dialect in UI while requirements demand MSA
- Breaking mixed Arabic–English sentences without bidi isolation (first-strong letter wins; Latin openers scramble the line — see § Mixed Arabic–Latin display)
- Rejecting `ی/ک` vs `ي/ك` and locking out keyboard variants
- Normalizing alef/teh-marbuta **into the database** so legal names and MSA spelling are permanently altered
- Indexing raw text while querying normalized text (or the reverse) — silent empty search
- Leaving tatweel / decorative elongation in match keys
- Stripping tashkeel from user content the product was supposed to keep
- Storing or exchanging Buckwalter/SafeBW instead of Unicode Arabic
- "Cleaning" Arabic by deleting everything outside a tiny allow-list and destroying bilingual fields
- Assuming one tokenizer / stemming rule from English IR will work on Arabic clitics

### Confused with

| Other | Note |
|-------|------|
| English pack (baseline LTR) | Kit docs stay English (SF-21); product UI may be Arabic |
| Generic i18n without RTL | Direction + shaping are first-class here |
| Arabic *NLP research encodings* | Tooling concern — not product storage |

### Combines with

- english (bilingual products)
- technologies frontend packs
- packages judgment when Arabic NLP is in scope

### Checklist before Done

1. `lang` / `dir` correct on document?
2. Catalogs cover this locale for user-facing strings?
3. Collation **and** search-normalization policy documented (display vs index)?
5. Formality and regional variant (MSA vs named dialect) chosen?
6. Digits policy (Western vs Eastern) fixed in DESIGN?
7. No transliteration encoding in product APIs/DB?
8. If models write Arabic: fictional locale golden eval covers MSA / allowed dialects (factory [`ai-engineering.md`](../../07-judgment/ai-engineering.md) § Locale and dialect golden evals)?

## Sources

| Source | Checked |
|--------|---------|
| Unicode / CLDR / ICU locale concepts (general) | 2026-11-28 |
| W3C i18n / WCAG direction & language (general) | 2026-11-28 |
| Unicode UAX #9 (marks, isolates, conformance) | 2026-12-22 |
| CAMeL Lab Arabic NLP practice (normalize, dediacritize, clean presentation forms, MSA vs dialect tooling — concepts only; MIT-licensed CAMeL Tools as reference) | 2026-11-28 |
| Product DESIGN + COMPLIANCE when market law applies | 2026-11-28 |
