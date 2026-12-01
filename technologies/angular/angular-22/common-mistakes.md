# Angular 22 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Re-enabling zones by keeping `provideZoneChangeDetection` | Zone overhead and mixed change-detection behaviour | Remove it and `zone.js` after migrating code that uses `NgZone.onStable`, `onMicrotaskEmpty`, `onUnstable` or `isStable` ([Zoneless](https://angular.dev/guide/zoneless)) |
| Mutating plain fields and expecting the view to update without zones | Stale UI | Hold state in signals ([Signals](https://angular.dev/guide/signals)) |
| `@for` tracking by index for reorderable data | DOM nodes reused for the wrong items | Track a stable ID ([Control flow](https://angular.dev/guide/templates/control-flow)) |
| `bypassSecurityTrustHtml` on content from users | Cross-site scripting | Let Angular sanitise ([Security](https://angular.dev/best-practices/security)) |
| No CSP or Trusted Types | One injection bug becomes full XSS | Configure both (same page) |
| Heavy logic in templates | Slow, hard-to-test views | Move it to `computed()` or a service ([Style guide](https://angular.dev/style-guide)) |
| Skipping the update guide across majors | Broken builds and missed migrations | Run it for every major ([Update guide](https://angular.dev/update-guide)) |
