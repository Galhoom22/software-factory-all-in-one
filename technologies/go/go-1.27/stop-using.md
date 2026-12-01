# Go 1.27 — stop using these

Sources: [Go 1.27 release notes](https://go.dev/doc/go1.27), [Code Review Comments](https://go.dev/wiki/CodeReviewComments), [Effective Go](https://go.dev/doc/effective_go).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| The `asynctimerchan` GODEBUG setting (removed permanently in 1.27) | Code that expects unbuffered, synchronous timer channels |
| `fmt.Errorf("…: %w", p)` where `p` is a `*E` and `E` itself implements `error` (vet now reports it as a likely latent bug) | Wrap the error value whose type callers test for |
| The `fmtappendf` `go fix` analyzer | Nothing: it was removed with no replacement ([Go 1.27](https://go.dev/doc/go1.27)) |
| The old `waitgroup` analyzer name | `waitgroupgo` (renamed) |
| Relying on the exact text of `encoding/json` error messages | `errors.As` on the error types; v1 is now backed by v2 and messages may differ |
| `math/rand` or `math/rand/v2` for keys or tokens | `crypto/rand` |
| `panic` for ordinary errors | Returned `error` values |
| Discarding errors with `_` | Handle or return them |
| A `context.Context` stored in a struct | A `ctx` parameter on each method, except where the signature must match an interface ([Code review comments](https://go.dev/wiki/CodeReviewComments)) |
| Interfaces declared in the implementing package "for mocking" | Interfaces in the consuming package, when needed |
| Capitalised error strings ending in punctuation | `fmt.Errorf("open config: %w", err)` |
| `if err != nil { … } else { normal path }` | Handle the error, return, and keep the normal path unindented |
