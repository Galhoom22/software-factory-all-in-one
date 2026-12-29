# FastAPI 0.170 — use these

| Prefer | Why / source |
|--------|--------------|
| `Annotated[T, Depends(...)]` for dependencies | The documented dependency style ([Dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/)) |
| `Depends(..., scope="lifespan")` for pools, HTTP clients and models (0.166+) | Created once at start-up, cleaned up at shutdown, injected like any dependency ([Lifespan dependencies](https://fastapi.tiangolo.com/advanced/lifespan/)) |
| The same `Annotated` alias in `dependencies=[...]` lists (0.167+) | One definition for a guard, whether or not its value is used ([release notes](https://fastapi.tiangolo.com/release-notes/)) |
| `app.mcp(auth=...)` when AI clients need tools (0.169+, extra `fastapi[mcp]`) | The built-in way to offer an MCP server; a function that serves both a route and a tool and has dependencies needs FastMCP's `Depends` beside FastAPI's ([MCP](https://fastapi.tiangolo.com/tutorial/mcp/)) |
| The automatic `HEAD` of a `GET` route (0.170+) | No second route for link checkers and monitors; a `HEAD` route of your own still wins ([PR 17052](https://github.com/fastapi/fastapi/pull/17052)) |
| `APIRouter` per resource | Modular apps ([Bigger applications](https://fastapi.tiangolo.com/tutorial/bigger-applications/)) |
| An output model on every route | Filters the response, except when the route returns a `Response` directly ([Response model](https://fastapi.tiangolo.com/tutorial/response-model/), [Response directly](https://fastapi.tiangolo.com/advanced/response-directly/)) |
| Request-body and form-parsing size limits | Configurable since 0.164 / 0.165 ([release notes](https://fastapi.tiangolo.com/release-notes/)) |
| `pwdlib` with Argon2; PyJWT with expiring tokens | The official security tutorial ([OAuth2 with JWT](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/)) |
| `pydantic-settings` `BaseSettings` | Typed settings from the environment ([Settings](https://fastapi.tiangolo.com/advanced/settings/)) |
| `TestClient` with pytest | Fast in-process tests ([Testing](https://fastapi.tiangolo.com/tutorial/testing/)) |
| `openapi_url=None` where the docs UIs must not be public | Turns off OpenAPI and the docs UIs ([release notes](https://fastapi.tiangolo.com/release-notes/)) |
