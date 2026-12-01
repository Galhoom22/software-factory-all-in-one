# Django 6.1 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| List views that touch related objects in a loop | N+1 queries | `select_related` / `prefetch_related` or `FETCH_PEERS` ([DB optimisation](https://docs.djangoproject.com/en/6.1/topics/db/optimization/)) |
| Deploying without `check --deploy` | Insecure settings reach production | Run it in CI ([checklist](https://docs.djangoproject.com/en/6.1/howto/deployment/checklist/)) |
| Calling synchronous ORM methods from async views | `SynchronousOnlyOperation` errors | The async ORM methods such as `aget()` ([QuerySet API](https://docs.djangoproject.com/en/6.1/ref/models/querysets/)), or `sync_to_async()` for other synchronous work ([Asynchronous support](https://docs.djangoproject.com/en/6.1/topics/async/)) |
| Using a built-in Tasks backend in production | Work is not run by real workers | A production backend with external workers ([6.0 notes](https://docs.djangoproject.com/en/6.1/releases/6.0/)) |
| Serving uploads from the main domain without size limits | Cross-site attacks and denial of service | A distinct top-level or second-level domain (a subdomain is not enough) and web-server limits ([Security](https://docs.djangoproject.com/en/6.1/topics/security/)) |
| Upgrading to 6.1 on PostgreSQL 14 or MySQL below 8.4 | Unsupported database | Upgrade the database first ([6.1 notes](https://docs.djangoproject.com/en/6.1/releases/6.1/)) |
