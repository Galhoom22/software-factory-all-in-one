# Flutter — best practices (modern baseline)

Defaults for agents writing **Flutter** apps under this pack, with the [`dart/`](../dart/README.md) pack. "Strongly recommend", "Recommend" and "Conditional" below are the Flutter team's own levels from the [Architecture recommendations](https://docs.flutter.dev/app-architecture/recommendations). Version notes live in [`flutter-3.50/`](flutter-3.50/README.md).

## 1. Architecture

- **Clearly defined data and UI layers** (strongly recommend): separation of concerns is the most important principle; the data layer holds most business logic.
- **Repositories** in the data layer (strongly recommend), as **abstract repository classes** so environments and tests can swap implementations (strongly recommend).
- **MVVM in the UI layer** — Views and ViewModels — with **no logic in widgets** beyond showing or hiding on a flag and widget-bound animation (strongly recommend).
- **Unidirectional data flow** (strongly recommend): data flows from the data layer to the UI; interactions go back to the data layer.
- **Immutable data models** (strongly recommend), generated with `freezed` or `built_value` when that helps (recommend).
- **Commands** to send user events from the UI to the data layer (recommend); `ChangeNotifier` and `Listenable` for widget updates (conditional — any state-management option works if applied consistently).
- A **domain layer** of use cases only when ViewModels repeat or overflow with logic (conditional); separate API and domain models in large apps (conditional).
- **Dependency injection** so nothing is globally accessible (strongly recommend; the team suggests the `provider` package), and **`go_router`** for navigation in most apps (recommend).
- Name classes for their architectural role: `HomeViewModel`, `HomeScreen`, `UserRepository`, `ClientApiService` (recommend).

## 2. Performance

