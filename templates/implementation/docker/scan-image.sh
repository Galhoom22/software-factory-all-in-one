#!/bin/sh
# Copy to: <backend-repo>/docker/scan-image.sh   (CI job `docker-image` runs it on the runner, after the build)
# usage: docker save app:ci | sh docker/scan-image.sh     (needs gitleaks on PATH)
# Docker 25 or newer has to save the image: https://docs.docker.com/engine/release-notes/25.0/ (checked 2026-12-25).
# Whoever can pull an image can read all of it. This looks where smoke-image.sh, which runs inside as the runtime user,
# cannot: into every layer, with the files that a later one deletes, into the home folder of root, and into the
# variables, build arguments, labels and commands. The libraries of the operating system and installed packages are left
# out: they bring public certificates and examples of their own. A false alarm of the scanner ends with "gitleaks:allow" on
# its line, in the code where a review sees it.
set -eu

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/image" "$work/parts"
tar -xf - -C "$work/image"

layers=0
for blob in "$work"/image/blobs/sha256/*; do
  part="$work/parts/$(basename "$blob")"
  gzip -cdf "$blob" > "$part" # -f passes on what is not compressed
  if [ "$(head -c 1 "$part" | tr -d '\0')" = "{" ]; then # the settings of the image: variables, arguments, commands
    mv "$part" "$part.json"
    continue
  fi
  # A layer that cannot be opened (another compression) must not count as clean.
  tar -tf - < "$part" > "$part.names" 2> /dev/null || { echo "scan-image: a layer cannot be read: $(basename "$blob")" >&2; exit 1; }
  mv "$part" "$part.tar"
  mv "$part.names" "$part.tar.names"
  layers=$((layers + 1))
done
[ "$layers" -gt 0 ] || { echo "scan-image: no layer found; is this what \"docker save\" writes?" >&2; exit 1; }

system='(usr/)?lib[^/]*/|usr/(local/)?include/|usr/src/php\.tar\.xz(!|$)|var/cache/apk/'
packages='([^/!]+/)*(vendor|node_modules)/'

