# Python — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax lives in [`best-practices.md`](best-practices.md) and [`python-3.15/`](python-3.15/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md) and [PEP 8](https://peps.python.org/pep-0008/).

| Rule | Python shape |
|------|--------------|
| Names reveal intent | PEP 8 naming; no single-letter names outside short loops |
| Functions do one thing | Small functions; early `return`; no flag arguments |
| Types are part of the design | Annotated public API checked in CI; `dataclass` or typed models for data |
| Errors are part of the design | Specific exceptions, small `try` blocks, `raise … from err` to keep the cause |
| Comments explain **why** | Docstrings on public modules, classes and functions |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| An installable package with a small public API, configured by `pyproject.toml` ([Writing pyproject.toml](https://packaging.python.org/en/latest/guides/writing-pyproject-toml/)) | Loose scripts importing each other by path |
| Domain logic in plain modules; frameworks at the edges | Business rules inside views, routes or ORM models only |
| Dependencies passed in (functions, constructors) | Module-level global state and import-time side effects |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Python features first: modules as singletons, first-class functions instead of strategy classes, context managers for resources, `dataclass` instead of builders.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — PEP 8, type checker clean, no unsafe standard-library use.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read What's new for the pinned version this session.
