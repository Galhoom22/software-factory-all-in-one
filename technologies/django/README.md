# Django — technology pack

**Pinned slice for new work in this pack:** **Django 6.1** (latest **6.1.4**, 2026-12-02; mainstream support to April 2027, extended support to December 2027 — [Django downloads and supported versions](https://www.djangoproject.com/download/)). **5.2 LTS** stays supported to April 2028. Django 6.1 supports Python 3.12 to 3.15 ([6.1 release notes](https://docs.djangoproject.com/en/6.1/releases/6.1/)). Docs checked **2026-12-01**.  
**Official home:** [Django documentation](https://docs.djangoproject.com/en/6.1/) · [Deployment checklist](https://docs.djangoproject.com/en/6.1/howto/deployment/checklist/) · [Security](https://docs.djangoproject.com/en/6.1/topics/security/) · [Database access optimisation](https://docs.djangoproject.com/en/6.1/topics/db/optimization/) · [Deprecation timeline](https://docs.djangoproject.com/en/6.1/internals/deprecation/)

**Context7:** not connected in the session that created this pack; resolve "Django" on first use and record the ID upstream.

## When to open this pack

- Building or reviewing a **Django** web application or API, with the [`python/`](../python/README.md) pack.
- Preparing a Django deployment: the official checklist is the core of the release gate.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated djangoproject.com URLs (dated) |
| [`best-practices.md`](best-practices.md) | Deployment, security, ORM and async defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Django form |
| [`django-6.1/`](django-6.1/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- **Versioning changes after 6.2:** Django 6.2 is the last release under the old policy; from **Django 2028**, feature releases are numbered by year, ship every January, and each gets three years of support ([supported versions](https://www.djangoproject.com/download/)). A product that needs long support today picks 5.2 LTS or plans for 6.2; record it in the ADR.
- Always take the latest patch release of the pinned series: patch releases are fully compatible except where security or data loss forbids it.

## Related

- Language: [`python/`](../python/README.md)
- API-first alternative: [`fastapi/`](../fastapi/README.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
