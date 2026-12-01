# Python 3.15 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Using 3.15-only syntax (`lazy import`, `frozendict`) with an older `requires-python` | Syntax or name errors for users on the declared minimum | Raise `requires-python` in an ADR, or avoid the feature ([What's new in 3.15](https://docs.python.org/3/whatsnew/3.15.html)) |
| Assuming the system locale's encoding after upgrading | Files written by older interpreters on non-UTF-8 systems read back differently | Pass `encoding=` explicitly for files shared across versions (PEP 686) |
| Blocking calls inside `async def` | The whole event loop stalls | `loop.run_in_executor()` ([Developing with asyncio](https://docs.python.org/3/library/asyncio-dev.html)) |
| A coroutine called without `await` | The work never runs; debug mode reports it | `await` it or schedule it as a task (same page) |
| `random` for security tokens | Predictable tokens | `secrets` ([Security considerations](https://docs.python.org/3/library/security_warnings.html)) |
| Unpickling data from users or the network | Arbitrary code execution | A data-only format (same page) |
| Extracting a user-supplied ZIP without limits | Disk exhaustion from a crafted archive | Check sizes before extracting (same page) |
| Running a script from an untrusted directory without isolated mode | A local file shadows a standard module | `python -I`; `-P` / `PYTHONSAFEPATH` only drop the script's directory, so `PYTHONPATH` and the user site must also be trusted (same page) |
| Installing into the system interpreter | Broken system tools and unreproducible builds | A virtual environment ([venv](https://docs.python.org/3/library/venv.html)) |
| Formatting log messages eagerly with f-strings | Work done even when the level is disabled | `logger.info("user %s", user_id)` — formatting is deferred ([Logging HOWTO](https://docs.python.org/3/howto/logging.html)) |
