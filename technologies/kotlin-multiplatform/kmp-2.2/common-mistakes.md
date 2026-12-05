# Kotlin Multiplatform 2.2 — common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Missing `actual` on one target | Compile failure ([expect/actual](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-expect-actual.html)) | Provide actual in every required platform set |
| Putting Compose resources in “logic” shared by native-UI apps | Forces Compose onto modules that only need logic ([structure](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-project-recommended-structure.html)) | Split `sharedLogic` vs `sharedUI` |
| Still using `android` target name on 2.2+ | Unresolved / removed API | Migrate to `androidTarget` |
| expect class without `-Xexpect-actual-classes` | Beta warning / friction | Prefer interfaces; or opt in deliberately |
| Assuming KMP means one shared UI | Scope creep | Default to native UI; ADR for Compose Multiplatform |
