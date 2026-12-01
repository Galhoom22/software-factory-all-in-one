# Node.js 26 — version slice

**Release line:** Node.js **26 LTS** ("Lithium"; 26.0.0 on 2026-05-05, current **v26.14.0**) — [26.0.0 release notes](https://nodejs.org/en/blog/release/v26.0.0) · [release status](https://nodejs.org/en/about/previous-releases)  
**Headline changes in 26.0.0:** the **Temporal API enabled by default**, V8 14.6 (`Map.prototype.getOrInsert()` / `getOrInsertComputed()`, `Iterator.concat()`), Undici 8, and a set of removals and runtime deprecations.  
**Checked:** 2026-12-01

**Also note:** Node.js 26 is the last line under the old even/odd cycle; from Node.js 27 every annual major becomes LTS. When the next LTS line is pinned, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Node.js 26 |
| [`stop-using.md`](stop-using.md) | Removed, deprecated or unsafe — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Node.js code: open this slice **and** re-read the release notes and [deprecations](https://nodejs.org/api/deprecations.html) for the product's pinned line.
