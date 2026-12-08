# Shopify themes — best practices

Sources: [official-refs.md](official-refs.md) (checked 2026-12-08). Each rule names its page.

## Structure

- A theme uses only the supported folders: `assets`, `blocks`, `config`, `layout`, `locales`, `sections`, `snippets`, `templates` (with `templates/customers` and `templates/metaobject`); other subfolders are not supported. Only `layout/theme.liquid` is required to upload a theme (Theme architecture).
- **JSON templates wrap sections; Liquid holds the code.** Build pages from sections and blocks that merchants add, remove and reorder in the theme editor; put header and footer sections in section groups so merchants can reorder them (Theme architecture).
- **Snippets** are reusable Liquid that merchants do not see; render them with `{% render %}` and pass every variable they need as a parameter (Theme architecture; `render`).

## Settings and translations

- Global settings live in `config/settings_schema.json` and are read through `settings`; section and block settings live in each `{% schema %}` and are read through `section.settings` and `block.settings`; use `visible_if` to show a setting only when it applies (Settings).
- Every storefront string comes from a locale file; designate exactly one default file of each type — `*.default.json` for storefront strings and `*.default.schema.json` for editor labels — and stay under 3,400 translations per file and 1,000 characters per value (Locales).
- Comments and trailing commas survive only in `config/settings_schema.json` and schema tags; other JSON files lose them when Shopify rewrites them (Theme architecture).

## Workflow

- Start a new theme from Shopify's **Skeleton theme** with `shopify theme init`; develop with `shopify theme dev --store <store>` (local preview at `http://127.0.0.1:9292`, Chrome only); ship with `shopify theme push --unpublished`, then `shopify theme publish` after review (Create a theme). When the release replaces the theme the merchant edits live, freeze editing, compare the live theme pulled into a separate folder, carry the merchant's changes over and push them before the review (version slice, use-these).
- Keep the theme in version control (Version control for themes).
- Run **Theme Check** — the linter for Liquid and JSON — in the admin code editor and in CI; it catches syntax errors, missing templates, unused variables and snippets, deprecated tags and performance issues (Theme Check).

## Quality bars worth meeting even outside the Theme Store

The Theme Store requires, across the home, product and collection pages on desktop and mobile (Theme Store requirements):

- an average Lighthouse **performance** score of at least **60** and **accessibility** score of at least **90**;
- body-text contrast of 4.5:1, alt text on images, visible focus states and full keyboard access;
- sections on every page except customer account, gift card and checkout pages, app blocks in the main and featured product sections, and a Custom Liquid section.

Use the requirements above as the acceptance bar for client themes too: they are measurable and the merchant can check them. For client themes, alt text means descriptive text on informative images and an empty `alt=""` on decorative ones (Decorative images — W3C WAI tutorial).

## Checkout

- `checkout.liquid` is unsupported for the information, shipping and payment steps, and stores still using it for the thank-you and order-status pages must upgrade to checkout extensions; the page limits it to Shopify Plus stores (`checkout.liquid`). Never promise a client checkout changes through theme Liquid code; scope them as checkout UI extensions or the checkout settings Shopify offers, and check the plan first: extensions on the information, shipping and payment steps are available only on Shopify Plus (Checkout UI extensions).
