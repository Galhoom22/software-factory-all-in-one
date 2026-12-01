# Django 6.1 — use these

| Prefer | Since | Why / source |
|--------|-------|--------------|
| `FETCH_PEERS` fetch mode, or `select_related` / `prefetch_related` | 6.1 | Avoids N+1 queries ([6.1 release notes](https://docs.djangoproject.com/en/6.1/releases/6.1/), [DB optimisation](https://docs.djangoproject.com/en/6.1/topics/db/optimization/)) |
| The `MAILERS` setting | 6.1 | Configures several email backends like `CACHES` and `DATABASES` (6.1 notes) |
| Built-in Content Security Policy support | 6.0 | CSP without a third-party package ([6.0 release notes](https://docs.djangoproject.com/en/6.1/releases/6.0/)) |
| The Tasks framework with a production-grade backend | 6.0 | The built-in backends are for development and testing (6.0 notes) |
| `manage.py check --deploy --fail-level WARNING` in CI | — | The official deployment gate; the default fail level lets warnings pass ([checklist](https://docs.djangoproject.com/en/6.1/howto/deployment/checklist/), [django-admin](https://docs.djangoproject.com/en/6.1/ref/django-admin/)) |
| Bulk methods, `update()`, `values()`, `only()` | — | Database work in the database, when skipping per-instance `save()`, `delete()` and signals is safe ([DB optimisation](https://docs.djangoproject.com/en/6.1/topics/db/optimization/)) |
