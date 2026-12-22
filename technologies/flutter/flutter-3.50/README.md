# Flutter 3.50 — version slice

**Release:** Flutter **3.50.4** stable (2026-12-21) with Dart **3.14.4** — [release manifest](https://storage.googleapis.com/flutter_infra_release/releases/releases_linux.json) · [release notes](https://docs.flutter.dev/release/release-notes)<br>
**Breaking changes for this line:** [Released in Flutter 3.50](https://docs.flutter.dev/release/breaking-changes)  
**Checked:** 2026-12-19

**Also note:** 3.50 formally deprecates the in-framework Material and Cupertino libraries in favour of the standalone `material_ui` and `cupertino_ui` packages (published at 1.0 with Flutter 3.47) — [migration guide](https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui). When the next stable line ships, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Flutter 3.50 |
| [`stop-using.md`](stop-using.md) | Deprecated / legacy — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Flutter code: open this slice **and** re-read the breaking changes for the product's pinned Flutter version. The product SRS/ADR owns the Flutter pin and each platform's store pins.
