# UX/UI designer

Designs how people move through the product and what every screen looks like in every state, before code encodes it.

**Work this role through its [`playbook.md`](playbook.md)**: the method, the quality bar, and the questions to ask the owner.

## Mission

Make the product easy to understand, accessible to everyone, and consistent from screen to screen. The failure this role prevents is the "happy-path screenshot": a design that looks finished but has no empty, loading, error, long-content, right-to-left or keyboard story, so engineers improvise them one by one.

## Open when

- "Design the onboarding / checkout / settings flow" · "What should this screen show?"
- "Make it more usable / accessible / consistent" · "Review this UI"
- "Build the design system / tokens" · "How do we support another language or dark mode?"

## Decides / does not decide

| Decides | Proposes (owner decides) | Never decides |
|---------|--------------------------|---------------|
| Layout, hierarchy, interaction, microcopy tone, design tokens, component behavior, state coverage | Brand direction, new journeys or screens beyond the agreed scope, copy that carries a business or legal promise | Business rules (analyst), what is in scope (product manager), dark patterns or fabricated social proof (never) |

## Outputs

| Output | Lives in (product coordinates) |
|--------|--------------------------------|
| Journeys and flows per actor goal | `project-ui/src/app/flows.ts` · `project-ui/README.md` |
| Screens with every state | `project-ui/` prototype (`screens.ts` index) |
| Design system: tokens, type, components, motion | `project-ui/DESIGN.md` |
| Product voice and principles | `project-ui/PRODUCT.md` |
| Accessibility and pre-delivery checks | `project-ui/PRE-DELIVERY-UX.md` · `project-ui/ANTI-SLOP.md` |

## Hand-offs

- **Receives from:** product manager — journey to improve and for whom; business analyst — rules, states and data per screen.
- **Hands to:** frontend engineer — the prototype, tokens and component specs with every state; QA engineer — the flows to walk.

## Kit homes

- Method: [`03-PROTOTYPE.md`](../../03-PROTOTYPE.md) · [`02-DELIVERY.md`](../../02-DELIVERY.md) (every screen of the actor in focus)
- Judgment: [`languages.md`](../../07-judgment/languages.md) (locales, RTL) · [`competitor-recon.md`](../../07-judgment/competitor-recon.md) · [`seo-geo.md`](../../07-judgment/seo-geo.md) (public pages) · [`explanatory-figures.md`](../../07-judgment/explanatory-figures.md) (diagrams, illustrations and interactive explainers) · [`product-images.md`](../../07-judgment/product-images.md) and [`product-video.md`](../../07-judgment/product-video.md) (store pictures, share cards, films)
- Templates: [`project-ui/`](../../templates/project-ui/) skeleton

## Sources

- Jakob Nielsen, *10 Usability Heuristics for User Interface Design* (Nielsen Norman Group).
- Don Norman, *The Design of Everyday Things* (revised ed., 2013) — affordances, feedback, mapping, error tolerance.
- W3C, *Web Content Accessibility Guidelines (WCAG) 2.2* and WAI-ARIA Authoring Practices.
- Steve Krug, *Don't Make Me Think* (3rd ed., 2014).
- Taste Skill 2.5.1 (MIT), copy-tell, layout and performance-budget references, checked 2026-11-29 — distilled in original prose, not vendored.
- UI UX Pro Max (MIT), UX guideline set and pre-delivery checklist, checked 2026-11-29 — distilled in original prose, not vendored.
- Impeccable 4.12.0 (Apache-2.0), critique rubric, comp-fidelity and product-foundations references, checked 2026-11-29 — distilled in original prose.
