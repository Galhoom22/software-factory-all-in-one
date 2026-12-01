# Django — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`django-6.1/`](django-6.1/README.md); Python craft lives in [`python/quality.md`](../python/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Django shape |
|------|--------------|
| Names reveal intent | Apps named for a domain area; models and views named for what they hold or do |
| Functions do one thing | Thin views; logic in model methods, managers or service functions |
| No N+1 queries | `select_related` / `prefetch_related` or fetch modes on every list view ([DB optimisation](https://docs.djangoproject.com/en/6.1/topics/db/optimization/)) |
| Errors are part of the design | Form and serializer validation at the boundary; consistent error responses |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Small apps per domain area with clear dependencies | One app holding every model |
| Settings split by environment, secrets from the environment | Secrets in `settings.py` |
| Database work in the database (bulk methods, `update()`) where skipping `save()` overrides and signals is safe | Loops that save one row at a time |
| The built-in security middleware and checks | Custom replacements for CSRF, escaping or host validation |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Django's conventions (models, managers, forms, class-based views) already structure the code; add a service layer only when logic spans models or apps.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — `check --deploy` clean, query counts checked on list pages.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the release notes and deprecation timeline for the pinned series this session.