Source: [Performance best practices](https://docs.flutter.dev/perf/best-practices).

- Keep `build()` cheap: no repeated costly work, because `build()` runs whenever ancestors rebuild; split large widgets by how they change, and call `setState()` as low in the tree as possible.
- Pass an unchanged subtree as the same child instance (the `TransitionBuilder` pattern) so a rebuild stops at it; do not override `operator ==` on widgets.
- Use `saveLayer()`, `Opacity` and clipping only when needed; apply opacity directly to an image instead of wrapping it.
- Build large lists and grids **lazily** with builder constructors, not `Column()` or `ListView()` with a concrete list of mostly off-screen children, and avoid intrinsic layout passes.
- Aim to build and display each frame in 16 ms; profile with the DevTools Performance view.

## 3. Accessibility

Source: [Accessibility](https://docs.flutter.dev/ui/accessibility).

- Test with TalkBack and VoiceOver; customise what assistive technologies announce with the `Semantics` widget ([Assistive technologies](https://docs.flutter.dev/ui/accessibility/assistive-technologies)).
- Contrast of at least **4.5:1** between text or controls and the background, tap targets of at least **48 × 48** logical pixels, and layouts that survive large text scales.

## 4. Testing

- Unit tests for every service, repository and ViewModel, widget tests for views, and tests of routing and dependency injection (strongly recommend); **fakes** over mocks (strongly recommend) ([Architecture recommendations](https://docs.flutter.dev/app-architecture/recommendations)).
- Many unit and widget tests, plus enough integration tests for the important flows ([Testing overview](https://docs.flutter.dev/testing/overview)).

## 5. Security and upgrades

- Stay on the current stable Flutter and keep dependencies current; if you pin dependency versions, check them for security updates and update the pins ([Security](https://docs.flutter.dev/security)).
- Read the [breaking changes](https://docs.flutter.dev/release/breaking-changes) list for every release you cross, and apply automated migrations with `dart fix`.

## 6. FlutterFire

Apply only to selected services. Sources in sections 6–7 checked **2026-12-19**. Record decisions in the product stack ADR and link test evidence from delivery tasks. Keep planning tools and release binaries outside the application dependencies.

### Decide support before estimating

Resolve the SDK and packages together with `flutter pub get`. Commit the application lockfile ([Dart guidance](https://dart.dev/tools/pub/glossary#lockfile)). Record the resolved versions and compare their plugin declarations with [Firebase setup and platform restrictions](https://firebase.google.com/docs/flutter/setup). Recheck on upgrade. A generated runner proves nothing about sign-in or push.

| Target | Initial decision for this plugin set | Evidence required |
|---|---|---|
| Android, iOS | Candidates for all four flows below | Signed builds on devices, provider configuration and notification delivery |
| Web | Candidate with browser-specific sign-in and push | Deployed origin, supported browser, worker and permission tests |
| macOS | Check each Apple plugin's release status and entitlements | Signed desktop build and real provider tests |
| Windows | Firebase limits this route to local development | Block production until a supported alternative passes equivalent tests |
| Linux | No Linux implementation in the plugins below | Block dependent features pending an approved alternative |

Check [core](https://pub.dev/packages/firebase_core/versions/5.2.0), [Auth](https://pub.dev/packages/firebase_auth/versions/7.1.0), [Firestore](https://pub.dev/packages/cloud_firestore/versions/7.2.0), [Google Sign-In](https://pub.dev/packages/google_sign_in/versions/7.2.0) and [Messaging](https://pub.dev/packages/firebase_messaging/versions/17.2.0) independently. The last two also omit Windows. If all targets require parity, keep the release blocked. Document any agreed reduction explicitly.

### Prove each flow

Run `flutterfire configure` per environment and repeat when adding platforms or services. Initialize Firebase with the matching options before accessing plugins. Assert the expected project ID in each test build. Keep privileged credentials off clients.

1. **Identity.** Enable anonymous and Google providers. Create guest data, [link the credential](https://firebase.google.com/docs/auth/flutter/anonymous-auth) to the current user and verify the UID and data survive restart. Test cancellation and an existing Google account collision. Preserve guest data until an explicit recovery decision. Never merge on email alone.
2. **Realtime data.** Scope [listeners](https://firebase.google.com/docs/firestore/query-data/listen) by user and bound queries. Cancel on disposal or account change and clear stale UI. Test reconnect, permission failure and switching users. In [Rules emulator tests](https://firebase.google.com/docs/firestore/security/test-rules-emulator), prove owner access succeeds and unauthenticated access, cross-user reads and writes, forged owners and [unexpected fields](https://firebase.google.com/docs/firestore/security/rules-fields) fail. Guests have a UID. Test their privileges separately.
3. **Profile media.** If inline Base64 PNG is required, strip metadata and re-encode to the agreed dimensions. Even 400 × 400 does not guarantee a fit. Padded [Base64](https://datatracker.ietf.org/doc/html/rfc4648#section-4) takes `4 × ceil(bytes / 3)` ASCII bytes. Set an encoded cap below the [1 MiB document limit](https://firebase.google.com/docs/firestore/quotas) allowing for names and other fields. Enforce type and cap in rules. Test at and above the cap and reject invalid images on a trusted path when validity matters. Use a separately protected photo document outside hot lists and [exempt unqueried strings from indexing](https://firebase.google.com/docs/firestore/best-practices). Agree a storage change before exceeding the budget.
4. **Push.** Test permission denial, [token rotation and invalidation](https://firebase.google.com/docs/cloud-messaging/manage-tokens), logout and a second user on the same device. Remove the old account binding. Exercise [foreground, background and terminated delivery](https://firebase.google.com/docs/cloud-messaging/flutter/receive), duplicate taps and authorization at the destination. On web verify the [VAPID key](https://firebase.google.com/docs/cloud-messaging/flutter/client), register `web/firebase-messaging-sw.js` and confirm the deployed worker URL returns JavaScript instead of the app shell.

## 7. UI and release evidence

- Verify [material_ui](https://pub.dev/packages/material_ui/versions/1.1.0) and [cupertino_icons](https://pub.dev/packages/cupertino_icons) against the selected SDK. Centralize dark theme colors and heading, body and numeric styles. Declare licensed [font assets and weights](https://docs.flutter.dev/cookbook/design/fonts). Test missing glyphs, large text and changing timer digits.
- For a radar or similar [CustomPainter](https://api.flutter.dev/flutter/rendering/CustomPainter-class.html), derive geometry from available size, test hit regions and provide accessible labels or a list equivalent. Test `shouldRepaint` with changed and unchanged inputs. Profile animation on a target device and compare golden images at multiple sizes.
- Enable [flutter_lints](https://pub.dev/packages/flutter_lints/versions/6.0.0), run `flutter analyze` and `flutter test` with SDK `flutter_test`, then run device and browser flows. Retain results by target and commit.
- For [Hosting](https://firebase.google.com/docs/hosting/test-preview-deploy), check the project and `firebase.json` public directory against the fresh web build. Use a preview with isolated test services. Verify reloads on deep links, sign-in and worker updates before promotion. Record the rollback version.
- For an [Android release](https://docs.flutter.dev/deployment/android), record source revision, build number, signer, checksum and clean-install smoke result. Treat an inherited APK as unverified until provenance and [signature](https://developer.android.com/tools/apksigner) match. Follow the [mobile release guide](../../07-judgment/mobile-release.md) for distribution.

## 8. Adaptive behavior

[Flutter guidance](https://docs.flutter.dev/ui/adaptive-responsive/general), checked 2026-12-19. Use `MediaQuery.sizeOf` for the app window and `LayoutBuilder` for constraints inside a panel. Choose breakpoints where content stops fitting. Test just below and above each breakpoint with large text. Resize during editing and verify selection, draft and scroll position survive. Include keyboard traversal and pointer input in [adaptive tests](https://docs.flutter.dev/ui/adaptive-responsive/best-practices).

Run a [device integration test](https://docs.flutter.dev/testing/integration-tests) that leaves the screen while a request is pending. Complete it after navigation and assert that no stale dialog opens.
