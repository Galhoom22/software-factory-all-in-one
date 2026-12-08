# WordPress 7.2 — stop using these

Sources: [official-refs.md](../official-refs.md) (checked 2026-12-08).

**Rule for agents:** do not introduce the left column in new WordPress code.

| Stop using | Use instead | Source |
|------------|-------------|--------|
| Hosting on a PHP or database branch past its security support, even one above the minimum | A supported branch: PHP 8.4 or later (8.3 at least), a long-term-support MySQL or MariaDB branch | Requirements; Hosting handbook; PHP supported versions |
| Any 7.2 release but the latest, or an unsupported older branch | The latest 7.2.x | Releases |
| `wp_start_cross_origin_isolation_output_buffer()` and `wp_add_crossorigin_attributes()` | `wp_send_document_isolation_policy_header()` replaces the former; the latter has no direct replacement | WP 7.2 field guide |
| Block `apiVersion` 1 or 2 in a new block | `apiVersion: 3` | Block API versions |
| `theme.json` without `version` (read as version 1), or version 2 in a new theme | `"version": 3`; when migrating, set `defaultFontSizes` / `defaultSpacingSizes` deliberately | theme.json living reference; theme.json migrations |
| Editing a bought or parent theme's files in place | A child theme, or a fork when changes are extensive | Child themes |
| Copying parent functions into the child's `functions.php` | Hooks and filters; the child file loads first and duplicates are fatal | Child themes |
| A nonce as the only protection on a privileged action | `current_user_can()` always; a nonce on form, `admin-post` and `admin-ajax` handlers; REST routes use `permission_callback` with `current_user_can()` and leave the cookie nonce to core (`X-WP-Nonce` / `_wpnonce`) so Application Passwords keep working; a public handler validates strictly, and a state-changing guest action binds its nonce to a guest session (`nonce_user_logged_out`) instead of the core guest nonce ([best practices](../best-practices.md); REST API Authentication) | Nonces |
| SQL built by string interpolation | `$wpdb->prepare()` | `wpdb::prepare()` |
| Escaping early and storing escaped HTML | Validate and sanitize on input, escape on output | Escaping |
| A text domain passed as a variable | The literal slug string | Theme internationalization |
| Wrapping a whole plugin in `if ( ! function_exists() )` | A unique prefix or namespace | Plugin best practices |
| Plugin JS or CSS loaded from a third-party CDN (directory plugins; fonts excepted) | Local assets | Plugin guidelines § 8 |
| Bundling a library WordPress already ships (for example jQuery) | The core copy as a dependency | Plugin guidelines § 13 |
| Obfuscated or minified-only code in a directory theme or plugin | Plugins: human-readable source, with build tools public. Themes: the original files inside the theme folder next to the minified ones | Plugin guidelines § 4; Theme review |
| Analytics, SEO, contact forms or social buttons inside a theme | A plugin | Theme review § 6 |
