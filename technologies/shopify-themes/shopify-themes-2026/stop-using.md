# Shopify themes 2026 — stop using these

Sources: [official-refs.md](../official-refs.md) (checked 2026-12-08).

**Rule for agents:** do not introduce the left column in new theme code.

| Stop using | Use instead | Source |
|------------|-------------|--------|
| `{% include %}` | `{% render %}` with parameters | `include` |
| `checkout.liquid` for any checkout step or the thank-you and order-status pages | Checkout extensions | `checkout.liquid` |
| Building a Theme Store submission on Dawn or Horizon | The Skeleton theme, or fully original code | Theme Store requirements |
| Subfolders outside the supported theme folders | The supported folders only | Theme architecture |
| Comments in `templates/*.json`, section-group JSON, `settings_data.json` or locale files | Comments only in `settings_schema.json` and schema tags | Theme architecture |
| Hard-coded theme text in Liquid | Locale keys for the theme's own strings; settings for merchant content | Locales; Input settings |
| Sass, or minified CSS and JavaScript, in a Theme Store theme (ES6 JavaScript and third-party libraries excepted) | Plain CSS and readable JavaScript | Theme Store requirements |
