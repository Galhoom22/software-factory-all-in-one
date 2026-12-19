# Dart 3.14 — version slice

**Language release:** Dart **3.14.0** (2026-11-11) — [SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md) · [What's new](https://dart.dev/resources/whats-new)  
**Current stable at check:** **3.14.4** (2026-12-15) — [stable channel](https://storage.googleapis.com/dart-archive/channels/stable/release/latest/VERSION)<br>
**Checked:** 2026-12-19

**Also note:** 3.14 itself adds no language feature; the recent language additions are dot shorthands (3.10), private named parameters (3.12) and primary constructors (3.13), each available once the package's SDK lower bound reaches that release. 3.14 carries library breaking changes (unshipped experimental synchronous isolate execution, SIMD `toString` and `min`/`max` changes) — read the changelog before bumping. When the next release ships, add a new slice.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Dart 3.14 |
| [`stop-using.md`](stop-using.md) | Legacy / ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Dart: open this slice **and** re-check the SDK changelog for the product's pinned SDK constraint.
