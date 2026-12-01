# Go 1.27 — use these

Prefer on Go **1.27.x** unless the module's `go` directive pins older. Each row names the release that added it.

| Prefer | Since | Why / source |
|--------|-------|--------------|
| Generic methods (a method with its own type parameters) | 1.27 | Generic helpers in a type's namespace instead of package-level functions ([Go 1.27](https://go.dev/doc/go1.27)) |
| `encoding/json/v2` for new code; `encoding/json/jsontext` for streaming | 1.27 | Stricter defaults (rejects invalid UTF-8 and duplicate names) and options (same page) |
| The `uuid` package | 1.27 | UUIDs from the standard library (same page) |
| `crypto/mldsa` (FIPS 204) where post-quantum signatures are required | 1.27 | Also supported by `crypto/x509` and TLS 1.3 (same page) |
| The `goroutineleak` profile (`runtime/pprof`, `/debug/pprof/goroutineleak`) | 1.27 | Finds goroutines blocked forever (same page) |
| `new(expr)` to create a pointer to a value in one step | 1.26 | Simpler optional fields for JSON and protocol buffers ([Go 1.26](https://go.dev/doc/go1.26)) |
| `go test`'s default `stdversion` check | 1.27 | Reports standard-library symbols newer than the module's Go version ([Go 1.27](https://go.dev/doc/go1.27)) |
| `context.Context` as the first parameter | — | Cancellation and deadlines along the call chain ([Code Review Comments](https://go.dev/wiki/CodeReviewComments)) |
| `fmt.Errorf("…: %w", err)` with `errors.Is` / `errors.As` | — | Inspectable error chains ([Working with errors](https://go.dev/blog/go1.13-errors)) |
| `govulncheck`, fuzzing and `-race` in CI | — | The official security practices ([Security best practices](https://go.dev/doc/security/best-practices)) |
| `crypto/rand` and `crypto/rand.Text` for secrets | — | Not `math/rand` ([Code Review Comments](https://go.dev/wiki/CodeReviewComments)) |
