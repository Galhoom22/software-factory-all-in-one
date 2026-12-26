# PWA — quality

How Clean Code applies to PWAs ([`../../07-judgment/code-quality.md`](../../07-judgment/code-quality.md)). Rules and citations live in [`best-practices.md`](best-practices.md); verification steps live in [`test-harness.md`](test-harness.md).

## 1. Clean Code in PWAs

| Principle | In a PWA |
|-----------|----------|
| Names reveal intent | Use names like `app-static-v3`. [Cache versioning](best-practices.md#4-service-worker-and-caching-strategies) |
| Functions do one thing | Separate install precaching, activate cleanup, and fetch routing into small helpers |
| Explicit trust boundaries | [Validate incoming data](best-practices.md#6-privacy-security-and-kill-switch) |
| State survives sleep | [Persist worker state](best-practices.md#4-service-worker-and-caching-strategies) |
| Errors fail clearly | Check [storage failures](best-practices.md#7-offline-and-storage) and [push failures](best-practices.md#8-push-notifications-and-badges) |
| Smallest complete scope | Keep interception within the [cache boundary](best-practices.md#6-privacy-security-and-kill-switch) |

## 2. Pass/fail checks before saying "done"

Check each applicable row against its rule and record evidence from [`test-harness.md`](test-harness.md).

| Check | Evidence |
|-------|----------|
| Manifest, icons, localization | Inspect the manifest and decoded icons from each install entry point. [§ 2](best-practices.md#2-web-app-manifest-and-install-criteria) |
| Install UI | Try each supported install path and the instructions fallback. [§ 3](best-practices.md#3-installing) |
| Worker and caching | Inspect the served URL, response headers, registration options, scope, and cache entries. [§ 4](best-practices.md#4-service-worker-and-caching-strategies) |
| Updates | Exercise a release change with drafts and two open tabs. [§ 5](best-practices.md#5-updates) |
| Privacy and recovery | Test sign-out and the emergency replacement in staging. [§ 6](best-practices.md#6-privacy-security-and-kill-switch) |
| Offline storage | Exercise the fallback and storage failure handling. [§ 7](best-practices.md#7-offline-and-storage) |
| Push and OS features | Test supported paths and the core task with integrations unavailable. [§§ 8–9](best-practices.md#8-push-notifications-and-badges) |
| Store builds | Verify domain ownership with the distributed Android build or check the rebuilt Windows package. [§ 10](best-practices.md#10-app-stores) |
| Layout and accessibility | Measure targets and check fonts, safe areas, and both color schemes. [§ 11](best-practices.md#11-app-look-and-feel) |
| Next.js | Inspect the served manifest and worker headers. If enabled, test retry after reconnection. [§ 12](best-practices.md#12-nextjs-app-router) |
