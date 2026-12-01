# Go — best practices (modern baseline)

Defaults for agents writing **Go** under this pack. Grounded in [Effective Go](https://go.dev/doc/effective_go) and the [Code Review Comments](https://go.dev/wiki/CodeReviewComments). Version notes live in [`go-1.27/`](go-1.27/README.md).

## 1. Modules and layout

- Commit **`go.mod` and `go.sum`** with the code; add dependencies with `go get` ([Managing dependencies](https://go.dev/doc/modules/managing-dependencies)).
- Put packages that other modules must not import under **`internal/`**, so their API can change freely ([Organising a Go module](https://go.dev/doc/modules/layout)).
- Format with `gofmt`; from each module root run `go vet ./...` and `go test -race ./...`, since without `./...` only the current package is checked ([cmd/go](https://pkg.go.dev/cmd/go)).

## 2. Naming and style

- Package names are short, lower case, single words, with no underscores or mixedCaps; other names use `MixedCaps` ([Effective Go](https://go.dev/doc/effective_go)).
- Keep the normal path at minimal indentation: handle the error first and return ([Code Review Comments](https://go.dev/wiki/CodeReviewComments), "Indent Error Flow").
- Error strings are not capitalised and do not end with punctuation, because they are usually printed after other context.

## 3. Errors

- **Check every error**; never discard one with `_` ("Handle Errors"). Do not use `panic` for normal error handling ("Don't Panic").
- Wrap errors with context using `fmt.Errorf("…: %w", err)`, and inspect them with `errors.Is` and `errors.As`, not string comparison ([Working with errors](https://go.dev/blog/go1.13-errors)).

## 4. Interfaces

- Define an interface in the package that **uses** it, not the one that implements it; implementations return concrete types so methods can be added later. Do not define interfaces before they are used ("Interfaces").

## 5. Concurrency

- Pass a **`context.Context`** as the first parameter of functions that need one, along the whole call chain; never store it in a struct ([Code Review Comments](https://go.dev/wiki/CodeReviewComments), [`context`](https://pkg.go.dev/context)).
- Make it clear when every goroutine exits: goroutines blocked on channels leak, and the garbage collector does not reclaim them ("Goroutine Lifetimes"). Profile leaks with the `goroutineleak` profile ([Go 1.27](https://go.dev/doc/go1.27)).

## 6. Security ([Security best practices](https://go.dev/doc/security/best-practices))

- Scan source and binaries with **`govulncheck`**, in CI as well.
- Keep the Go version and dependencies current.
- **Fuzz** input-handling code to find edge cases, and run the **race detector** — it only finds races on executed paths, so pair it with good tests.
- Generate keys and tokens with `crypto/rand` (or `crypto/rand.Text`), never `math/rand` ("Crypto Rand").
