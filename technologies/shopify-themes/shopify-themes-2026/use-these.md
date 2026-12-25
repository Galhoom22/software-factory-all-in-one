# Shopify themes 2026 — use these

Sources: [official-refs.md](../official-refs.md) (checked 2026-12-08).

| Use | Why | Source |
|-----|-----|--------|
| Skeleton theme **v1.0.0** via `shopify theme init --latest` (never its `main` branch, which leaves out sections and JSON templates) | Shopify's starting codebase, and the only approved existing codebase for Theme Store submissions; the other route is fully original code | Create a theme; Theme Store requirements |
| `shopify theme dev --store <store>` | Local preview that hot-reloads CSS and sections | Create a theme |
| `shopify theme push --unpublished`, review that unpublished theme on the store, then `shopify theme publish` the theme you reviewed | Nothing goes live before it was looked at on the real store | Create a theme |
| When the release replaces the theme the merchant edits live: agree an editing freeze until publication; pull the live theme into a **separate** folder (`shopify theme pull --live --path <folder>`), compare it with the working copy and carry over every merchant change made since (settings, templates, section groups); **merge `settings_data.json` by hand** — start from the live file so the merchant's saved values survive, then add the working copy's new setting keys and **app embeds**, resolving conflicts by hand; reconcile **app blocks** in the template JSON and section-group files where they are stored (`@app` blocks are not supported in statically rendered sections); push the result to the unpublished theme, review that theme, then publish it | Merchant values survive the release while new settings, blocks and app embeds from the working copy ship too; nothing is overwritten by a pull | `settings_data.json`; Theme app extension configuration; App blocks; `theme pull` |
| JSON templates of sections and blocks; section groups for header and footer | Merchants edit pages in the theme editor | Theme architecture |
| `{% render %}` with explicit parameters | Faster and easier to read than `include` | `render`; `include` |
| `visible_if` on settings | Shows a setting only when it applies | Settings |
| One `*.default.json` and one `*.default.schema.json` file, plus two files per extra language: `<lang>.json` (storefront) and `<lang>.schema.json` (theme editor), for example `fr.json` and `fr.schema.json` | Storefront and editor strings translatable | Locales |
| Theme Check in the admin code editor and CI | Lints Liquid and JSON, including deprecated tags | Theme Check |
| Checkout UI extensions or Shopify's checkout settings for checkout changes, after checking the store's plan | `checkout.liquid` is unsupported, and extensions on the information, shipping and payment steps are Shopify Plus only | `checkout.liquid`; Checkout UI extensions |
