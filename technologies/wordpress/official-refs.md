# WordPress — official references

Re-verify on [developer.wordpress.org](https://developer.wordpress.org/) and [wordpress.org/download/releases](https://wordpress.org/download/releases/) when bumping. Prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Releases (current stable line) | https://wordpress.org/download/releases/ | 2026-12-08 |
| WordPress 7.2 field guide (developer-facing changes and deprecations) | https://make.wordpress.org/core/2026/11/20/wordpress-7-2-field-guide/ | 2026-12-08 |
| Hosting requirements | https://wordpress.org/about/requirements/ | 2026-12-08 |
| License (GPLv2 or later) | https://wordpress.org/about/license/ | 2026-12-08 |
| What is a theme (block vs classic) | https://developer.wordpress.org/themes/getting-started/what-is-a-theme/ | 2026-12-08 |
| Block theme structure | https://developer.wordpress.org/themes/core-concepts/theme-structure/ | 2026-12-08 |
| Global settings and styles | https://developer.wordpress.org/themes/global-settings-and-styles/ | 2026-12-08 |
| Global settings and styles (block editor handbook: versioned `$schema` URLs) | https://developer.wordpress.org/block-editor/how-to-guides/themes/global-settings-and-styles/ | 2026-12-08 |
| Introduction to theme.json (`$schema`, missing `version` read as 1; still says version 2 on the check date) | https://developer.wordpress.org/themes/global-settings-and-styles/introduction-to-theme-json/ | 2026-12-08 |
| theme.json living reference (version 3, WordPress 6.6+) | https://developer.wordpress.org/block-editor/reference-guides/theme-json-reference/theme-json-living/ | 2026-12-08 |
| theme.json migrations (version 2 → 3 defaults) | https://developer.wordpress.org/block-editor/reference-guides/theme-json-reference/theme-json-migrations/ | 2026-12-08 |
| Block migration for iframe editor compatibility | https://developer.wordpress.org/block-editor/reference-guides/block-api/block-api-versions/block-migration-for-iframe-editor-compatibility/ | 2026-12-08 |
| Block themes (Site Editor vs Customizer, widgets and menus) | https://wordpress.org/documentation/article/block-themes/ | 2026-12-08 |
| Hosting handbook: server environment (PHP, database LTS branches) | https://make.wordpress.org/hosting/handbook/server-environment/ | 2026-12-08 |
| PHP supported versions (official) | https://www.php.net/supported-versions.php | 2026-12-08 |
| Child themes | https://developer.wordpress.org/themes/advanced-topics/child-themes/ | 2026-12-08 |
| Theme internationalization | https://developer.wordpress.org/themes/functionality/internationalization/ | 2026-12-08 |
| Internationalization API | https://developer.wordpress.org/apis/internationalization/ | 2026-12-08 |
| Security overview | https://developer.wordpress.org/apis/security/ | 2026-12-08 |
| Data validation | https://developer.wordpress.org/apis/security/data-validation/ | 2026-12-08 |
| Sanitizing | https://developer.wordpress.org/apis/security/sanitizing/ | 2026-12-08 |
| Escaping | https://developer.wordpress.org/apis/security/escaping/ | 2026-12-08 |
| Nonces | https://developer.wordpress.org/apis/security/nonces/ | 2026-12-08 |
| REST API authentication (cookie nonce checked by core; Application Passwords) | https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/ | 2026-12-08 |
| `rest_cookie_check_errors()` (verifies the REST cookie nonce) | https://developer.wordpress.org/reference/functions/rest_cookie_check_errors/ | 2026-12-08 |
| User roles and capabilities | https://developer.wordpress.org/apis/security/user-roles-and-capabilities/ | 2026-12-08 |
| `wpdb::prepare()` | https://developer.wordpress.org/reference/classes/wpdb/prepare/ | 2026-12-08 |
| block.json | https://developer.wordpress.org/block-editor/getting-started/fundamentals/block-json/ | 2026-12-08 |
| Block API versions | https://developer.wordpress.org/block-editor/reference-guides/block-api/block-api-versions/ | 2026-12-08 |
| Interactivity API | https://developer.wordpress.org/block-editor/reference-guides/interactivity-api/ | 2026-12-08 |
| Plugin best practices | https://developer.wordpress.org/plugins/plugin-basics/best-practices/ | 2026-12-08 |
| How your readme.txt works (directory plugins) | https://developer.wordpress.org/plugins/wordpress-org/how-your-readme-txt-works/ | 2026-12-08 |
| Block patterns in themes (PHP files in `/patterns`; `Title` + `Slug` headers required) | https://developer.wordpress.org/themes/patterns/registering-patterns/ | 2026-12-08 |
| Plugin directory guidelines | https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/ | 2026-12-08 |
| Theme review: required | https://make.wordpress.org/themes/handbook/review/required/ | 2026-12-08 |
| Coding standards | https://developer.wordpress.org/coding-standards/ | 2026-12-08 |
| WordPress Coding Standards for PHP_CodeSniffer (official project repository) | https://github.com/WordPress/WordPress-Coding-Standards | 2026-12-08 |

**Not verified on the check date:** right-to-left stylesheet handling for themes (the handbook page tried returned 404). Read the current theme handbook before relying on `rtl.css` or `is_rtl()` behaviour.
