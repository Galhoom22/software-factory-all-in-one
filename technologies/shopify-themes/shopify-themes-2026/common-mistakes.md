# Shopify themes 2026 — common mistakes

Sources: [official-refs.md](../official-refs.md) (checked 2026-12-08).

| Mistake | Cost | Prevention | Source |
|---------|------|------------|--------|
| Expecting a snippet called with `render` to see outer variables | Blank or broken output | Pass each variable as a parameter | `render` |
| Using `include` inside a snippet rendered with `render` | Not allowed | `render` all the way down | `render` |
| Rendering sections statically from a Liquid template instead of a JSON template | The merchant can adjust the section in context but cannot add, remove or reorder sections on that page | JSON templates and section groups; avoid static sections where possible | Sections |
| Promising checkout changes through theme Liquid code | Unsupported; the work cannot ship | Checkout extensions, scoped separately | `checkout.liquid` |
| A locale file over 3,400 translations or a value over 1,000 characters | Over the stated maximum Shopify allows | Remove unused or duplicate keys for the count; shorten values for the length | Locales |
| Comments left in JSON templates | Lost when Shopify rewrites the file | Keep notes in schema or docs | Theme architecture |
| Testing the dev preview in a browser other than Chrome | The preview is available only in Google Chrome | Use Chrome for `theme dev` | Create a theme |
| Accepting a theme without measured performance and accessibility | Slow, inaccessible store; Theme Store rejection | Lighthouse ≥ 60 performance, ≥ 90 accessibility on key pages | Theme Store requirements |
