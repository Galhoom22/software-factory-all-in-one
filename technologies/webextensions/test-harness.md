# Browser extensions — MV3 test harness

Automated and semi-automated ways to load and exercise a **Manifest V3** extension before store upload. Complements [`store-submission.md`](store-submission.md) (human/store checklists) and [`quality.md`](quality.md) (code bar).

**Pinned slice:** Manifest V3 (see pack README). Docs checked **2026-12-05**.

**Official / tooling:** [Chrome — Testing](https://developer.chrome.com/docs/extensions/get-started/tutorial/debug) · [Playwright — Chrome extensions](https://playwright.dev/docs/chrome-extensions) · [Puppeteer — extensions](https://pptr.dev/guides/chrome-extensions) · [web-ext](https://extensionworkshop.com/documentation/develop/getting-started-with-web-ext/) · [Service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)

---

## 1. What to automate

| Layer | Goal |
|-------|------|
| **Load unpacked** | Extension installs from build output without a store package |
| **Smoke UI** | Popup / options / side panel open; critical user path clicks |
| **Messaging** | Content script ↔ service worker round-trip with validation |
| **Permissions** | Optional permissions prompts behave; no surprise hosts |
| **Regression** | One CI job on PR for the happy path; deeper suite nightly if needed |

Do **not** replace store review or [`store-submission.md`](store-submission.md) checklists with green CI alone.

---

## 2. Chromium — Playwright or Puppeteer (load unpacked)

- Build the extension to a **dist directory** (no `key` secrets in CI artifacts).
- Playwright: launch a persistent context with `channel: 'chromium'` and the flags `--disable-extensions-except` and `--load-extension` pointing at that directory; use the bundled Chromium, because Chrome and Edge themselves no longer accept these flags ([Chrome extensions](https://playwright.dev/docs/chrome-extensions)). Puppeteer: pass the directory in the `enableExtensions` launch option ([extensions guide](https://pptr.dev/guides/chrome-extensions)).
- Resolve the generated extension id when the test needs `chrome-extension://` URLs.
- Prefer **headed** locally for flaky SW issues; in CI the `chromium` channel runs extensions headless.
- Mock or stub network the extension calls; never hit production with real accounts.

---

## 3. Firefox — web-ext

- Use [`web-ext`](https://extensionworkshop.com/documentation/develop/getting-started-with-web-ext/) `run` / `lint` against the same source or build tree.
- `web-ext lint` catches many manifest and API mistakes before AMO.
- Prefer one Firefox smoke in CI when the product claims Firefox support; do not assume Chromium green means Gecko green.

---

## 4. Service worker flakiness (MV3)

Chrome stops the background **service worker** after idle and under time limits ([lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)). Tests that assume a forever-alive background page will flake.

| Do | Do not |
|----|--------|
| Await the worker via extension APIs / Playwright’s service-worker helpers after load | Sleep fixed seconds and hope |
| Persist state under test in `storage`; re-read after a forced stop | Rely on in-memory globals across “wakeups” |
| Trigger the event under test (message, alarm, user action) to wake the worker | Keepalive hacks that only exist for tests |
| Isolate tests so one hung worker does not poison the suite | Share one browser context for unrelated cases without reset |

---

## 5. CI sketch

- [ ] Build extension → load unpacked in Playwright/Puppeteer → one critical path.
- [ ] `web-ext lint` (and optional `web-ext run` smoke) when Firefox is in scope.
- [ ] Fail on console errors the product treats as bugs; allowlist only with a comment.
- [ ] No real user data, store secrets, or production API keys in the harness.
- [ ] Artifact: trace / video on failure (same discipline as [`playwright-e2e.md`](../../07-judgment/playwright-e2e.md)).

---

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Testing only the options page in a normal tab | Load as an extension; exercise SW messaging |
| Ignoring SW termination | Explicit wake + storage round-trip |
| Chromium-only CI while claiming Firefox | Add web-ext lint / smoke |
| Packaged zip as the only test input | Also test the unpacked build CI produces |
| Harness that needs a developer’s unpacked profile | Deterministic dist path in the job |

---

## Related

- [`store-submission.md`](store-submission.md) · [`best-practices.md`](best-practices.md) · [`webextensions-mv3/`](webextensions-mv3/README.md)
- Judgment: [`playwright-e2e.md`](../../07-judgment/playwright-e2e.md) · [`verification-engineering.md`](../../07-judgment/verification-engineering.md)
