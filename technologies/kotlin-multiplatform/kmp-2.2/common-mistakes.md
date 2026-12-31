# Kotlin Multiplatform 2.2 — common mistakes

Everything in [`../kmp-2.5/common-mistakes.md`](../kmp-2.5/common-mistakes.md) holds here too, except the rows on the Android target and on Intel Mac runners.

| Mistake | What goes wrong | Fix |
|---------|-----------------|------------|
| Still using `android` target name on 2.2+ | Unresolved / removed API | Migrate to `androidTarget` |
