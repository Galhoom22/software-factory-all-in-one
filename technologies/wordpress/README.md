# WordPress — technology pack

**Pinned slice for new work in this pack:** **WordPress 7.2** (released 2026-12-08; docs checked 2026-12-08).  
**Official home:** [Developer resources](https://developer.wordpress.org/) · [Theme handbook](https://developer.wordpress.org/themes/) · [Plugin handbook](https://developer.wordpress.org/plugins/) · [Block editor handbook](https://developer.wordpress.org/block-editor/) · [Releases](https://wordpress.org/download/releases/)

**Requires (recommended host):** PHP **8.3+**, MySQL **8.4+** or MariaDB **10.11+**, HTTPS ([requirements](https://wordpress.org/about/requirements/)); the hosting handbook recommends PHP **8.4+** for production and a database on a supported long-term-support branch ([server environment](https://make.wordpress.org/hosting/handbook/server-environment/)). Meeting the minimum is not enough: the PHP and database branch must still receive security fixes ([PHP supported versions](https://www.php.net/supported-versions.php) — PHP 8.2 ends 2026-12-31, 8.3 ends 2027-12-31). WordPress also runs on PHP 7.4+ and MySQL 5.5.5+, but those lines have reached end of life ([requirements](https://wordpress.org/about/requirements/)): never accept them for new work.

## When to open this pack

- Building or changing a **theme** (block theme, classic theme or child theme), a **block**, or a **plugin**.
- Turning a design or a bought HTML template into a WordPress theme.
- Reviewing WordPress code for security, internationalization or directory-review readiness.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Dated official URLs |
| [`best-practices.md`](best-practices.md) | Modern WordPress defaults |
| [`quality.md`](quality.md) | Clean Code, architecture and patterns in WordPress form |
| [`wordpress-7.2/`](wordpress-7.2/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- This pack teaches how to write WordPress code well. Whether a product or a client project should run on WordPress at all is decided by its requirements ([`07-judgment/stack-selection.md`](../../07-judgment/stack-selection.md)).
- WordPress is PHP: open the [`php/`](../php/README.md) pack for the language. For a block, the [`javascript/`](../javascript/README.md) and [`react/`](../react/README.md) packs cover the editor-side code.
- A client project built on WordPress or another hosted site platform also opens [`freelance/projects/cms-site-and-theme/`](../../freelance/projects/cms-site-and-theme/README.md).

## Related

- PHP: [`../php/`](../php/README.md)
- HTML and CSS: [`../html/`](../html/README.md), [`../css/`](../css/README.md)
- Shopify themes, the commerce-platform counterpart: [`../shopify-themes/`](../shopify-themes/README.md)
