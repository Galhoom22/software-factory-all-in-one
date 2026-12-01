# Python 3.15 — use these

Prefer on Python **3.15.x** unless `requires-python` pins older. Each row names the release that added it.

| Prefer | Since | Why / source |
|--------|-------|--------------|
| `lazy import json`, `lazy from pathlib import Path` for heavy, rarely used modules | 3.15 | Faster start-up for large applications; not for modules whose import side effects you rely on, such as plugin registration, and test start-up after converting ([What's new in 3.15](https://docs.python.org/3/whatsnew/3.15.html), [PEP 810](https://peps.python.org/pep-0810/)) |
| `frozendict` for immutable mappings; `sentinel` for unique marker values | 3.15 | Built-ins instead of hand-rolled versions (PEP 814, PEP 661) |
| `[*L for L in lists]` | 3.15 | Unpacking in comprehensions (PEP 798) |
| Relying on UTF-8 as the default encoding — and still passing `encoding=` explicitly in libraries that support older versions | 3.15 | UTF-8 is now the default regardless of the system locale (PEP 686), but `PYTHONUTF8=0` (or `-X utf8=0`, since `-I` ignores `PYTHON*` variables) restores the locale encoding ([Command line](https://docs.python.org/3/using/cmdline.html)), so pass `encoding="utf-8"` wherever a format requires UTF-8 |
| The `profiling` package and the Tachyon sampling profiler | 3.15 | Low-overhead profiling (PEP 799) |
| Template strings `t'Hello {name}'` for safe interpolation (HTML, SQL, shell) handled by a processing function | 3.14 | The template keeps the parts separate instead of producing a finished string ([What's new in 3.14](https://docs.python.org/3/whatsnew/3.14.html), PEP 750) |
| Forward references in annotations without quotes | 3.14 | Annotations are evaluated lazily (PEP 649 / 749) |
| `except A, B:` without brackets when not binding a name | 3.14 | Simpler syntax (PEP 758) |
| `compression.zstd` | 3.14 | Zstandard in the standard library (PEP 784) |
| `secrets` for tokens and keys | — | `random` is not for security ([Security considerations](https://docs.python.org/3/library/security_warnings.html)) |
| asyncio debug mode in development | — | Reports never-awaited coroutines and slow callbacks ([Developing with asyncio](https://docs.python.org/3/library/asyncio-dev.html)) |
