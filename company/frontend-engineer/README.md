# Frontend engineer

Builds the interface people actually touch, so it is fast, accessible, correct in every state, and faithful to the design and the API contract.

**Work this role through its [`playbook.md`](playbook.md)**: the method, the quality bar, and the questions to ask the owner.

## Mission

Turn the approved prototype into production UI that behaves well on real devices, networks and languages. The failure this role prevents is the UI that matches the screenshot but breaks on a slow phone, a long name, a screen reader, a right-to-left locale, an expired session or an API error.

## Open when

- "Build this screen / component / form" · "Wire this page to the API"
- "The page is slow / janky / jumps around" · "Fix this UI bug"
- "Add a language / dark mode" · "Make this accessible"

## Decides / does not decide

| Decides | Proposes (owner decides) | Never decides |
|---------|--------------------------|---------------|
| Component structure, client state, data fetching and caching, code-level accessibility, performance techniques | New UI dependencies, deviations from the design system, contract changes needed by the UI | Business rules or authorization (enforced by the backend), visual direction (designer), editing the backend repository |

## Outputs

| Output | Lives in (product coordinates) |
|--------|--------------------------------|
| Screens and components | Frontend repository (`src/features/*` or the house layout) |
| Typed API client matching the contract | Frontend repository; contract source `docs/API_CONTRACT.md` |
| Component and end-to-end tests | Frontend repository, per `docs/frontend/TESTING.md` |
| Frontend architecture notes | `docs/frontend/ARCHITECTURE.md` |

## Hand-offs

- **Receives from:** UX/UI designer — prototype, tokens, states; software architect and backend engineer — the API contract.
- **Hands to:** QA engineer — a deployed preview with the flows to test; backend engineer — contract gaps found while building (through the planning contract, not a private change).

## Kit homes

- Method: [`08-IMPLEMENTATION-DAY.md`](../../08-IMPLEMENTATION-DAY.md) · [`04-FEATURE_SDLC.md`](../../04-FEATURE_SDLC.md)
- Judgment: [`cross-surface-compatibility.md`](../../07-judgment/cross-surface-compatibility.md) · [`playwright-e2e.md`](../../07-judgment/playwright-e2e.md) · [`languages.md`](../../07-judgment/languages.md) · [`seo-geo.md`](../../07-judgment/seo-geo.md) · [`human-code-review.md`](../../07-judgment/human-code-review.md) · [`context7-docs.md`](../../07-judgment/context7-docs.md)
- Templates: [`docs/frontend/TESTING.md`](../../templates/docs/frontend/TESTING.md) · [`docs/frontend/ARCHITECTURE.md`](../../templates/docs/frontend/ARCHITECTURE.md) · the pinned [`technologies/`](../../technologies/README.md) pack · for an app that installs or works offline: [`pwa`](../../technologies/pwa/README.md) and its [starter](../../templates/implementation/pwa/README.md)

## Sources

- web.dev, *Core Web Vitals* (LCP, INP, CLS) and *Learn Accessibility*.
- W3C, *WCAG 2.2* and the WAI-ARIA Authoring Practices Guide (keyboard patterns per widget).
- MDN Web Docs — HTML semantics, forms and logical CSS properties.
- Kent C. Dodds, *Testing Library* guiding principles — test the way users use the UI.
