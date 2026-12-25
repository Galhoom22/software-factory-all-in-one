# .NET MAUI 10 — version slice

**Release line:** .NET MAUI on **.NET 10**, supported until **2027-05-11** ([MAUI policy](https://dotnet.microsoft.com/en-us/platform/support/policy/maui)) — [What's new](https://learn.microsoft.com/en-us/dotnet/maui/whats-new/dotnet-10?view=net-maui-10.0)  
**Docs:** [Deployment](https://learn.microsoft.com/en-us/dotnet/maui/deployment/?view=net-maui-10.0) · platform publish CLI pages under `view=net-maui-10.0`  
**Checked:** 2026-12-05

When a new major .NET / MAUI line becomes the product default, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on MAUI 10 |
| [`stop-using.md`](stop-using.md) | Legacy / unsafe — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing or publishing MAUI code: open this slice **and** re-check Microsoft Learn for `net-maui-10.0`. The product SRS/ADR owns the TFM and store pins.
