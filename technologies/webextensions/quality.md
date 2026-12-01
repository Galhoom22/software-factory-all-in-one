# Browser extensions — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`webextensions-mv3/`](webextensions-mv3/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Extension shape |
|------|-----------------|
| Names reveal intent | Message types named for the action (`summarisePage`), not `msg` |
| Functions do one thing | One `onMessage` dispatcher that routes by message type, with validation at its top ([Messaging](https://developer.chrome.com/docs/extensions/develop/concepts/messaging)) |
| Trust boundaries are explicit | Pages are hostile, content scripts are less trusted, the service worker holds privileges ([Messaging](https://developer.chrome.com/docs/extensions/develop/concepts/messaging)) |
| State survives termination | State in storage, never only in service-worker globals ([Lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)) |
| Errors are part of the design | Rejected promises handled; a missing permission is a normal state |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Privileged work in the service worker; content scripts only read and change the page | Privileged APIs reachable straight from page-facing code |
| A typed message protocol shared by both sides | Free-form messages with `any` payloads |
| Optional permissions requested in context | Broad permissions requested at install |
| One code base built for Chrome, Firefox and Safari from one manifest strategy | Forked code bases per browser |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Keep the extension small; it runs inside people's browsers.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — permission list justified line by line, message senders validated, no remote code.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read [What's new](https://developer.chrome.com/docs/extensions/whats-new) and the store policies before each release.
