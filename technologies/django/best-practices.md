# Django — best practices (modern baseline)

Defaults for agents writing **Django** under this pack, with the [`python/`](../python/README.md) pack. Version notes live in [`django-6.1/`](django-6.1/README.md).

## 1. Deployment gate ([Deployment checklist](https://docs.djangoproject.com/en/6.1/howto/deployment/checklist/))

- Run **`manage.py check --deploy --fail-level WARNING`** against production settings in CI; the default fail level is `ERROR`, so deployment warnings would pass ([django-admin](https://docs.djangoproject.com/en/6.1/ref/django-admin/)).
- Never serve production with `manage.py runserver`.
- Keep **`SECRET_KEY`** secret and out of source control; set **`DEBUG = False`**; set **`ALLOWED_HOSTS`**.
- Configure `CACHES`, `DATABASES`, `MAILERS`, `STATIC_ROOT` / `STATIC_URL` and `MEDIA_ROOT` / `MEDIA_URL` per environment.
- Serve over **HTTPS** with `CSRF_COOKIE_SECURE` and `SESSION_COOKIE_SECURE` on.
- Consider persistent connections (`CONN_MAX_AGE`) under WSGI only, since they should be disabled in async mode where the backend's connection pooling is used instead ([Asynchronous support](https://docs.djangoproject.com/en/6.1/topics/async/)); consider cached templates and the session backend for performance; configure `LOGGING` and error reporting.

## 2. Security ([Security in Django](https://docs.djangoproject.com/en/6.1/topics/security/))

- Always sanitise user input; rely on template auto-escaping for XSS, the CSRF middleware, the ORM's parameterised queries for SQL injection, and clickjacking protection.
- Validate the `Host` header through `ALLOWED_HOSTS`; set the referrer and cross-origin opener policies.
- Use the built-in **Content Security Policy** support (since 6.0) ([6.0 release notes](https://docs.djangoproject.com/en/6.1/releases/6.0/)).
- Treat user-uploaded content as untrusted: serve it from a distinct top-level or second-level domain (not a subdomain), limit upload size in the web server rather than relying only on `DATA_UPLOAD_MAX_MEMORY_SIZE`, and allow only expected file extensions.

## 3. ORM and performance ([Database access optimisation](https://docs.djangoproject.com/en/6.1/topics/db/optimization/))

- Profile first, then apply standard database techniques (indexes).
- Fetch related objects efficiently with `select_related()` and `prefetch_related()`, or the `FETCH_PEERS` fetch mode in 6.1.
- Do work in the database: `update()`, `delete()`, aggregates and bulk methods instead of Python loops, when skipping the model's `save()` / `delete()` overrides and signals is safe ([QuerySet API](https://docs.djangoproject.com/en/6.1/ref/models/querysets/)); use `exists()` and `count()` only when you do not need the objects.
- Retrieve only what you need with `values()`, `values_list()`, `only()` and `defer()`; use `iterator()` for large result sets.

## 4. Async and background work

- Under ASGI the request stack is fully async-capable; async views also work under WSGI with a cost. Much of Django is "async-unsafe" and raises `SynchronousOnlyOperation` from async code — bridge with `sync_to_async()` ([Asynchronous support](https://docs.djangoproject.com/en/6.1/topics/async/)).
- Use the built-in **Tasks** framework (since 6.0) to define and enqueue background work, but note its two built-in backends are mainly for development and testing; production needs a backend with external workers ([6.0 release notes](https://docs.djangoproject.com/en/6.1/releases/6.0/)).

## 5. Testing

- Use Django's test framework (`TestCase`, the test client) so each test runs in a transaction with a clean database ([Testing overview](https://docs.djangoproject.com/en/6.1/topics/testing/overview/)).
