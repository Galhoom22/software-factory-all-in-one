# Frontend SEO + GEO — {{PRODUCT}}

| Field | Value |
|-------|-------|
| Owner | Frontend |
| Related | `docs/SEO.md`, factory `07-judgment/seo-geo.md` |

## Defaults

- Root layout: `robots: { index: false, follow: false }`
- Public marketing/legal: override to indexable with localized metadata
- `metadataBase` / site origin = production HTTPS URL

## Ship — technical

- [ ] `generateMetadata` (or stack equivalent) on each public page (title, description, canonical, languages, Open Graph)
- [ ] `app/robots.ts` (or equivalent) names the sitemap and does not disallow a page that says `noindex`: a crawler that may not open the page never reads the rule, and the address can still appear in results
- [ ] `app/sitemap.ts` for public URLs only
- [ ] Landing JSON-LD from the same copy users see (Organization / SoftwareApplication as applicable; `FAQPage` markup is optional: Google has shown no FAQ results since 7 May 2026, checked 2026-12-24)
- [ ] No `dangerouslySetInnerHTML` for user/API HTML; product-owned JSON-LD may be the text child of `<script type="application/ld+json">` from React 19 on. React 18 turns its quotes into `&quot;` and the JSON breaks (both rendered 2026-12-24), so there use `dangerouslySetInnerHTML` (the one exception to `SR-05`) with `JSON.stringify(data).replace(/</g, "\\u003c")`. Either way, a test reads the block from the served HTML and runs `JSON.parse` on it

## Ship — on-page + GEO craft

- [ ] One H1; descriptive H2/H3 that match user questions and section intent
- [ ] FAQ / support blocks: question phrasing users actually use; complete answers; schema mirrors visible text
- [ ] Lead sections with a concise direct answer before deep detail
- [ ] Prefer static or server-rendered HTML for public pages (avoid client-only shells for indexable content)
- [ ] Meaningful image `alt`; no decorative spam for “SEO keywords”
- [ ] Compliance-safe titles and descriptions (no fabricated authority)

## Definition of Done (public-page slice)

- [ ] Shared checklist in `docs/SEO.md` is green for the change
- [ ] The sitemap holds exactly the indexable URLs, and one signed-out request to a private route on the target environment shows its `noindex` (or a redirect to sign-in), not a robots block
- [ ] Lighthouse SEO (or equivalent) clean on changed public routes
- [ ] Locale alternates do not point at `noindex` URLs
- [ ] Rich Results / schema validation passes without implying false claims
- [ ] GEO craft items above checked for every new or rewritten public page
