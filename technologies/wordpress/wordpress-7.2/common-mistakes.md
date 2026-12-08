# WordPress 7.2 — common mistakes

Sources: [official-refs.md](../official-refs.md) (checked 2026-12-08).

| Mistake | Cost | Prevention | Source |
|---------|------|------------|--------|
| A privileged handler without a capability check | Any visitor can run it — the handbook's example lets anyone trash posts | `current_user_can()` first, in every handler | User roles and capabilities |
| Trusting `is_admin()` as a permission check | Code meant for privileged users runs for anyone who reaches an admin request | A capability check as well, as the page requires | Plugin best practices |
| Quoting a placeholder in `prepare()` (`'%s'`) | Breaks the documented rule that placeholders stay unquoted; `prepare()` does the quoting | Leave placeholders unquoted | `wpdb::prepare()` |
| Mixing individual and array arguments in `prepare()` | Not supported | One form per call | `wpdb::prepare()` |
| Escaping a URL with `esc_attr()` or `esc_html()` instead of `esc_url()` | XSS through context confusion | One function per context | Escaping |
| A child theme whose `Template:` does not match the parent folder exactly | The child theme does not load | Copy the folder name exactly | Child themes |
| A block that assumes the editor runs in the main document | Breaks in the iframed post editor WordPress uses | Use the element's `ownerDocument` / `defaultView` instead of the global `document` / `window`, test in the iframe, then set `apiVersion: 3` | Block migration for iframe editor compatibility |
| Theme code that adds plugin features | The client loses them on a theme change; directory review rejects the theme | Move them to a plugin | Theme review § 6 |
| Tracking or calls to outside servers without opt-in consent | Directory rejection; a privacy breach for the client | Off by default, opt-in only | Plugin guidelines § 7; Theme review § 2 |
| Upselling notices that cannot be dismissed | Directory rejection; an angry client | Dismissible `admin_notices` only | Plugin guidelines § 11; Theme review §§ 12–13 |
| Bundling a font, image or script without its licence | A GPL or copyright problem for the client | Record each resource's licence and source | Theme review § 1 |
