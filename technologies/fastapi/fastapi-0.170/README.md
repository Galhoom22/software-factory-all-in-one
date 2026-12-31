# FastAPI 0.170 — version slice

**Release:** FastAPI **0.170.9** (2026-12-31) — [release notes](https://fastapi.tiangolo.com/release-notes/)  
**Recent changes:** every `GET` route also answers `HEAD` (0.170.0), an MCP server with `app.mcp()` (0.169.0), single request parameters validated in Pydantic's string mode (0.169.1), plain `@contextmanager` / `@asynccontextmanager` functions work as dependencies (0.168.0), `Annotated` dependencies in `dependencies=[...]` lists (0.167.0), lifespan dependencies (0.166.0), configurable form-parsing limits (0.165.0), configurable request-body size limits (0.164.0), **Python 3.10 support dropped** (0.162.6), and the deprecated `**extra` keyword arguments removed from `Path`, `Query`, `Header`, `Cookie`, `Body`, `Form` and `File` — unknown keyword arguments now raise `TypeError`.  
**Checked:** 2026-12-31

**Coming from 0.165:** the releases up to 0.170.9 list new features and fixes, none marked as breaking. A product still pinned to 0.165 can use this slice except for the rows marked with a later version.

**Also note:** FastAPI ships breaking changes in 0.x minor releases; read every release-note entry between the pinned and the target version.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on 0.170 |
| [`stop-using.md`](stop-using.md) | Removed or unsafe — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |
