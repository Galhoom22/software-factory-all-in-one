# Go — technology pack

**Pinned slice for new work in this pack:** **Go 1.27** (current **go1.27.4**, released 2026-11-10; go1.27.0 released 2026-08-19 — [release history](https://go.dev/doc/devel/release)). Each major Go release is supported until there are two newer major releases. Docs checked **2026-12-01**.  
**Official home:** [go.dev/doc](https://go.dev/doc/) · [Effective Go](https://go.dev/doc/effective_go) · [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments) · [Go 1.27 release notes](https://go.dev/doc/go1.27) · [Security best practices](https://go.dev/doc/security/best-practices)

**Context7:** not connected in the session that created this pack; resolve "Go" on first use and record the ID upstream.

## When to open this pack

- Writing or reviewing **Go** code: HTTP services, CLIs, infrastructure tools, libraries.
- Choosing current Go idioms (modules, `context`, wrapped errors, generics) and the 1.27 standard-library additions.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated go.dev URLs (dated) |
| [`best-practices.md`](best-practices.md) | Modern Go defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Go form |
| [`go-1.27/`](go-1.27/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- The `go` directive in `go.mod` sets the language version a module uses; raising it is a product decision recorded in the ADR.
- Stack choice stays [`stack-selection.md`](../../07-judgment/stack-selection.md) + product ADR.

## Related

- Full-stack framework: [`laravel-go/`](../laravel-go/README.md) (Laravel for Go, beta)
- Packages over reinvention (pkg.go.dev): [`07-judgment/packages.md`](../../07-judgment/packages.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
