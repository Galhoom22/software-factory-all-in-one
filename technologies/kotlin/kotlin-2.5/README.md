# Kotlin 2.5 — version slice

**Language release and current stable:** Kotlin **2.5.0** (2026-12-02) — [What's new in 2.5](https://kotlinlang.org/docs/whatsnew25.html) · [Releases](https://kotlinlang.org/docs/releases.html)  
**Breaking changes:** [Compatibility guide for Kotlin 2.5](https://kotlinlang.org/docs/compatibility-guide-25.html)  
**Checked:** 2026-12-22  

**Also note:** the compiler now needs **JDK 17 or newer** to run, Intel Macs can no longer build Apple targets, and `-language-version` below 2.2 is gone. Next: 2.5.20 (planned March 2027) and 2.6.0 (planned June 2027). When 2.6 ships, add a `kotlin-2.6/` slice instead of editing this one in place. A product still pinned to 2.4 opens [`kotlin-2.4/`](../kotlin-2.4/README.md).

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Kotlin 2.5 |
| [`stop-using.md`](stop-using.md) | Legacy / ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Upgrading from 2.4

1. Move every build machine and CI image to JDK 17+. The compiler reports an error on older JDKs; `-Xallow-pre-17-runtime-jdk` silences it only until 2.5.20.
2. On the old Kotlin version, first move Gradle and AGP into the range that both versions support, and get a green build: from 2.4.20–2.4.21 that is Gradle 8.14–9.7.0 and AGP 8.8.2–9.3.1, from 2.4.0–2.4.10 Gradle 8.14–9.5.0 and AGP 8.8.2–9.1.0 ([version table](https://kotlinlang.org/docs/gradle-configure-project.html)). Go higher (up to 9.8.1 and 9.4.1) only after the Kotlin bump.
3. Read the compatibility guide against your code. Several 2.4 warnings are errors now (see [`stop-using.md`](stop-using.md)).
4. Bump Kotlin alone, in its own change, and handle the new unused-result warnings instead of switching the checker off.

## Agent rule

Before writing Kotlin: open this slice **and** re-check kotlinlang.org for the product’s pinned version. Product SRS/ADR owns the Kotlin, Gradle, JDK, and (for Android) AGP pins.
