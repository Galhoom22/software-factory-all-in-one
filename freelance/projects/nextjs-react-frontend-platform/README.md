# Next.js / React frontend platform UI

| | |
|--|--|
| **Kind of project** | Build a modern, responsive frontend for a new web platform with Next.js and React: marketing/home, browse/list, profile pages, and auth/input forms — API-ready, performance- and SEO-aware, before the client's full idea and brand identity are shared |
| **Typical stack asked for** | Next.js, React, JavaScript or TypeScript, CSS (often Tailwind), Git/GitHub; sometimes UI/UX craft and bilingual/RTL |
| **Last checked** | 2026-12-05 — verify Next.js App Router and SEO defaults on the official docs before quoting or building |

Open only after [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) classifies a listing as this kind.

## What clients ask for

- A "modern, fast, fully responsive" frontend for a **new** platform (idea and brand often shared only after hire).
- Core surfaces: home, browse/display, profiles, registration and input forms.
- Clean, organised, expandable code; ready for backend API integration; strong performance and SEO; smooth UX on phone and desktop.
- Proof as **live links** of past Next.js/React work (not screenshots alone), plus professional Git/GitHub habits and clear communication.
- Variants to expect: marketing site only; authenticated app shell; bilingual Arabic/English with RTL; design from Figma vs design-system-first with no comps yet; fixed price vs **recurring** retainer (e.g. quarterly).

## Listings seen

| Date | Platform | Type | Budget band | Duration band | Stack | Outcome |
|------|----------|------|-------------|---------------|-------|---------|
| 2026-12 | Mostaql | Recurring | About USD 500 per quarter | Ongoing quarterly cycle | Next.js + React frontend | Harvest only |

**Patterns in the competing proposals on that listing** (summarised, no names): dozens of proposals arrived in the first hour. Strong openings named the real risk — building before brand/API exists — and offered a design-system or App Router plan, SSR/SEO for public pages, RTL readiness, or agreeing API shapes first. Weak ones opened with greetings and biographies, listed unrelated stacks, or promised a full platform for the quarter budget without scoping milestones. Several offered a free live mock of the home page within 48 hours.

## What the client actually needs

- **The real work is not "pretty pages".** It is a **component system and routing architecture** that survives brand and API changes: shared layout, tokens, form patterns, loading/empty/error states, and clear boundaries between server-rendered public pages and client interactive islands.
- **The one risk that decides success:** building UI against invented API shapes or a frozen visual identity that the client has not yet shared — then rewriting when the backend and brand arrive. Contract-first stubs (or OpenAPI when the client has one) and a flexible design system beat pixel-perfect comps that arrive late.
- **Budget honesty:** a full multi-surface platform at a low quarterly rate only works with a **scoped first milestone** (e.g. design system + home + one browse template + auth forms shell) and a written backlog for later cycles. Quoting the whole platform for one small quarter without that cut is a delivery failure waiting to happen.

## Questions to ask before quoting

1. Which surfaces are in the **first** milestone versus later cycles (home only, browse templates, profiles, auth)? Each surface multiplies design-system and test work.
2. Will brand, copy and Figma (or equivalent) arrive before coding, or must the first delivery use a provisional design system? Provisional design systems cost less to change but need written acceptance of "structure first, skin later."
3. Who owns the backend and what API contract exists today (OpenAPI, sample JSON, nothing)? Inventing endpoints changes price when the real contract lands — see [`api-design.md`](../../../07-judgment/api-design.md).
4. Locales and direction: Arabic only, English only, or bilingual with RTL? RTL and mixed Arabic–Latin layout are separate effort ([`languages/arabic/`](../../../languages/arabic/README.md)).
5. Auth model (email/password, social, OTP) and whether the first milestone includes real auth or UI-only shells.
6. For recurring contracts: what is **in** each cycle (hours, surfaces, change budget) and what rolls to the next cycle if unused?

## Estimate and plan

First estimate — engineering judgment for one experienced frontend developer with AI assistance, **first milestone only** (design system + App Router shell + home + one browse pattern + auth/form shells, API-ready stubs, basic SEO metadata). Calibrate after each delivery.

| Step | Delivers | Effort |
|------|----------|--------|
| 0. Contract and stubs | Written milestone list; API shape agreement or typed stub modules; acceptance checklist for this cycle | 0.5–1 day |
| 1. App shell | Next.js App Router layout, routing, design tokens, base components, RTL/locale switch if in scope | 1–2 days |
| 2. Public pages | Home + one browse/list template with loading/empty states; metadata and honest SEO basics | 1–2 days |
| 3. Profiles and forms | Profile view template; registration/login/input forms with client validation and API-ready submit hooks | 1–2 days |
| 4. Performance and polish | Image/font strategy, core Web Vitals pass on the agreed routes, responsive QA on phone and desktop | 1 day |
| 5. Handoff | README, env example without secrets, Git history clean, demo script for the client | 0.5 day |

A first milestone of this shape takes about **5–8 working days**. A whole multi-surface platform with real auth, many entity types and polished brand is often **3–6+ weeks** and belongs across recurring cycles or a higher fixed budget — do not compress it into one low quarterly fee without cutting scope in writing.

