# FastAPI — best practices (modern baseline)

Defaults for agents writing **FastAPI** services under this pack, with the [`python/`](../python/README.md) pack. Version notes live in [`fastapi-0.170/`](fastapi-0.170/README.md).

## 1. `async def` or `def` ([Concurrency and async](https://fastapi.tiangolo.com/async/))

- Use `async def` for a path operation that awaits async libraries; use plain `def` when it calls blocking libraries. FastAPI runs plain `def` path operations — and plain `def` dependencies — in an external threadpool so they do not block the server.
- Never call blocking I/O inside `async def`; it blocks the event loop for every request. When unsure, use plain `def`.

## 2. Structure

- Split the app into modules with **`APIRouter`** and `include_router` ([Bigger applications](https://fastapi.tiangolo.com/tutorial/bigger-applications/)).
- Share request-scoped logic (authentication, database sessions, pagination) through **dependencies** declared with `Annotated[T, Depends(...)]` ([Dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/)).
- Create expensive shared resources (connection pool, HTTP client, model) once with a **lifespan dependency**: `Depends(make_client, scope="lifespan")`, with the cleanup after `yield`. Share the engine or pool, never a database session: each request keeps its own session and transaction. Each worker process gets its own copy ([Lifespan dependencies](https://fastapi.tiangolo.com/advanced/lifespan/); 0.166+).
- Validate input with Pydantic models and declare an **output model** (`response_model` or the return type): FastAPI limits and filters the response to it, which the docs call particularly important for security ([Response model](https://fastapi.tiangolo.com/tutorial/response-model/)). A route that returns a `Response` such as `JSONResponse` directly skips that filtering, so filter those yourself ([Return a response directly](https://fastapi.tiangolo.com/advanced/response-directly/)).

## 3. Security ([OAuth2 with JWT](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/))

- Store only password **hashes**, made with `pwdlib` and the recommended **Argon2** algorithm; never plaintext.
- Sign tokens with **PyJWT**, keep the signing key secret, and give tokens an expiry.
- Configure CORS with explicit origins ([CORS](https://fastapi.tiangolo.com/tutorial/cors/)). Never combine `allow_origins=["*"]` with `allow_credentials=True`: Starlette then echoes the requesting origin, so any site can read credentialed responses ([Starlette CORS middleware](https://github.com/encode/starlette/blob/1.6.0/starlette/middleware/cors.py)).
- Set request-body and form-parsing size limits, configurable since 0.164 and 0.165 ([release notes](https://fastapi.tiangolo.com/release-notes/)).
- An MCP server from `app.mcp()` (0.169+) is open to anyone who can reach it: FastAPI dependencies, global ones included, do not run for its tools. Pass `app.mcp(auth=...)`, which says who the caller is; what that caller may do is checked again inside each tool, for the object it touches, because the role check of the route did not run. Never take the current user from a parameter with only FastAPI's `Depends()`, which can appear to the client as an argument it may fill in ([MCP](https://fastapi.tiangolo.com/tutorial/mcp/)). What a tool should offer: [`api-design.md`](../../07-judgment/api-design.md) § Agent-facing tools.
- Disable the docs UIs in environments that must not expose them by setting `openapi_url=None` (same page).

## 4. Settings and data

- Load configuration with **`pydantic-settings`** (`BaseSettings`) from environment variables ([Settings](https://fastapi.tiangolo.com/advanced/settings/)).
- The official SQL tutorial uses **SQLModel** (built on SQLAlchemy and Pydantic) with a session provided by a dependency ([SQL databases](https://fastapi.tiangolo.com/tutorial/sql-databases/)).

## 5. Testing and deployment

- Test with **`TestClient`** and pytest ([Testing](https://fastapi.tiangolo.com/tutorial/testing/)).
- Plan deployment around HTTPS termination, running on start-up, restarts, replication across processes, memory use and pre-start steps such as migrations ([Deployment concepts](https://fastapi.tiangolo.com/deployment/concepts/)).
