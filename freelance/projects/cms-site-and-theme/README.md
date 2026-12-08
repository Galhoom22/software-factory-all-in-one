# Build or customise a site on a hosted site platform (WordPress, Shopify)

| | |
|--|--|
| **Kind of project** | A website or online store on a ready platform: a new theme from a design or a bought HTML template, changes to a bought theme, a store or site set-up, or fixes to an existing site |
| **Typical stack asked for** | WordPress (block or classic theme, child theme, plugin, block); Shopify (Liquid theme, sections and blocks); HTML, CSS and JavaScript |
| **Last checked** | 2026-12-08 — verify every external fact on the official source before quoting or building |

Open only after [`07-judgment/freelance.md`](../../../07-judgment/freelance.md) classifies a listing as this kind. The stack craft lives in [`technologies/wordpress/`](../../../technologies/wordpress/README.md) and [`technologies/shopify-themes/`](../../../technologies/shopify-themes/README.md); this pack holds only what is specific to client work of this kind.

## What clients ask for

- "Build a WordPress site", "convert this template / design to WordPress", "customise my theme", "a Shopify store like this example", "fix my site", "make my site faster", "make it Arabic and English".
- The listing often names a bought theme or page builder and a list of pages, rarely the content, the languages, the hosting or who maintains the site afterwards.

## Listings seen

| Month | Platform | Type | Budget band | Duration band | Stack | Outcome |
|-------|----------|------|-------------|---------------|-------|---------|
| — | — | — | — | — | — | No listing recorded yet; add the first coarse, non-identifying row at the next intake ([`freelance.md`](../../../07-judgment/freelance.md) § 1) |

## What the client actually needs