# By name, because a short password has nothing that a scanner could recognise. The same names as in smoke-image.sh.
files='\.env|\.env\.[^/!]*|auth\.json|\.npmrc|\.netrc|\.pgpass|\.git-credentials|[^/!]*\.(p8|p12|pfx|ppk|jks|keystore)|id_(rsa|dsa|ecdsa|ed25519)'
secrets=$(cat "$work"/parts/*.names | sed 's|^\./||' \
  | grep -Ei "(^|/)($files|[^/]*\.(pem|key))$" \
  | grep -Ev "(^|/)\.env\.example$|^$packages|^($system).*\.(pem|key)$|^(etc/(pki|ssl[^/]*)|usr/share|usr/local/(lib|share))/.*\.pem$" | sort -u || true)
if [ -n "$secrets" ]; then
  echo "scan-image: these are in a layer of the image, even if a later one deletes them: $secrets" >&2
  exit 1
fi

# Variables and build arguments by name as well, for the same reason, and an address with a password in it. The commands
# of a RUN are left to the scanner. Only the name is shown. PROXY_PASS with an address is a setting of nginx, PWD and OLDPWD
# are folders, and a BYPASS or a COMPASS is no password: an "_" behind such a name takes it out of the search.
name='([A-Z0-9_][A-Z0-9_.-]*)?(TOKEN|SECRET|PASSWORD|PASSWD|PASSPHRASE|CREDENTIALS?|(API|ACCESS|PRIVATE|SECRET|SIGNING|ENCRYPTION|APP|LICENSE)[-_.]?KEY|SECRET_KEY_BASE|PASS|PWD)'
login='[A-Z0-9_.-]*(BASIC|HTTP|PROXY|REGISTRY|SMTP|FTP|ADMIN)[-_.]?AUTH=[^":/ {[]+:[^"/ ]|NEO4J_AUTH=[^"/ ]+/[^" ]'
harmless='s/(PROXY_PASS)=(https?:)/\1_=\2/g; s/(BYPASS|COMPASS|TRESPASS|MULTIPASS)=/\1_=/Ig; s/(^|[^A-Za-z0-9_.-])((OLD)?PWD)=/\1\2_=/g'
# Without quotes inside of quotes, and without the spaces that JSON may have around its signs. "${NAME:-value}" holds a value.
cat "$work"/parts/*.json | tr '\t\r\n' '   ' | sed -E 's@"/bin/sh -c #\(nop\) +@"@g; s/\\\\//g; s/\\"//g; s/" *([:,]) *(["[{])/"\1\2/g; s/([[{]) +"/\1"/g; s/" +([]}])/"\1/g; s/\$\{[A-Za-z0-9_]+:?[-=]([^}"]*)\}/\1/g' > "$work/settings"
# A line for the shell may start with a variable as well, and what that reads when it runs ("NEO4J_AUTH=neo4j/$PASSWORD app") is
# no secret. In the variables of the image the same text would be the value itself, and so it is between single quotes.
reads='s/("-[a-z]*c"|"CMD-SHELL"),"([A-Za-z0-9_]+)=([^":/ '"'"']*[:/])?\$[A-Za-z_{(]/\1,"\2_=/g'
variables=$(sed -E "$harmless; $reads; s# /[a-z/]*sh [^\"]*\"#\"#g" "$work/settings" \
  | grep -oiE "\"$name=[^\"]|\"((ENV|ARG) ([^\"]* )?|(RUN )?\|[0-9]+ ([^\"]* )?)?($name=[^\" ]|$login|[A-Z0-9_]+=[a-z][a-z0-9+.-]*://[^/:@\" ]*:[^/@\" ]+@)" \
  | sed -E 's/^"?(.* )?([A-Za-z0-9_.-]+)=.*$/\2/; s/(PASS|PWD)_$/\1/' | sort -u || true)
if [ -n "$variables" ]; then
  echo "scan-image: these variables or build arguments hold a value that everyone who pulls the image can read: $variables" >&2
  exit 1
fi

# The same names among the labels, and as an option or a variable of the command that starts the image or checks its health.
# What is read when it runs is no secret here ("$DB_PASSWORD", a file), and neither is a switch such as --no-password. Only
# the labels themselves are read: the record of a build, which many images carry, has fields such as "git.authtokensecret".
labels=$(grep -oE '"Labels":\{("[^"]*":"[^"]*",?)*\}' "$work/settings" \
  | sed -E 's/":"(true|false|yes|no|none|null|[01])"/":""/Ig; s/"([^"]*(BYPASS|COMPASS|TRESPASS|MULTIPASS))":/"\1_":/Ig' \
  | grep -oiE "\"$name\":\"[^\"]" | sed -E 's/^"([^"]*)".*$/\1/' | sort -u || true)
commands=$(grep -oE '"(Cmd|Entrypoint|Test|OnBuild)":\[("[^"]*",?)*\]|"created_by":"(CMD|ENTRYPOINT|HEALTHCHECK|ONBUILD|LABEL) [^"]*"' "$work/settings" \
  | sed -E "s/(AUTH=[^:/ '\"]*[:/])[$][A-Za-z_{(][^$ '\"]*/\1/Ig; s/([= ]')[$]/\1x/g" \
  | sed -E "s/\",\"/ /g; s/''//g; s/='/=/g; s/['\"]/ /g; $harmless" \
  | sed -E 's/--?([a-z-]*(bypass|compass|trespass|multipass)|(no|allow|disable|enable|skip|use|without|require|ask)-[a-z-]+)//Ig; s/( -pass) +(file|env|fd):/\1 $/Ig; s/([= ])(true|false|yes|no|none|null|[01])([] ]|$)/\1\3/Ig' \
  | grep -oiE "(^|[^A-Z0-9_.-])(-*$name=|--?$name +)[^] \$\`/.{<-]|(^|[^A-Z0-9_.-])($login)" \
  | sed -E 's/^[^A-Za-z0-9_.-]//; s/[= ].*$//' | sort -u || true)
shown=$(printf '%s\n' "$labels" "$commands" | sort -u | grep . || true)
if [ -n "$shown" ]; then
  echo "scan-image: these labels or options of a command hold a value that everyone who pulls the image can read: $shown" >&2
  exit 1
fi

# gitleaks opens an archive by the ending of its name and passes over any other without a word. So the same archives are put
# beside the layer once more, under an ending that it knows. An archive inside one of these needs an ending of its own that
# it knows. The end of this script names those that stayed closed, but for the libraries in a JAR or a WAR. An archive whose
# name does not say what it is stays closed as well.
renamed='s/\.(jar|war|ear|aar|apk|aab|ipa|whl|egg|nupkg)$/&.zip/I; s/\.tgz$/&.tar.gz/I; s/\.(tbz2?|tb2)$/&.tar.bz2/I; s/\.txz$/&.tar.xz/I'
for layer in "$work"/parts/*.tar; do
  grep -Ei '\.(jar|war|ear|aar|apk|aab|ipa|whl|egg|nupkg|tgz|tbz2?|tb2|txz)$' "$layer.names" 2> /dev/null | grep -Ev "^(\./)?($system|$packages)" > "$work/archives" || continue
  # A second name of a file (a hard link) is empty in a layer, so the name that has the content is needed as well.
  { cat "$work/archives"; LC_ALL='' LC_MESSAGES=C tar -tvf - < "$layer" | sed -nE 's/^h([^ ]+ +){5}//p' | grep -Ev "^(\./)?($system|$packages)" \
    | sed -nE 's/^.*\.(jar|war|ear|aar|apk|aab|ipa|whl|egg|nupkg|tgz|tbz2?|tb2|txz) link to //Ip'; } | sort -u > "$work/wanted"
  mkdir "$work/open"
  # The names come from the image: without --verbatim-files-from, tar would take one like "--to-command=….jar" for an option.
  tar -xf "$layer" -C "$work/open" --verbatim-files-from -T "$work/wanted" || { echo "scan-image: the archives of a layer cannot be read: $(basename "$layer" .tar)" >&2; exit 1; }
  find "$work/open" -type f | while IFS= read -r file; do
    chmod u+r "$file"
    known=$(printf '%s\n' "$file" | sed -E "$renamed")
    [ "$known" = "$file" ] || mv "$file" "$known" # mv stops at a file that keeps its name
  done
  tar --hard-dereference -cf "${layer%.tar}.archives.tar" -C "$work/open" . # else a second name would be empty here too
  rm -rf "$work/open"
done

# By content. GPG_KEYS is how the official PHP and Python images name the public keys of their releases, and jdk.tls.keyLimits
# is a setting in the java.security of every JDK.
cat > "$work/gitleaks.toml" << EOF
[extend]
useDefault = true
[[allowlists]]
paths = ['''^[^!]*!(\./)?($system|$packages)''']
# The same names inside an archive, at any depth. A key in text form is known by its content there.
[[rules]]
id = "secret-file"
description = "A file that holds secrets by its name"
path = '''(?i)^[^!]*![^!]*!(.*[/!])?($files)$'''
[[rules.allowlists]]
paths = ['''(^|[/!])(\.env\.example$|(vendor|node_modules)/)''']
[[allowlists]]
regexTarget = "match"
regexes = ['''GPG_KEYS?=[0-9A-F ]+''', '''jdk\.tls\.keyLimits=''']
EOF
rm "$work"/parts/*.names
# A layer is an archive itself, so 5 looks into archives of a layer down to the fourth inside another.
gitleaks dir "$work/parts" --config "$work/gitleaks.toml" --max-archive-depth 5 --redact --verbose --no-banner --no-color --log-level debug --exit-code 9 2> "$work/log" || {
  status=$?
  grep -v "DBG" "$work/log" >&2 || true
  # 9 is asked for above; gitleaks ends with another number when it did not get to look, and the shell with 127 without it.
  [ "$status" -eq 9 ] || { echo "scan-image: gitleaks did not run (exit $status, above), so nobody looked into the files of the image" >&2; exit 1; }
  echo "scan-image: the image holds what looks like a secret (above). Give it to the container when it starts, or to the build with \"RUN --mount=type=secret\", and replace it: whoever pulled the image has it" >&2
  exit 1
}
# Of an archive that lies deeper gitleaks only warns. It says nothing of one that is damaged or has a password.
deeper=$(grep 'exceeds max archive depth' "$work/log" | sed 's/^[^!]*!//' | grep -Ev "^(\./)?($system|$packages)" || true)
if [ -n "$deeper" ]; then
  echo "scan-image: archives inside archives, too deep to look into; leave them out of the image: $deeper" >&2
  exit 1
fi

# By content, so an archive under any name is here. The first two exclusions: what was opened above, and libraries.
closed=$(grep 'skipping binary file' "$work/log" | grep -E 'mime_type="?application/(zip|gzip|zstd|x-(tar|bzip2|xz|7z-compressed))' | sed -E 's/^[^!]*!//; s/"$//; s@\\\\@/@g' \
  | grep -Eiv '^[^!]*\.(jar|war|ear|aar|apk|aab|ipa|whl|egg|nupkg|tgz|tbz2?|tb2|txz)$|\.(jar|war)\.zip!.*\.jar$' | grep -Ev "^(\./)?($system|$packages)" | sort -u || true)
[ -z "$closed" ] || echo "scan-image: these archives stayed closed; make sure that they hold no secret: $closed"
echo "scan-image: ok: no secret in $layers layers, the variables, the build arguments, the labels and the commands"
