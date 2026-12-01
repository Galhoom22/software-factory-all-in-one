# FastAPI 0.165 — use these

| Prefer | Why / source |
|--------|--------------|
| `Annotated[T, Depends(...)]` for dependencies | The documented dependency style ([Dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/)) |
| `APIRouter` per resource | Modular apps ([Bigger applications](https://fastapi.tiangolo.com/tutorial/bigger-applications/)) |
| An output model on every route | Filters the response, except when the route returns a `Response` directly ([Response model](https://fastapi.tiangolo.com/tutorial/response-model/), [Response directly](https://fastapi.tiangolo.com/advanced/response-directly/)) |
| Request-body and form-parsing size limits | Configurable since 0.164 / 0.165 ([release notes](https://fastapi.tiangolo.com/release-notes/)) |
| `pwdlib` with Argon2; PyJWT with expiring tokens | The official security tutorial ([OAuth2 with JWT](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/)) |
| `pydantic-settings` `BaseSettings` | Typed settings from the environment ([Settings](https://fastapi.tiangolo.com/advanced/settings/)) |
| `TestClient` with pytest | Fast in-process tests ([Testing](https://fastapi.tiangolo.com/tutorial/testing/)) |
| `openapi_url=None` where the docs UIs must not be public | Turns off OpenAPI and the docs UIs ([release notes](https://fastapi.tiangolo.com/release-notes/)) |