- A site **they can run themselves**: content and pages they edit without a developer — in WordPress through the block editor and Site Editor for a block theme, or the Customizer, widgets and menus for a classic theme, which does not work with the Site Editor ([Block themes](https://wordpress.org/documentation/article/block-themes/)); in Shopify through JSON templates of sections in the theme editor ([WordPress theme types](https://developer.wordpress.org/themes/getting-started/what-is-a-theme/); [Shopify theme architecture](https://shopify.dev/docs/storefronts/themes/architecture)).
- Changes that **survive updates**: a bought or parent theme is never edited in place; WordPress changes go into a child theme (or a fork when they are extensive) and behaviour that must outlive the theme goes into a plugin ([Child themes](https://developer.wordpress.org/themes/advanced-topics/child-themes/); [Theme review § 6](https://make.wordpress.org/themes/handbook/review/required/)).
- **The one risk that decides success:** unclear content and scope. The pages, languages, integrations and who supplies text and images decide the price as much as the design does.

## Questions to ask before quoting

1. **Which platform, plan and host, and who holds the admin and hosting access?** Decides the set-up work, and whether the agreed versions can run (WordPress recommends PHP 8.3+ — the hosting handbook 8.4+ — on a branch that still gets security fixes, and MySQL 8.4+ or MariaDB 10.11+; [requirements](https://wordpress.org/about/requirements/)).
2. **New theme, changes to a bought theme, or a page builder already in use?** Each is a different plan below.
3. **Which pages and templates, and who supplies the final text and images by when?** Content that arrives late holds up every step after it.
4. **Which languages, and is one right-to-left?** Every string must be translatable ([WordPress theme internationalization](https://developer.wordpress.org/themes/functionality/internationalization/); [Shopify locales](https://shopify.dev/docs/storefronts/themes/architecture/locales)), and a right-to-left language needs its own layout check.
5. **Which integrations:** payments, shipping, forms, email, analytics, booking? Each is scoped separately; on Shopify, checkout changes are not theme work ([`checkout.liquid`](https://shopify.dev/docs/storefronts/themes/architecture/layouts/checkout-liquid)).
6. **Is there an existing site to migrate** (content, URLs, SEO, store data)?
7. **Who maintains it after delivery** — updates, backups, security — and is a maintenance agreement wanted?
8. **Which bought themes, plugins, fonts and images will be used, and does the client hold their licences?** Their licences limit what can be bundled and redistributed ([WordPress licence](https://wordpress.org/about/license/)).

## Estimate and plan

The kit's first estimate — engineering judgment, not measured on a delivered project — for a typical brochure site or small store; replace it from the Listings seen rows as they arrive:

| Step | Delivers | Effort |
|------|----------|--------|
| 1. Discovery and content list | Page and template list, languages, integrations, access, licence list | 0.5–1 day |
| 2. Environment | Staging site or unpublished theme, version control, linting (WPCS or Theme Check) in CI | 0.5 day |
| 3. Theme foundation | WordPress: block theme or child theme with `theme.json` styles; Shopify: theme from the Skeleton theme with settings | 1–3 days |
| 4. Templates and sections | Each agreed template, editable by the client | 0.5 day per template, more for complex ones |
| 5. Content and languages | Client content placed; every string translatable; right-to-left checked when in scope | 1–2 days |
| 6. Integrations | Each agreed integration, tested end to end with test data | Per integration |
| 7. Quality pass | Performance, accessibility, security and the acceptance checklist below | 1 day |
| 8. Handover | Admin guide, access handover, backup and update plan | 0.5 day |

Turning a bought HTML template into a theme is steps 3–4 with the template as the design: split it into templates, parts and patterns (WordPress) or sections and snippets (Shopify), and move its colours and fonts into `theme.json` or theme settings.

## Ready building blocks

- **WordPress block-theme skeleton:** `style.css`, `templates/index.html`, `theme.json` (`"version": 3`, `$schema`), `parts/header.html`, `parts/footer.html`, `patterns/` ([Theme structure](https://developer.wordpress.org/themes/core-concepts/theme-structure/); [theme.json living reference](https://developer.wordpress.org/block-editor/reference-guides/theme-json-reference/theme-json-living/)).
- **WordPress child theme:** `style.css` with `Template:` set to the parent folder, `functions.php` with hooks only ([Child themes](https://developer.wordpress.org/themes/advanced-topics/child-themes/)).
- **Site plugin** for the client's custom post types, forms and integrations, prefixed and with the `ABSPATH` guard ([Plugin best practices](https://developer.wordpress.org/plugins/plugin-basics/best-practices/)).
- **Shopify theme** from `shopify theme init`, developed with `shopify theme dev`, pushed unpublished for review ([Create a theme](https://shopify.dev/docs/storefronts/themes/getting-started/create)).
- **CI lint step:** `vendor/bin/phpcs` with a project `phpcs.xml.dist` on the `WordPress-Extra` ruleset (text domain set; `vendor/*` and `node_modules/*` excluded — [WPCS ruleset sample](https://github.com/WordPress/WordPress-Coding-Standards/blob/develop/phpcs.xml.dist.sample)) ([WPCS](https://github.com/WordPress/WordPress-Coding-Standards)) or `shopify theme check` ([Theme Check](https://shopify.dev/docs/storefronts/themes/tools/theme-check)).
- **Test content only:** fictional pages, products and customers on staging; the client's real data appears only on their own site.

## Best practices

1. **Editable by the client, measured by numbers.** Agree the editing surface (Site Editor, or the Customizer for a classic theme; Shopify's theme editor) and use Shopify's Theme Store bars — Lighthouse performance ≥ 60 and accessibility ≥ 90 on the key pages — as the acceptance numbers for any theme ([Theme Store requirements](https://shopify.dev/docs/storefronts/themes/store/requirements)).
2. **Never edit a bought or parent theme in place.** WordPress: child theme, fork or a site plugin ([Child themes](https://developer.wordpress.org/themes/advanced-topics/child-themes/)). Shopify: keep theme-editor changes where possible (they carry over to an update); for code edits, save a copy of the customised code before every update, copy any edits the update could not include into the updated copy, review it as a draft and publish only then. A theme bought outside the Theme Store gets no update through Shopify: install the vendor's new version as a new theme, move the settings, content and customisations over by hand, review it, then publish ([Updating themes](https://help.shopify.com/en/manual/online-store/themes/managing-themes/updating-themes)).
3. **Security on every custom handler:** validate and sanitize input, escape at output, `$wpdb->prepare()` for queries; privileged actions also need `current_user_can()`, plus a nonce on form and admin handlers (REST routes use `permission_callback` and leave the cookie nonce to core, so Application Passwords keep working), and public forms must not rely on the core guest nonce, which every guest shares — bind it to a guest session when the action changes state ([WordPress security](https://developer.wordpress.org/apis/security/)).
4. **Translatable from the first line**, with a literal text domain or locale keys — adding languages later then needs no code change.
5. **Version control and a staging copy** from day one; publish only after the client accepts the staging version ([Shopify version control](https://shopify.dev/docs/storefronts/themes/best-practices/version-control)).

## Common mistakes

- **Quoting from the page list alone** — the content, languages and integrations decide the work → ask § Questions 3–5 before a price.
- **Editing the bought theme's files** — the next update erases the work → child theme, fork or plugin.
- **Putting features in the theme** — they vanish on a theme change → a plugin for behaviour ([Theme review § 6](https://make.wordpress.org/themes/handbook/review/required/)).
- **Promising checkout redesign on Shopify through the theme** — unsupported → scope checkout UI extensions or Shopify's checkout settings separately, after checking the store's plan (information, shipping and payment step extensions are Shopify Plus only).
- **Bundling assets without licences** — a copyright problem handed to the client → a licence list in the handover.
- **Handing over without access, backups or an update plan** — the client is locked out or exposed → § Acceptance checklist handover items.

## Acceptance checklist

- [ ] Every agreed page and template exists and the client can edit its content without code.
- [ ] No bought or parent theme was edited in place: WordPress changes live in a child theme, fork or plugin; Shopify code edits were made on a draft copy, with the customised code saved before any update.
- [ ] Linting passes: WPCS (`WordPress-Extra`) or Theme Check, with no errors; no PHP warnings or notices with debugging on.
- [ ] Lighthouse performance ≥ 60 and accessibility ≥ 90 on home and the main content or product pages, desktop and mobile.
- [ ] Keyboard access, visible focus, 4.5:1 body-text contrast and descriptive alt text on informative images (empty `alt=""` on decorative ones).
- [ ] Every agreed language works, every string is translatable, and right-to-left layout is checked when in scope.
- [ ] Every agreed integration works end to end with test data.
- [ ] The client holds admin and hosting access, a backup exists, and the update plan and licence list are handed over.

## Proposal angle

- Open with the client's goal and the real risk: "a site you can edit yourself, delivered on time once the content is agreed".
- Offer, before any commitment, the page and template list with the open questions — it shows the scope was read and fixes the price basis.
- Proof: delivered sites or themes the earlier clients agreed may be shown, with the measured performance and accessibility scores.

## Kit homes

- WordPress craft: [`technologies/wordpress/`](../../../technologies/wordpress/README.md); Shopify theme craft: [`technologies/shopify-themes/`](../../../technologies/shopify-themes/README.md); PHP, HTML, CSS, JavaScript packs under [`technologies/`](../../../technologies/README.md).
- Locales and right-to-left: [`07-judgment/languages.md`](../../../07-judgment/languages.md) and the matching [`languages/`](../../../languages/README.md) packs.
- Search readiness for public pages: [`07-judgment/seo-geo.md`](../../../07-judgment/seo-geo.md).
- Payments and integrations: [`07-judgment/payments.md`](../../../07-judgment/payments.md), [`07-judgment/integration-engineering.md`](../../../07-judgment/integration-engineering.md).
- Personal data in forms and stores: [`07-judgment/data-protection.md`](../../../07-judgment/data-protection.md).

## Sources

| Source | Checked |
|--------|---------|
| WordPress releases, requirements and licence (official), `wordpress.org/download/releases`, `wordpress.org/about/requirements`, `wordpress.org/about/license` | 2026-12-08 |
| WordPress theme handbook (official): theme types, theme structure, theme.json, child themes, internationalization | 2026-12-08 |
| WordPress security APIs and `wpdb::prepare()` (official), `developer.wordpress.org/apis/security`, `developer.wordpress.org/reference/classes/wpdb/prepare` | 2026-12-08 |
| WordPress plugin best practices and theme review requirements (official) | 2026-12-08 |
| WordPress Coding Standards for PHP_CodeSniffer (official repository) | 2026-12-08 |
| Shopify theme architecture, sections, create a theme, Theme Check, settings, input settings, locales, Theme Store requirements, `checkout.liquid`, version control (official), `shopify.dev/docs/storefronts/themes` | 2026-12-08 |
| Shopify checkout UI extensions (official), `shopify.dev/docs/api/checkout-ui-extensions` | 2026-12-08 |
| Shopify Help Center: updating themes (official), `help.shopify.com/en/manual/online-store/themes/managing-themes/updating-themes` | 2026-12-08 |
| WordPress block themes, theme.json living reference and hosting handbook (official) | 2026-12-08 |
