# Spring Boot 4.2 — use these

| Prefer | Why / source |
|--------|--------------|
| Java 25 LTS within Boot's 17–27 range | Supported runtime ([System requirements](https://docs.spring.io/spring-boot/system-requirements.html), [`java/`](../../java/README.md)) |
| `spring.threads.virtual.enabled=true` on Java 21+ | Virtual-thread executor and scheduler ([Task execution](https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html)) |
| Typed `@ConfigurationProperties` and environment-provided secrets | Externalised, validated configuration ([External config](https://docs.spring.io/spring-boot/reference/features/external-config.html)) |
| Actuator with only `health` (and what you need) exposed, secured | Safe defaults ([Actuator](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)) |
| Spring Modulith for domain boundaries | Enforced structure ([Structuring your code](https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html)) |
| Test slices and Testcontainers | Focused, realistic tests ([Testing](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html)) |
