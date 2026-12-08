# Shopify themes — quality bar (Clean Code, architecture, patterns)

The stack-neutral bar is [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md); this file says how it looks in a Liquid theme. Sources: [official-refs.md](official-refs.md).

## Clean Code here

- **A section does one job** (a hero, a product grid, a testimonial row) and exposes settings for what a merchant changes; anything shared by several sections becomes a snippet ([Theme architecture](https://shopify.dev/docs/storefronts/themes/architecture)).
- **Snippets take explicit parameters.** `{% render 'price', product: product %}` shows at the call site every variable the snippet needs from its caller; `render` gives it no access to variables created outside it ([`render`](https://shopify.dev/docs/api/liquid/tags/render)).
- **No hard-coded copy.** Every string the theme itself writes (labels, buttons, messages) comes from a locale key, so translation and wording changes touch no Liquid; text the merchant enters stays a text-bearing setting (`text`, `textarea`, `richtext`, `inline_richtext`, `html`) or store data, which merchants translate with Translate & Adapt — a `liquid` setting's value is not available there ([Input settings](https://shopify.dev/docs/storefronts/themes/architecture/settings/input-settings); [Locales](https://shopify.dev/docs/storefronts/themes/architecture/locales)).
- **Settings are named for the merchant.** Labels and `info` text come from `*.schema.json` locale files ([Settings](https://shopify.dev/docs/storefronts/themes/architecture/settings)).

## Architecture

- **Merchant-editable by default:** pages are JSON templates of sections, so a merchant changes the page in the editor instead of asking for code ([Theme architecture](https://shopify.dev/docs/storefronts/themes/architecture)).
- **Theme = storefront presentation.** Checkout changes, back-office logic and integrations are apps or checkout extensions, not theme code ([`checkout.liquid`](https://shopify.dev/docs/storefronts/themes/architecture/layouts/checkout-liquid)).
- **Readable assets:** keep CSS and JavaScript unminified in the theme, as the Theme Store requires; only ES6 JavaScript and third-party libraries may ship minified ([Theme Store requirements](https://shopify.dev/docs/storefronts/themes/store/requirements)).

## Patterns — only when earned

- A snippet is the reuse unit; a JavaScript framework is earned only by interaction the platform's HTML, CSS and small scripts cannot give ([`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md)).

## Review checklist

- [ ] `shopify theme check` passes with no errors.
- [ ] No `{% include %}`; every snippet call is `{% render %}` with explicit parameters.
- [ ] Every string the theme itself writes is a locale key, while merchant content stays in settings and store data; one `*.default.json` and one `*.default.schema.json` file exist.
- [ ] Lighthouse performance ≥ 60 and accessibility ≥ 90 on home, product and collection pages, desktop and mobile.
- [ ] Keyboard access, visible focus, 4.5:1 body-text contrast and descriptive alt text on informative images (empty `alt=""` on decorative ones).
