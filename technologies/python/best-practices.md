# Python — best practices (modern baseline)

Defaults for agents writing **Python** under this pack. Version notes live in [`python-3.15/`](python-3.15/README.md).

## 1. Project shape

- Describe the project in **`pyproject.toml`**: the `[build-system]` table should always be present, and the `[project]` table holds metadata, `requires-python` and dependencies ([Writing pyproject.toml](https://packaging.python.org/en/latest/guides/writing-pyproject-toml/)).
- Work in a **virtual environment** per project (`python -m venv`), never in the system interpreter ([venv](https://docs.python.org/3/library/venv.html)).
- Pin and check the interpreter in CI; run the formatter, linter and type checker the product pins.

## 2. Style ([PEP 8](https://peps.python.org/pep-0008/))

- `snake_case` for functions, variables and modules, `CapWords` for classes, `UPPER_CASE` for constants; four-space indentation.
- Imports at the top, grouped standard library, third party, local; absolute imports preferred.
- Compare to `None` with `is` / `is not`; use `isinstance()` rather than comparing types; let truthiness test empty sequences.
- Catch specific exceptions, not bare `except:`; keep `try` blocks small.

## 3. Types

- Annotate public functions and data with the [`typing`](https://docs.python.org/3/library/typing.html) module's types and check them in CI.
- Since 3.14, annotations are evaluated lazily (PEP 649 / 749), so forward references work without quotes or `from __future__ import annotations` ([What's new in 3.14](https://docs.python.org/3/whatsnew/3.14.html)).

## 4. Async

- Develop asyncio code with **debug mode** on, which reports never-awaited coroutines, never-retrieved exceptions and slow callbacks ([Developing with asyncio](https://docs.python.org/3/library/asyncio-dev.html)).
- Never block the event loop; run blocking or CPU-bound work in an executor with `loop.run_in_executor()`, and call non-thread-safe asyncio APIs only from the loop's own thread (same page).

## 5. Logging

- Use the `logging` module with a logger per module (`logging.getLogger(__name__)`), configure handlers once at the application entry point, and log lazily with `%`-style arguments ([Logging HOWTO](https://docs.python.org/3/howto/logging.html)).

## 6. Security ([Security considerations](https://docs.python.org/3/library/security_warnings.html))

- Use **`secrets`**, never `random`, for tokens and keys.
- Never unpickle untrusted data (`pickle`, `shelve`, `multiprocessing` connections all use pickle).
- `http.server` is not for production; it implements only basic security checks.
- Read the security notes for `subprocess`, `ssl`, `xml`, `zipfile` (malicious archives can exhaust disk space) and `tempfile` (`mktemp` is deprecated because of race conditions) before using them.
- Logging configuration uses `eval()`: never load it from untrusted input.
- Run tools in isolated mode (`-I`) so the script's directory cannot shadow standard modules; `-P` / `PYTHONSAFEPATH` only drop that directory and still honour `PYTHONPATH` and the user site. Both also hide sibling modules, so install a multi-file tool as a package first ([Command line](https://docs.python.org/3/using/cmdline.html)).
