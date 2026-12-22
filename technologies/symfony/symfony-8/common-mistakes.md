# Symfony 8 — common mistakes

## Setup

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| PHP 8.3 on Symfony 8.2 | Install/runtime failures | PHP 8.4+ |
| Unwritable `var/cache` / `var/log` | 500s | Fix permissions per docs |
| Skipping `composer install` on clone | Missing vendor | Install + configure `.env` |
| Using `--version=next` / beta in prod | Unstable | Pin `8.2.*` or LTS `7.4.*` |

## App

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Creating an App bundle | Unnecessary complexity | Namespaces under `App\` |
| Business logic in controllers | Hard to test/reuse | Extract services |
| Forgetting Flex recipes / `symfony.lock` | Manual setup drift | Commit lock; use Flex |
| Generating URLs in smoke tests only | Miss broken public URLs | Hard-code URLs in functional tests (BP) |

## Upgrading from 8.1 to 8.2 ([upgrade guide](https://github.com/symfony/symfony/blob/8.2/UPGRADE-8.2.md))

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Relying on an exception for a bad URL parameter in production | With debug off, a URL that breaks its route requirements is now generated instead of throwing | Set `router.strict_requirements: true`, or validate first |
| Expecting HttpClient to follow a redirect from `https` to `http` | The redirect response comes back unfollowed | Treat it as a finding; request the new URL only on purpose |
| Behaviour switches read from env vars at run time (`framework.test`, `disallow_search_engine_index`, asset server) | They are read when the container is built, so changing the variable later does nothing | Rebuild the container after changing them |
| A `void` controller that forgot its response | It now returns an empty 204 instead of an error | Declare `Response` and return it |
| Assuming an autowired callable builds its service at injection | The service is created on the first call | `lazy: false` when construction must happen early |

## Architecture

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Mixing Laravel habits (Facades, etc.) | Wrong APIs | Follow Symfony DI + docs |
| Silent framework switch from Laravel | Breaks product stack | ADR |

## Agent habits

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Following Symfony 5/6 tutorials on 8.2 | Deprecated patterns | `doc/current` only |
| Assuming LTS is always “best” | Misses 8.2 features | Choose stable vs LTS deliberately |

---
