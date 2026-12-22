# Python — technology pack

**Pinned slice for new work in this pack:** **Python 3.15** (current release **3.15.3**, 2026-12-08, on [python.org](https://www.python.org/downloads/); 3.15.0 released 2026-10-09, now in bugfix status — [Python versions](https://devguide.python.org/versions/)). Docs checked **2026-12-01**.  
**Official home:** [Python documentation](https://docs.python.org/3/) · [What's new in 3.15](https://docs.python.org/3/whatsnew/3.15.html) · [PEP 8](https://peps.python.org/pep-0008/) · [Python Packaging User Guide](https://packaging.python.org/) · [Security considerations](https://docs.python.org/3/library/security_warnings.html)

**Context7:** not connected in the session that created this pack; resolve "Python" on first use and record the ID upstream.

## When to open this pack

- Writing or reviewing **Python language** code: back ends, data and ML work, scripts, CLIs, packages.
- Framework work opens this pack plus the framework's: [`django/`](../django/README.md), [`fastapi/`](../fastapi/README.md).

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated python.org URLs (dated) |
| [`best-practices.md`](best-practices.md) | Modern Python defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Python form |
| [`python-3.15/`](python-3.15/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Pin the interpreter in your environment tooling and CI, and declare the supported range with `requires-python` in `pyproject.toml`, which states compatibility but does not choose the interpreter ([core metadata](https://packaging.python.org/en/latest/specifications/core-metadata/)); a branch receives bugfixes and then security fixes for a limited period shown on the [versions page](https://devguide.python.org/versions/).
- Stack choice stays [`stack-selection.md`](../../07-judgment/stack-selection.md) + product ADR.

## Related

- Frameworks: [`django/`](../django/README.md), [`fastapi/`](../fastapi/README.md)
- Packages over reinvention (PyPI): [`07-judgment/packages.md`](../../07-judgment/packages.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
