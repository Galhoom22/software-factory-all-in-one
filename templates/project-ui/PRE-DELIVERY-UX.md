# Pre-delivery UX checklist — {{PRODUCT}}

Tick before closing any visible UI screen. Inspired by common UX skill checklists (**checklist only** — do not install a competing design-system generator).

Visual authority stays with: `PRODUCT.md` · `DESIGN.md` · Impeccable (if used) · `ANTI-SLOP.md` · `DESIGN-ERRORS.md`.

## Before delivery (every screen)

### Accessibility and focus

- [ ] Text contrast meets WCAG 2.2 AA for the surface
- [ ] Keyboard focus is visible — never `outline: none` without a replacement
- [ ] Meaning is not carried by color alone
- [ ] Clickable targets ≈ 44px with a suitable cursor (WCAG 2.2 floor: 24×24 CSS px or the spacing exception)
- [ ] Meaningful icons and control borders reach 3:1 against what is next to them
- [ ] Sticky headers, banners and overlays never hide the focused control
- [ ] Every drag action has a single-click and a keyboard alternative
- [ ] A box that scrolls on its own, such as a wide table or a tall preview, takes keyboard focus and has a name: `tabindex="0"`, a role and a label (WCAG 2.1.1)
- [ ] No box that scrolls is hidden from screen readers while it is in use (a closed dialog, or the page behind an open one, stays hidden and out of the Tab order); inside it, hide only a decorative picture or content that is not in use, such as a closed panel, and give a picture that carries meaning its text alternative. The Tab key can stop on such a box anyway ([Chrome](https://developer.chrome.com/blog/keyboard-focusable-scrollers)), and a hidden stop says nothing (WCAG 4.1.2, [W3C](https://www.w3.org/WAI/standards-guidelines/act/rules/6cfa84/); both checked 2026-12-22)
- [ ] Sign-in allows password managers and paste (one-time codes included); no puzzle-only step
- [ ] Icon-only controls have an accessible name and announce pressed / expanded / selected state; decorative icons next to text are hidden from assistive tech
- [ ] Dialogs move focus in on open, keep Tab inside, close on Escape and return focus to the opener
- [ ] Dark theme contrast is checked on its own, never assumed from the light theme

### Forms and feedback

- [ ] A failed submit keeps every value the user typed; nothing is cleared
- [ ] A field is not flagged before the user has typed in it and left it; empty required fields are reported on submit
- [ ] Each error sits below its field, says the cause and the fix, and is linked with `aria-describedby`; it clears as soon as the value is valid
- [ ] With several errors, focus moves to a summary at the top whose items link to the fields
- [ ] Submit stays enabled and says what to fix; it is disabled only while the request is in flight
- [ ] Input is forgiving: spaces, hyphens and brackets in numbers and codes are accepted, names keep accents and apostrophes
- [ ] Leaving or closing with unsaved edits asks first, and never when nothing changed
- [ ] Information already given in the same flow is not asked for again
- [ ] Error and must-act messages stay until fixed; auto-dismissing toasts are only for confirmations and never take focus

### Navigation and state

- [ ] Every key screen has its own URL, so a link, notification or refresh lands on it
- [ ] Back returns to the previous screen with its scroll, filters and typed input intact
- [ ] The current location is marked in the navigation, which stays in the same place on every page
- [ ] After a route change, focus moves to the main content
- [ ] Help and contact links keep the same order on every page
- [ ] A destination that is unavailable says why instead of disappearing

### Cognitive load

- [ ] One primary action per view; at most two or three secondary ones, everything else visibly quieter
- [ ] No step asks the user to weigh more than about four things at once; longer choice lists are grouped with a recommended default
- [ ] What a decision needs is on the same screen, not remembered from an earlier step or gathered from other tabs and dialogs
- [ ] Domain terms are plain or defined where they appear
- [ ] The same kind of action looks and behaves the same everywhere
- [ ] Each status has one name and one color on every screen, badge, filter and message
- [ ] A "needs you" list or badge counts only what this person can act on; each item leads with its recommended action

### Data, tables and charts

- [ ] Numbers, dates and money are formatted for the active locale; data columns use tabular figures
- [ ] Every chart has a text summary and a table alternative; series differ by more than color
- [ ] Charts have a loading, an empty and an error-with-retry state, never a blank axis frame

### Copy and direction

- [ ] Every interface language is complete (no mixed chrome)
- [ ] RTL / LTR alignment matches `dir` (icons, chevrons, progress)
- [ ] Long identifiers wrap safely; headings do not clip
- [ ] Empty / error / network states have a clear next action

### Icons and motion

- [ ] No emoji as product UI icons — use the locked icon set
- [ ] At most purposeful motion; respect `prefers-reduced-motion`
- [ ] Motion that starts by itself and lasts over five seconds has a visible pause, stop or hide control (WCAG 2.2.2); loops stop off screen
- [ ] No banned AI-slop patterns from `ANTI-SLOP.md`

### Frames and sanity

- [ ] Verify at the product’s staff and mobile viewports
- [ ] Screenshot in a real browser at 1440, 1024, 768 and 390 wide, and walk 320 for sideways overflow, colliding text and small tap targets
- [ ] Every visual slot draws at every width; a refused effect shows its still fallback
- [ ] Rebuild assets if styles changed; check the page in the browser (not from memory)
- [ ] When an approved comp exists, screenshot the build at the comp's width and compare them side by side; agents routinely believe a recreation matches when it does not
- [ ] Owner-reported design defect: fix + log in `DESIGN-ERRORS.md`
- [ ] Screen index / actor `screens.md` updated when a specimen was added or renamed

### Speed and weight (public pages)

- [ ] Every `<img>` has `width` and `height` (or `aspect-ratio`); layout shift stays under 0.1
- [ ] First-screen image eager with `fetchpriority="high"`; images below it lazy and `decoding="async"`
- [ ] Images served at no more than about 2× their shown width, in AVIF or WebP
- [ ] At most two font families and four font files; only used weights; `font-display: swap`
- [ ] Animate only transform and opacity; no scroll listeners or layout reads in move handlers
