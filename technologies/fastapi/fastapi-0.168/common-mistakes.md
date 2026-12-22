# FastAPI 0.168 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| A blocking database or HTTP call inside `async def` | Every request waits on the blocked event loop | Use `def`, or an async library ([Concurrency and async](https://fastapi.tiangolo.com/async/)) |
| No output model, or returning a `Response` directly | Password hashes or internal fields reach clients | Declare `response_model` or a return type, and filter any directly returned `Response` yourself ([Response model](https://fastapi.tiangolo.com/tutorial/response-model/), [Response directly](https://fastapi.tiangolo.com/advanced/response-directly/)) |
| A database session with `scope="lifespan"` | Requests share one transaction, so one rollback affects others | Share the engine; one session per request ([Lifespan dependencies](https://fastapi.tiangolo.com/advanced/lifespan/)) |
| Tokens without expiry or with a key in the code | Stolen tokens work forever; leaked keys forge tokens | Expiring JWTs, key from settings ([OAuth2 with JWT](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/)) |
| Wildcard CORS with credentials | Starlette echoes the requesting origin, so any site can read credentialed responses | Explicit origins ([CORS](https://fastapi.tiangolo.com/tutorial/cors/), [Starlette CORS middleware](https://github.com/encode/starlette/blob/1.6.0/starlette/middleware/cors.py)) |
| Unlimited request and form sizes | Memory exhaustion | Configure the 0.164 / 0.165 limits ([release notes](https://fastapi.tiangolo.com/release-notes/)) |
| Bumping FastAPI minors without reading the notes | Breakage from 0.x breaking changes | Read every entry crossed (same page) |
| Running one process with no restart policy | Crashes take the API down | Plan start-up, restarts and replication ([Deployment concepts](https://fastapi.tiangolo.com/deployment/concepts/)) |
