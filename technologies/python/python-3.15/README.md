# Python 3.15 — version slice

**Release:** Python **3.15** (3.15.0 on 2026-10-09; current **3.15.2**) — [What's new in 3.15](https://docs.python.org/3/whatsnew/3.15.html) · [versions](https://devguide.python.org/versions/)  
**Headline changes:** explicit lazy imports (PEP 810), `frozendict` (PEP 814) and `sentinel` (PEP 661) built-ins, **UTF-8 as the default encoding** (PEP 686), unpacking in comprehensions (PEP 798), a stable ABI for free-threaded builds (PEP 803), and a new profiling package with the Tachyon sampling profiler (PEP 799).  
**Checked:** 2026-12-01

**Also note:** 3.14 brought template strings (PEP 750), deferred annotations (PEP 649 / 749) and a `SyntaxWarning` for `return` / `break` / `continue` leaving a `finally` block (PEP 765) — read [What's new in 3.14](https://docs.python.org/3/whatsnew/3.14.html) when upgrading from 3.13 or older. When 3.16 ships, add a new slice.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on 3.15 |
| [`stop-using.md`](stop-using.md) | Removed, deprecated or unsafe — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Python: open this slice **and** re-read What's new for the product's pinned version (`requires-python`).
