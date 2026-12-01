# Angular 22 — stop using these

Sources: [Style guide](https://angular.dev/style-guide), [Zoneless](https://angular.dev/guide/zoneless), [Security](https://angular.dev/best-practices/security), [Control flow](https://angular.dev/guide/templates/control-flow).

| Stop using | Use instead |
|------------|-------------|
| `provideZoneChangeDetection` and `zone.js` in new apps | The zoneless default |
| `ngClass` / `ngStyle` | `class` / `style` bindings, assigning a new object on change because in-place mutation is not detected ([Binding](https://angular.dev/guide/templates/binding)) |
| Constructor-parameter injection in new code | `inject()` |
| Event handlers named for the trigger (`onClick`) | Names for what they do (`saveOrder`) |
| Templates built by concatenating user input | Template bindings, which Angular sanitises |
| `bypassSecurityTrust…` on user-controlled values | Angular's sanitisation; for resource URLs, which Angular cannot sanitise, validate against an allowlist before trusting ([Security](https://angular.dev/best-practices/security)) |
| Direct DOM writes through `document` or `ElementRef` | Template bindings and Angular APIs |
| `@for` without a meaningful `track` | `track item.id` |
