#!/bin/sh
# Copy to: <backend-repo>/docker/entrypoint.sh   (when a Compose service mounts the code over the image)
# Compose mounts the code, but the packages sit in a volume that outlives a rebuild. New code on old
# packages fails like a bug in the code, so nothing starts on them except the tools that repair them.
#
# In the Dockerfile, right after the packages are installed:
#   RUN cp composer.lock vendor/installed-from.lock
# and in the final stage:
#   COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
#   ENTRYPOINT ["sh", "/usr/local/bin/entrypoint.sh"]
#
# Laravel on the official PHP image. Swap the command, the lock file and the last line for your stack's.
set -eu

command="${1:-}"
repair=no # php artisan, php-fpm, a queue worker, a supervisor, a bare option for php
case "${command##*/}" in # /bin/sh is sh
  sh | bash) [ "$#" -gt 1 ] || repair=yes ;; # an open shell repairs; "sh -c …" and "sh start.sh" run something
  composer)
    for word in "$@"; do
      case "$word" in
        "$command" | -*) ;; # global options come before the command
        install | update | require | remove) repair=packages; break ;;
        *) break ;; # "composer run" runs a script
      esac
    done
    [ "$#" -gt 2 ] || [ "${2:-}" != --version ] || repair=yes
    ;;
esac
if [ "$repair" = no ] && ! cmp -s composer.lock vendor/installed-from.lock; then
  echo "The packages in vendor/ were not installed from this composer.lock." >&2
  echo "Renew them: your usual \"docker compose … up -d\" with --build --force-recreate -V added. A named volume stays as it is under -V: there run \"docker compose … run --rm --user root <service> composer install\" instead." >&2
  exit 1
fi

if [ "$repair" = packages ]; then
  docker-php-entrypoint "$@"
  case " $* " in
    *" --dry-run "* | *" --download-only "* | *" --no-install "* | *" --no-update "* | *" --help "* | *" -h "* | *" --version "* | *" -V "* | *" -d"* | *" --working-dir"*) ;; # these leave vendor/ here as it was
    *)
      # Composer can be told to read another composer.json or to install elsewhere; then vendor/ here is as old as before.
      case "${COMPOSER:-composer.json}" in
        composer.json | ./composer.json) [ "$("$command" config --absolute vendor-dir 2> /dev/null)" != "$(pwd -P)/vendor" ] || cp composer.lock vendor/installed-from.lock ;;
      esac
      ;;
  esac
  exit
fi

exec docker-php-entrypoint "$@"
