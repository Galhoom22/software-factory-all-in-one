# {{STACK}} — technology pack (template)

Copy this folder to `technologies/<slug>/`, rename `slug-version/` to `<slug>-<exact line>` and point the three `slug-version/` links below at the new name, replace placeholders, and pin the current stable line from the **official** vendor site (re-verify today — do not trust memory).

**Pinned slice:** `{{VERSION}}`  
**Official home:** {{OFFICIAL_DOCS_URL}}

## Required files (every pack)

| File | Must answer |
|------|-------------|
| `README.md` | Pin, when to open, links to slices |
| [`official-refs.md`](official-refs.md) | Dated official URLs only |
| [`best-practices.md`](best-practices.md) | Modern defaults for this stack |
| [`quality.md`](quality.md) | How Clean Code + architecture + patterns apply **here** |
| [`<slug>-<version>/use-these.md`](slug-version/use-these.md) | Prefer these (current line) |
| [`<slug>-<version>/stop-using.md`](slug-version/stop-using.md) | Deprecated / legacy — ban in new code |
| [`<slug>-<version>/common-mistakes.md`](slug-version/common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing code in this stack: read this pack **and** re-check official docs / Context7 for the pinned line (automatic — owner need not ask). Product SRS still owns the product’s version pin.

When you fill this pack, every rule, default and mistake cites the official page it came from, read this session, for the pinned line (SF-37, [`CONTRIBUTING.md`](../../CONTRIBUTING.md#sources-and-evidence-sf-37)). If no current official page confirms a claim, leave it out.
