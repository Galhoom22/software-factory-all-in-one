# Rust 1.100 — common mistakes

Everything in [`../rust-1.101/common-mistakes.md`](../rust-1.101/common-mistakes.md) holds here too, except the two rows that start with 1.101.

- `cargo run` still leaks `OUT_DIR` into the running program here. Code that reads it works by accident and breaks with 1.101.
- Cargo fetches git dependencies with its built-in support, so a build image needs no `git` program yet.
