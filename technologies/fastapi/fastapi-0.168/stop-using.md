# FastAPI 0.168 — stop using these

Sources: [release notes](https://fastapi.tiangolo.com/release-notes/), [OAuth2 with JWT](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/), [CORS](https://fastapi.tiangolo.com/tutorial/cors/), [Concurrency and async](https://fastapi.tiangolo.com/async/).

| Stop using | Use instead |
|------------|-------------|
| Python 3.10 (support dropped in 0.162.6) | A Python version FastAPI still supports |
| Extra keyword arguments on `Path`, `Query`, `Header`, `Cookie`, `Body`, `Form`, `File` (removed; now a `TypeError`) | The documented parameters |
| Plaintext or fast-hash password storage | `pwdlib` with Argon2 |
| `allow_origins=["*"]` for an API that uses cookies or `Authorization` headers | An explicit list of origins |
| Blocking I/O inside `async def` | A plain `def` path operation or dependency, which FastAPI runs in a threadpool; a helper called from `async def` still blocks, so use an async library there ([Async](https://fastapi.tiangolo.com/async/)) |
| Module-level clients and pools created at import time | A lifespan dependency (0.166+), which closes them at shutdown; on 0.165 use the app's `lifespan=` context manager ([Lifespan dependencies](https://fastapi.tiangolo.com/advanced/lifespan/)) |
| Returning ORM objects or dicts with every field | An output model |
