# Manifest V3 — version slice

**Format:** Manifest V3 — [What is MV3](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)  
**Manifest V2 status:** disabled for all Chrome users since Chrome 138 (2025-07-24); all remaining MV2 extensions removed from the Chrome Web Store on 2026-08-31 — [timeline](https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline)  
**Recent platform changes read:** through Chrome 153 — [What's new](https://developer.chrome.com/docs/extensions/whats-new)  
**Checked:** 2026-12-01

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these in MV3 extensions |
| [`stop-using.md`](stop-using.md) | MV2-era and unsafe patterns — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing extension code: open this slice **and** re-read What's new for Chrome and the MDN browser-support notes for the APIs you use. The product SRS/ADR owns which browsers and stores the extension targets.
