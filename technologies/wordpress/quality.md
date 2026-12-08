# WordPress — quality bar (Clean Code, architecture, patterns)

The stack-neutral bar is [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md); this file says how it looks in WordPress. Sources: [official-refs.md](official-refs.md).

## Clean Code here

- **Hooks are the seams.** Register each callback with a named function or method, never a long anonymous closure, so a reader and a test can find it by name.
- **One responsibility per file and class.** A plugin's main file only defines constants, loads the code and registers hooks; logic lives in `includes/` classes ([Plugin best practices](https://developer.wordpress.org/plugins/plugin-basics/best-practices/)).
- **Names carry the prefix.** The unique prefix or namespace is part of every global name, so a reader can tell what the code owns (Plugin best practices).
- **Escape where you print.** Output code reads as `echo esc_html( $title );`, so a reviewer sees each output is safe on the same line ([Escaping](https://developer.wordpress.org/apis/security/escaping/)).

## Architecture

- **Theme = presentation, plugin = behaviour.** Content types, forms, integrations and settings that must outlive a theme belong in a plugin ([Theme review § 6](https://make.wordpress.org/themes/handbook/review/required/)).
- **Settings in `theme.json`, not in CSS overrides.** Colours, typography, spacing and layout widths are `theme.json` settings and styles that the Site Editor and blocks read ([Global settings and styles](https://developer.wordpress.org/themes/global-settings-and-styles/)).
- **Store a theme's own settings in a single option prefixed with its slug** ([Theme review § 12](https://make.wordpress.org/themes/handbook/review/required/)).
- **Blocks are defined once in `block.json`** and registered from it on the server and the client ([block.json](https://developer.wordpress.org/block-editor/getting-started/fundamentals/block-json/)).
- **Integrations are adapters.** A call to an outside service sits behind one class with a timeout and error handling, and is opened by [`07-judgment/integration-engineering.md`](../../07-judgment/integration-engineering.md).

## Patterns — only when earned

- A small plugin is a main file plus a few classes; a service container or a framework inside WordPress is earned only by many services with shared dependencies ([`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md)).
- The hook system already is an observer: do not build a second event bus on top of it.

## Review checklist

- [ ] Every input validated or sanitized, every output escaped for its context, every privileged action behind `current_user_can()`; form, `admin-post` and `admin-ajax` handlers also verify a nonce, REST routes rely on `permission_callback` plus core's cookie-nonce check with no handler-level nonce (so Application Passwords keep working); public handlers validate strictly, and a state-changing guest action uses a nonce bound to a guest session (`nonce_user_logged_out`) or the plugin API's own documented protection (such as a cart token), never the core guest nonce alone.
- [ ] Guest carts and guest forms use the established API of the plugin in use or, when none fits, a hand-built endpoint with its own threat model and security review.
- [ ] Every SQL query with a value goes through `$wpdb->prepare()`.
- [ ] Every global name prefixed; no `wp_` prefix.
- [ ] Every user-facing string translatable with the literal text domain.
- [ ] `vendor/bin/phpcs` passes against the project's `phpcs.xml.dist` (`WordPress-Extra`, text domain set, `vendor/*` and `node_modules/*` excluded — [WPCS ruleset sample](https://github.com/WordPress/WordPress-Coding-Standards/blob/develop/phpcs.xml.dist.sample)); no PHP warnings or notices with `WP_DEBUG` on.
- [ ] Every bundled resource has a recorded GPL-compatible licence.