## Ready building blocks

- **Next.js App Router** with server components for public pages and client components only where interactivity requires them ([`technologies/nextjs/`](../../../technologies/nextjs/README.md)).
- **Design tokens + primitive components** (button, input, form field, card-as-interaction-only when needed) shared across routes — avoid one-off page CSS.
- **Typed API client stubs** (fetch wrappers + TypeScript types matching the agreed contract) so UI can ship before the backend is live ([`api-design.md`](../../../07-judgment/api-design.md), [`cross-surface-compatibility.md`](../../../07-judgment/cross-surface-compatibility.md)).
- **Locale and `dir` plumbing** when Arabic or bilingual is in scope ([`languages/arabic/`](../../../languages/arabic/README.md), [`seo-geo.md`](../../../07-judgment/seo-geo.md) for public metadata).
- **Form pattern** with accessible labels, error summary, and pending states — one pattern reused by registration and profile edit.

## Best practices

1. **Design system before brand lock** — when identity arrives late, ship structure and tokens first; remapping colours and type is cheap; remapping layout is not.
2. **Public pages on the server** — home and browse benefit from server rendering for first paint and SEO; keep heavy client JS off the critical path ([`technologies/nextjs/`](../../../technologies/nextjs/README.md), [`seo-geo.md`](../../../07-judgment/seo-geo.md)).
3. **Contract-first API seams** — agree shapes or ship typed stubs; never hard-code field names from a guess.
4. **Milestone acceptance in writing** — especially on recurring contracts; each cycle ends with a checklist the client can click through.
5. **Live proof in the portfolio** — this kind of client filters on live Next.js/React links; keep portfolio entries current on the platform (no external URLs in the proposal where the platform forbids them).

## Common mistakes

- **Coding the whole product in week one** — brand and API will change → milestone the first cycle.
- **Inventing the backend contract** — rewrite when the real API lands → stubs and written assumptions.
- **Screenshot-only portfolio** — listing asks for live links → use the platform portfolio with working demos.
- **Ignoring RTL until the end** — layout bugs cost days → set `dir` and logical CSS from the shell.
- **Pricing the quarter as if it were a full platform** — under-delivery or unpaid overtime → scope the cycle and backlog the rest.
- **External links or off-platform contact in the proposal** — platform suspension risk → portfolio and on-platform messages only ([`../../platforms/mostaql/`](../../platforms/mostaql/README.md)).

## Acceptance checklist

- [ ] Agreed first-milestone routes render on phone and desktop without horizontal scroll or broken tap targets.
- [ ] Public pages expose correct title/description metadata; no fabricated SEO claims.
- [ ] Forms show validation errors accessibly; submit path calls the stub or real API without leaking secrets.
- [ ] Loading, empty and error states exist for browse and profile templates.
- [ ] Lighthouse (or agreed equivalent) on home and one browse URL meets the performance bar written in the milestone (document the numbers).
- [ ] Repository history is usable; README explains run, env vars (no secrets), and how to point at the backend.
- [ ] Client can click through the written acceptance list without the developer present.

## Proposal angle

- **Opening:** the client needs a platform UI that stays expandable when brand and API arrive later — the risk is painting pixels that must be thrown away, not "knowing React."
- **Free deliverable:** a one-page milestone plan (surfaces in cycle 1 vs later) plus, when capacity allows, a small live shell (home layout + tokens) after hire — never off-platform contact to show it.
- **Proof that matters:** live Next.js/React links in the platform portfolio; Git discipline; a clear phase plan matching a recurring or fixed budget.
- **Price:** from the net after platform commission; for recurring work, state what one cycle includes and what waits for the next payment.

## Kit homes

- [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) — listing → bid → delivery → harvest.
- [`freelance/platforms/mostaql/`](../../platforms/mostaql/README.md) — when the listing is on Mostaql.
- [`technologies/nextjs/`](../../../technologies/nextjs/README.md) — App Router, performance and quality bar.
- [`07-judgment/api-design.md`](../../../07-judgment/api-design.md) and [`cross-surface-compatibility.md`](../../../07-judgment/cross-surface-compatibility.md) — API-ready UI without inventing contracts.
- [`07-judgment/seo-geo.md`](../../../07-judgment/seo-geo.md) — public metadata and honest SEO.
- [`07-judgment/code-quality.md`](../../../07-judgment/code-quality.md) and [`verification-engineering.md`](../../../07-judgment/verification-engineering.md) — delivery bar.
- [`languages/arabic/`](../../../languages/arabic/README.md) — when RTL or bilingual Arabic is in scope.
- [`03-PROTOTYPE.md`](../../../03-PROTOTYPE.md) — production-quality UI craft when the product method applies to a client prototype.

## Sources

| Source | Checked |
|--------|---------|
| Anonymised intake from one Mostaql programming-category listing (recurring frontend Next.js/React platform UI; public proposal patterns). Listing URL and client identity withheld (SF-40) | 2026-12-05 |
| Next.js documentation (official) — App Router and rendering model; confirm current major line before build | 2026-12-05 |
| [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) — harvest and anonymity rules | 2026-12-05 |
