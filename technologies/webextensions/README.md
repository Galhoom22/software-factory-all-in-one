# Browser extensions (WebExtensions) — technology pack

**Pinned slice for new work in this pack:** **Manifest V3**, the only format the Chrome Web Store still distributes: all remaining Manifest V2 extensions were removed from it on 2026-08-31 ([MV2 deprecation timeline](https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline)). Firefox and Safari also run MV3 extensions, with differences this pack records ([MDN: Build a cross-browser extension](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Build_a_cross_browser_extension)). Docs checked **2026-12-01**; store checklists **2026-12-05** (Chrome extension changes through Chrome 153 — [What's new](https://developer.chrome.com/docs/extensions/whats-new)).  
**Official home:** [Chrome extensions](https://developer.chrome.com/docs/extensions) · [MDN WebExtensions](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions) · [Safari web extensions](https://developer.apple.com/documentation/safariservices/safari-web-extensions) · [Chrome Web Store program policies](https://developer.chrome.com/docs/webstore/program-policies/policies)

**Context7:** not connected in the session that created this pack; resolve "Chrome extensions" / "WebExtensions" on first use and record the IDs upstream.

## When to open this pack

- Building or reviewing a **browser extension** for Chrome and other Chromium browsers, Firefox or Safari, with the [`typescript/`](../typescript/README.md) or [`javascript/`](../javascript/README.md) pack.
- Designing permissions, the background service worker, content scripts and messaging.
- Preparing a store submission (Chrome Web Store, Firefox add-ons, App Store for Safari).

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated Chrome, MDN and Apple URLs (dated) |
| [`best-practices.md`](best-practices.md) | MV3 architecture, security, cross-browser and store defaults |
| [`store-submission.md`](store-submission.md) | Per-store submission checklists (Chrome, Firefox AMO, Edge, Safari) |
| [`test-harness.md`](test-harness.md) | MV3 automated harness (Playwright/Puppeteer load unpacked, Firefox web-ext, SW flakiness) |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in extension form |
| [`webextensions-mv3/`](webextensions-mv3/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- A Safari web extension ships inside a macOS, iOS or visionOS app, packaged with Xcode and distributed through App Store Connect ([Safari web extensions](https://developer.apple.com/documentation/safariservices/safari-web-extensions)); pair this pack with [`swiftui/`](../swiftui/README.md) for that delivery.
- Each store has its own review and data policy; the extension's privacy policy and permission list are product documents.

## Related

- Language: [`typescript/`](../typescript/README.md), [`javascript/`](../javascript/README.md)
- Web security red lines: the product's `SECURITY.md` and [`code-quality/secure-coding/`](../../code-quality/secure-coding/README.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
