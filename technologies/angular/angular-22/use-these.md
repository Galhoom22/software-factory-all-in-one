# Angular 22 — use these

| Prefer | Why / source |
|--------|--------------|
| Signals and `computed()` | Lazy, memoised derived state ([Signals](https://angular.dev/guide/signals)) |
| Zoneless change detection (default since v21) | No `zone.js` ([Zoneless](https://angular.dev/guide/zoneless)) |
| `@if` / `@else` / `@for` with `track` | Built-in control flow with minimal DOM work ([Control flow](https://angular.dev/guide/templates/control-flow)) |
| Signal Forms | Type-safe, signal-based forms ([Signal Forms](https://angular.dev/guide/forms/signals/overview)) |
| `inject()` | Preferred over constructor parameters ([Style guide](https://angular.dev/style-guide)) |
| `class` and `style` bindings | Preferred over `ngClass` / `ngStyle` (same page) |
| Content Security Policy and Trusted Types | Extra XSS defence ([Security](https://angular.dev/best-practices/security)) |
