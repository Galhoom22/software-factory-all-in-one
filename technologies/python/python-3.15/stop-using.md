# Python 3.15 — stop using these

Sources: [What's new in 3.15](https://docs.python.org/3/whatsnew/3.15.html) (Removed, Deprecated), [What's new in 3.14](https://docs.python.org/3/whatsnew/3.14.html), [Security considerations](https://docs.python.org/3/library/security_warnings.html), [PEP 8](https://peps.python.org/pep-0008/).

**Rule for agents:** do not introduce the left column in new code.

## Removed or deprecated

| Stop using | Use instead |
|------------|-------------|
| `collections.abc.ByteString` (deprecated since 3.12, dropped from `collections.abc.__all__` in 3.15, removal scheduled for 3.17) | `bytes \| bytearray` when behaviour must stay the same, after checking for custom classes that subclass or register with `ByteString`; `collections.abc.Buffer` only when the consumer accepts every buffer type, including `memoryview` ([collections.abc](https://docs.python.org/3/library/collections.abc.html)) |
| AST node constructors called without a required argument or with an unknown keyword (now a `TypeError`, after a `DeprecationWarning` since 3.13) | Pass every required field by its name |
| Instantiating abstract AST nodes such as `ast.AST` or `ast.expr` (deprecated in 3.15; an error in 3.20) | Concrete node classes |
| `glob.glob0()` / `glob.glob1()` (undocumented, removed) | `glob.glob()` |
| `ctypes.SetPointerType()` (undocumented, removed) | Declare pointer types directly |
| The `-b` / `-bb` command-line options (deprecated in 3.15) | Fix the bytes / str comparisons they reported |
| `return`, `break` or `continue` that leave a `finally` block (`SyntaxWarning` since 3.14) | Move the control flow out of `finally` |
| `tempfile.mktemp()` (deprecated; race conditions) | `tempfile.mkstemp()` ([tempfile](https://docs.python.org/3/library/tempfile.html)) |

## Unsafe or legacy habits

| Stop using | Use instead |
|------------|-------------|
| `random` for tokens, passwords or keys | `secrets` |
| `pickle` / `shelve` on untrusted data | JSON or another data-only format |
| `http.server` in production | A production web server |
| Logging configuration loaded from untrusted input (it uses `eval()`) | Configuration from trusted files only |
| Bare `except:` | Specific exception classes |
| `== None`, `type(x) == T` | `is None`, `isinstance(x, T)` |
| `from __future__ import annotations` in code that targets 3.14+ only | Plain annotations |
