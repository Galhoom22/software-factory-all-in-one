# FastAPI — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`fastapi-0.165/`](fastapi-0.165/README.md); Python craft lives in [`python/quality.md`](../python/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | FastAPI shape |
|------|---------------|
| Names reveal intent | Routers per resource (`orders.py`), path operations named for the action |
| Functions do one thing | Thin path operations; logic in service functions; shared concerns in dependencies |
| Boundaries are typed | Pydantic request and response models on every route |
| Errors are part of the design | `HTTPException` with the API contract's error codes; no stack traces to clients |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| `APIRouter` modules plus a small `main.py` | One file with every route |
| Dependencies for sessions, auth and settings | Globals imported everywhere |
| Response models that list public fields | Returning ORM objects directly |
| `def` for blocking work, `async def` only with async libraries | Blocking calls inside `async def` |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). FastAPI's dependency injection is the composition mechanism; do not add a second container.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — no blocking calls in `async def`, response models on every route, secrets from settings.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the release notes for every version crossed this session.
