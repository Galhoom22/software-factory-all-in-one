# Go 1.27 — version slice

**Release:** Go **1.27** (go1.27.0 on 2026-08-19; current **go1.27.4**) — [release notes](https://go.dev/doc/go1.27) · [release history](https://go.dev/doc/devel/release)  
**Headline changes:** **generic methods** (methods may declare their own type parameters), `encoding/json/v2` and `encoding/json/jsontext` (with `encoding/json` now backed by the v2 implementation), the `uuid` and post-quantum `crypto/mldsa` packages, the `goroutineleak` profile generally available, faster small allocations, and an experimental portable `simd` package.  
**Checked:** 2026-12-01

**Also note:** support lasts until two newer major releases exist, so Go 1.26 stays supported until Go 1.28 ships. Upgrading from 1.25 also crosses 1.26 (a new garbage collector, `new(expr)`) — read [Go 1.26](https://go.dev/doc/go1.26). When Go 1.28 ships, add a new slice.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Go 1.27 |
| [`stop-using.md`](stop-using.md) | Removed, legacy or unsafe — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Go: open this slice **and** re-read the release notes for the module's `go` directive.
