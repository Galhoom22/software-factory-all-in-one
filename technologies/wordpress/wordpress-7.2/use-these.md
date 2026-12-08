# WordPress 7.2 — use these

Sources: [official-refs.md](../official-refs.md) (checked 2026-12-08).

| Use | Why | Source |
|-----|-----|--------|
| The latest 7.2.x release | Only the most recent release in the series is safe to use | Releases |
| PHP 8.4 or later (8.3 at least; check a newer branch's compatibility with the WordPress release before using it), a supported long-term-support database branch (MySQL 8.4 or 9.7; MariaDB 10.11, 11.4, 11.8 or 12.3), HTTPS | The recommended production host; a branch past its security support is a risk even when it meets the minimum | Requirements; Hosting handbook; PHP supported versions |
| Block theme with `templates/`, `parts/`, `patterns/`, `styles/` | The Site Editor edits it; a PHP file in `patterns/` registers automatically when its header is valid — `Title` and `Slug` (`namespace/pattern-name`) are required, `Categories` recommended (HTML pattern files are not picked up) | Theme structure; Block patterns in themes |
| `theme.json` with `"version": 3` and `"$schema": "https://schemas.wp.org/wp/<version>/theme.json"` for the oldest WordPress version the theme supports, which must be 6.6 or later for version 3 (keep version 2 only for a theme that still supports older releases) | Version 3 is current and works with WordPress 6.6 or later; a versioned schema validates only features that version has, while `trunk` also accepts unreleased Gutenberg features | theme.json living reference; Introduction to theme.json |
| Block `apiVersion: 3` in `block.json`, set after testing the block in the iframe editor | The latest version; the post editor has been iframed since WordPress 7.1. The version alone fixes nothing: code that reaches `document` or `window` must use the element's `ownerDocument` / `defaultView` first | Block API versions; Block migration for iframe editor compatibility |
| Interactivity API: `"interactivity": true` in `supports`, `viewScriptModule`, `data-wp-interactive` | The standard way to add front-end interaction to blocks | Interactivity API |
| `get_theme_file_path()` / `get_theme_file_uri()` | Resolve child-theme overrides correctly | Child themes |
| `$wpdb->prepare()` with `%i` for identifiers | Table and column names are placeholders too | `wpdb::prepare()` |
| `wp-coding-standards/wpcs` `^3.0` through Composer | The only supported installation since WPCS 3.0.0 | WPCS repository |
