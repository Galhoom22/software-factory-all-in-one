# Kotlin Multiplatform 2.2 — common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Missing `actual` on one target | Compile failure ([expect/actual](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html)) | Provide actual in every required platform set |
| Putting Compose resources in “logic” shared by native-UI apps | Forces Compose onto modules that only need logic ([structure](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-project-recommended-structure.html)) | Split `sharedLogic` vs `sharedUI` |
| Still using `android` target name on 2.2+ | Unresolved / removed API | Migrate to `androidTarget` |
| expect class without `-Xexpect-actual-classes` | Beta warning / friction | Prefer interfaces; or opt in deliberately |
| Assuming KMP means one shared UI | Scope creep | Default to native UI; ADR for Compose Multiplatform |
| Importing a JVM-only dependency in commonMain | Other targets cannot compile | Use `androidMain` for an Android-compatible variant or `jvmMain` for a configured JVM target. Verify each target separately |
| Checking only the Android build | Missing Apple integration can escape review | Compile and run each target and test the platform adapters |
| Updating Gradle, AGP or Xcode independently | Toolchain incompatibilities obscure app errors | Check the compatibility table and prove a clean build before migration |

See [starting or migrating](../best-practices.md#5-starting-or-migrating) for sources and tests, checked 2026-12-19.
