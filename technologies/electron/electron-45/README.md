# Electron 45 — version slice

**Release:** Electron **45** (stable **45.5.0**, 2026-11-24) — [releases](https://releases.electronjs.org/)  
**Breaking changes for this major:** [Breaking API Changes (45.0)](https://www.electronjs.org/docs/latest/breaking-changes)  
**Support:** the latest three stable majors only — [support policy](https://www.electronjs.org/docs/latest/tutorial/electron-timelines)  
**Checked:** 2026-12-01

**Also note:** the synchronous `safeStorage` methods are deprecated in 45 and will be removed in Electron 46. When the next major ships, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Electron 45 |
| [`stop-using.md`](stop-using.md) | Removed, deprecated or unsafe — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Electron code: open this slice **and** re-read the breaking changes for the product's pinned major. The product SRS/ADR owns the Electron pin.
