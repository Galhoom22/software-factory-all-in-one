# Django 6.1 — version slice

**Release:** Django **6.1** (latest **6.1.4**, 2026-12-02) — [6.1 release notes](https://docs.djangoproject.com/en/6.1/releases/6.1/) · [supported versions](https://www.djangoproject.com/download/)  
**Headline changes:** model field **fetch modes** (`FETCH_ONE`, `FETCH_PEERS`), database-level `on_delete` options, the `MAILERS` setting for several email backends, and **calendar versioning** (the releases once planned as 7.0 and 7.1 become Django 2028 and 2029). Supports Python 3.12–3.15; drops PostgreSQL 14, MySQL below 8.4 and MariaDB below 10.11.  
**Checked:** 2026-12-01

**Also note:** 6.0 added built-in Content Security Policy support, template partials and the Tasks framework ([6.0 release notes](https://docs.djangoproject.com/en/6.1/releases/6.0/)). When the next series ships, add a new slice.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on 6.1 |
| [`stop-using.md`](stop-using.md) | Deprecated or unsafe — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |
