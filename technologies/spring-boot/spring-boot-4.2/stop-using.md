# Spring Boot 4.2 — stop using these

Sources: [Actuator endpoints](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html), [Spring Security](https://docs.spring.io/spring-boot/reference/web/spring-security.html), [Structuring your code](https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html), [System requirements](https://docs.spring.io/spring-boot/system-requirements.html).

| Stop using | Use instead |
|------------|-------------|
| Java below 17 | Java 17+ (the product's LTS) |
| `management.endpoints.web.exposure.include=*` on a public application | Only the endpoints you need, secured |
| `show-values` other than `never` in production | The default sanitisation |
| The generated default user and password in production | A real security configuration |
| Classes in the default package | A root package for the application |
| Secrets in `application.properties` committed to the repository | Environment variables or a secret store |
