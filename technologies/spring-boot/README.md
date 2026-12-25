# Spring Boot — technology pack

**Pinned slice for new work in this pack:** **Spring Boot 4.2** (current **4.2.1** — [Spring Boot releases API](https://api.spring.io/projects/spring-boot/releases), [Maven Central](https://repo1.maven.org/maven2/org/springframework/boot/spring-boot/maven-metadata.xml)). It requires **Java 17 or later**, works up to Java 27, and needs Spring Framework 7.1.0 or above ([System requirements](https://docs.spring.io/spring-boot/system-requirements.html)). Docs checked **2026-12-01**.  
**Official home:** [Spring Boot reference](https://docs.spring.io/spring-boot/) · [Actuator endpoints](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html) · [Externalized configuration](https://docs.spring.io/spring-boot/reference/features/external-config.html) · [Spring Security in Boot](https://docs.spring.io/spring-boot/reference/web/spring-security.html) · [Testing](https://docs.spring.io/spring-boot/reference/testing/index.html)

**Context7:** not connected in the session that created this pack; resolve "Spring Boot" on first use and record the ID upstream.

## When to open this pack

- Building or reviewing a **Spring Boot** service, with the [`java/`](../java/README.md) or [`kotlin/`](../kotlin/README.md) pack.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated docs.spring.io URLs (dated) |
| [`best-practices.md`](best-practices.md) | Structure, configuration, Actuator, security and threading defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Spring form |
| [`spring-boot-4.2/`](spring-boot-4.2/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Run the product on the Java LTS from the [`java/`](../java/README.md) pack (Java 25) inside Spring Boot's supported range.
- Free support ends on 2027-12-31 for 4.2, 2027-07-31 for 4.1 and 2026-12-31 for 4.0; it ended on 2026-06-30 for 3.5 ([generations API](https://api.spring.io/projects/spring-boot/generations), checked 2026-12-25). A product on 4.0 or older records its upgrade plan in an ADR.

## Related

- Language: [`java/`](../java/README.md), [`kotlin/`](../kotlin/README.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
