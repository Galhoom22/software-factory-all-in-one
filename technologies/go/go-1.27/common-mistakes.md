# Go 1.27 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Goroutines with no clear exit | They block forever on channels and leak; the garbage collector never reclaims them | Give every goroutine an exit (context cancellation, closed channels); check the `goroutineleak` profile ([Code Review Comments](https://go.dev/wiki/CodeReviewComments), [Go 1.27](https://go.dev/doc/go1.27)) |
| Not propagating `context.Context` | Requests cannot be cancelled and deadlines are ignored | Pass `ctx` first through the whole call chain ([`context`](https://pkg.go.dev/context)) |
| Comparing errors by string or with `==` on wrapped errors | Checks break once errors are wrapped | `errors.Is` / `errors.As` ([Working with errors](https://go.dev/blog/go1.13-errors)) |
| Ignoring returned errors | Silent data loss | Check every error ("Handle Errors") |
| Using a standard-library symbol newer than the module's `go` version | Builds fail for users on that version; `go test` now reports it | Raise the `go` directive in an ADR or avoid the symbol ([Go 1.27](https://go.dev/doc/go1.27)) |
| Switching to `encoding/json/v2` without testing inputs | Invalid UTF-8 or duplicate keys that v1 accepted are now rejected | Test real inputs, or use the v1-semantics options (same page) |
| Running the race detector once and trusting it | It only finds races on paths that ran | Combine `-race` with thorough tests ([Security best practices](https://go.dev/doc/security/best-practices)) |
| Shipping without `govulncheck` | Known vulnerable dependencies reach production | Run it in CI (same page) |
| Wrapping `p` with `%w` when `p` is a `*E` and `E` implements `error` | Spurious failures in code that tests for that error type; vet now reports it ([Go 1.27](https://go.dev/doc/go1.27)) | Wrap the error value whose type callers test for |
