# PWA 2026 — stop using

Use the linked rule before replacing any of these patterns.

- Lighthouse `--only-categories=pwa`. [Browser checks](../test-harness.md)
- Empty worker just to qualify for install, or one icon design for both purposes. [Manifest and install](../best-practices.md#2-web-app-manifest-and-install-criteria)
- Hashed worker filenames. [Worker lifecycle](../best-practices.md#4-service-worker-and-caching-strategies)
- `skipWaiting()` on every update. [Update flow](../best-practices.md#5-updates)
- Caching arbitrary requests. [Cache boundary](../best-practices.md#6-privacy-security-and-kill-switch)
- Install banners that interrupt the task. [Install promotion](../best-practices.md#3-installing)
- Background Sync as the only retry path. [Offline and storage](../best-practices.md#7-offline-and-storage)
- Push prompts on page load. [Push permission](../best-practices.md#8-push-notifications-and-badges)
- An App Store wrapper with no app-specific value. [Store rules](../best-practices.md#10-app-stores)
