# WordPress — best practices

Sources: [official-refs.md](official-refs.md) (checked 2026-12-08). Each rule names its page.

## Pick the right extension point

| Need | Build | Source |
|------|-------|--------|
| Look and layout of a site, edited in the Site Editor | A **block theme**: HTML block templates, `theme.json` for settings and styles | What is a theme; Theme structure |
| Change an existing theme while it keeps receiving updates | A **child theme**; fork the theme instead when the changes are extensive | Child themes |
| Behaviour that must survive a theme switch (forms, analytics, SEO, custom post types, integrations) | A **plugin** — themes must not take plugin territory | Theme review: required § 6 |
| A reusable piece of content or UI in the editor | A **block** registered from `block.json` | block.json |
| Front-end interaction for blocks | The **Interactivity API** (since 6.5) | Interactivity API |

## Themes

- A block theme needs only `style.css` and `templates/index.html` to be recognised; `theme.json`, `functions.php`, `parts/`, `patterns/` and `styles/` are optional (Theme structure). Block themes submitted to the directory must also include `readme.txt` and `theme.json` (Theme review § 11).
- Set `"version": 3` (current since WordPress 6.6; a theme that still supports older releases keeps version 2) and the `$schema` URL for the oldest WordPress version the theme supports (`https://schemas.wp.org/wp/<version>/theme.json`; `trunk` includes unreleased features) at the top of `theme.json`; without `version`, WordPress reads the file as version 1 (theme.json living reference; Introduction to theme.json). When moving an existing file from version 2, `defaultFontSizes` and `defaultSpacingSizes` become `true` by default: set them to `false` where the theme relied on its own presets only (theme.json migrations).
- A child theme's `style.css` header needs `Template:` set to the parent folder name exactly. The child's `functions.php` loads before the parent's, so never copy parent functions into it. Use `get_theme_file_path()` and `get_theme_file_uri()` for files and assets (Child themes).

## Security — every request, every output

1. **Never trust input; validate first, then sanitize.** Validate as early as possible, against an allowlist with strict comparison; sanitize with the matching function (`sanitize_text_field`, `sanitize_email`, `sanitize_key`, `wp_kses_post`, …) when rejecting is not possible (Data validation; Sanitizing).
2. **Escape late, at output,** with the function for the context: `esc_html()`, `esc_attr()`, `esc_url()`, `esc_js()`, `esc_textarea()`, `wp_kses()` (Escaping).
3. **Check the capability first; add the nonce that matches the entry path.** `current_user_can()` protects every privileged action (User roles and capabilities). On form, `admin-post` and `admin-ajax` handlers, also verify a nonce (`wp_nonce_field`, `check_admin_referer`, `check_ajax_referer`, `wp_verify_nonce`); nonces prevent forged requests but are never authentication or authorization (Nonces). On REST routes, put `current_user_can()` in `permission_callback` and leave the cookie nonce to core (`X-WP-Nonce` / `_wpnonce`, checked by `rest_cookie_check_errors()`) with no handler-level nonce, so Application Passwords keep working (REST API Authentication). A **public** handler (a contact form for visitors) has no capability to check, and a core nonce does not protect it: every logged-out visitor gets the same nonce, so it does not prevent CSRF for guests unless a guest session is added through the `nonce_user_logged_out` filter (Nonces). Validate and sanitize its input strictly and treat every submission as untrusted.
   A state-changing guest action (a guest cart, a form or REST route open to visitors) binds its nonce to a guest session through the `nonce_user_logged_out` filter and verifies it in the handler or `permission_callback`; read-only endpoints that return only public data need no nonce, while a read of guest-session data (a guest cart) is not public — restrict it to its own session and do not let other origins read it (`rest_send_cors_headers()`). Serve that nonce from an uncached, session-specific response, or exclude the form page from the page cache (Nonces; `rest_cookie_check_errors()`).
4. **Prepare every query that takes a value.** `$wpdb->prepare()` with unquoted `%s`, `%d`, `%f` and `%i` placeholders, one argument per placeholder; write a literal `%` as `%%` and pass a `LIKE` pattern whole as an argument (`wpdb::prepare()`).
5. Block direct file access in plugin PHP files: `if ( ! defined( 'ABSPATH' ) ) { exit; }` (Plugin best practices).

## Plugins

- Prefix everything global — functions, classes (unless namespaced), namespaces, globals, options, transients — with a unique prefix of at least four letters (five recommended); never `wp_`, `__`, `_` or `WordPress` (Plugin best practices).
- Keep the plugin root's PHP to the main plugin file and an optional `uninstall.php`; put the rest in folders such as `includes/`, `admin/` and `languages/` (Plugin best practices). A directory plugin also keeps its `readme.txt` at that top level, where WordPress.org reads it (How your readme.txt works).
- `is_admin()` only separates admin code; it is not a permission check (Plugin best practices).

## Internationalization

- Every user-facing string goes through a gettext function with a **literal** text domain that is lowercase, uses dashes, and matches the theme or plugin slug (Theme internationalization).
- JavaScript strings use `wp-i18n` and `wp_set_script_translations()` (Internationalization API).

## Tooling

- Lint PHP with the WordPress Coding Standards for PHP_CodeSniffer, installed per project through Composer (`wp-coding-standards/wpcs`), and run it in CI; the `WordPress-Extra` ruleset adds recommended practices on top of `WordPress-Core` (WPCS repository).
- Treat any PHP error, warning or notice as a defect: directory review rejects themes that produce them (Theme review § 4).

## Licensing

- WordPress is GPLv2 or later, and the project holds that themes and plugins are derivative works that inherit the GPL; the directories require a GPL-compatible licence for the code and every bundled resource (License; Theme review § 1; Plugin guidelines § 1). Record the licence of every bought theme, plugin, font and image before using it in a client's site.
