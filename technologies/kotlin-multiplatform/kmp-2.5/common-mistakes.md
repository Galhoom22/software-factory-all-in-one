# Kotlin Multiplatform 2.5 — common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Missing `actual` on one target | Compile failure ([expect/actual](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)) | Provide actual in every required platform set |
| Putting Compose resources in “logic” shared by native-UI apps | Forces Compose onto modules that only need logic ([structure](https://kotlinlang.org/docs/multiplatform/multiplatform-project-recommended-structure.html)) | Split `sharedLogic` vs `sharedUI` |
| Following 2.2-era advice to rename `android` to `androidTarget` | Moves new code onto the deprecated path | Use `android { }` with Google's plugin ([compatibility guide](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)) |
| Renaming the block without changing the plugin | The `android` block is not the one you expect | Change the plugin and the block together ([plugin](https://developer.android.com/kotlin/multiplatform/plugin)) |
| CI for iOS on an Intel Mac runner | The 2.5 compiler does not run there | Apple silicon runner |
| expect class without `-Xexpect-actual-classes` | Beta warning / friction | Prefer interfaces; or opt in deliberately |
| Assuming KMP means one shared UI | Scope creep | Default to native UI; ADR for Compose Multiplatform |
| Importing a JVM-only dependency in commonMain | Other targets cannot compile | Use `androidMain` for an Android-compatible variant or `jvmMain` for a configured JVM target. Verify each target separately |
| Checking only the Android build | Missing Apple integration can escape review | Compile and run each target and test the platform adapters |
| Updating Gradle, AGP or Xcode independently | Toolchain incompatibilities obscure app errors | Check the compatibility table and prove a clean build before migration |

See [starting or migrating](../best-practices.md#5-starting-or-migrating) for sources and tests, checked 2026-12-19.
