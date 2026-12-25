#!/usr/bin/env node
/**
 * Proves the files of templates/implementation/docker/ on images that Docker really builds, on the official PHP image:
 * check-seed.mjs plays Docker, PHP and Composer with stand-ins, and those only do what their author expects of the real ones.
 *
 * Usage: node scripts/prove-image.mjs     (needs Docker with Compose, sh, tar, and gitleaks on PATH)
 * Factory CI runs it. It is no part of verify.mjs, because it needs Docker and the network.
 * Exit 0 = every case, 1 = a case went wrong, 2 = a tool is missing.
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// By digest, so that a new image changes nothing here unasked. This PHP comes without mbstring.
const PHP = "php:8.6-cli-alpine@sha256:f8de47c5fe9444c5f58d92e16955465c31a6fe7667e0324eaf6d72ac8e54905a";
const COMPOSER = "composer:2@sha256:e9b7acaf51666397cca0df2e570b7e1bf01a3bb8154737244025b6e215baaa0e";
const TEMPLATES = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "templates", "implementation", "docker");
const NAME = `prove-image-${process.pid}`;

for (const [tool, ...args] of [["docker", "info"], ["docker", "compose", "version"], ["sh", "-c", "tar --version"], ["gitleaks", "version"]]) {
  if (spawnSync(tool, args).status !== 0) {
    console.error(`prove-image: "${[tool, ...args].join(" ")}" does not work here; nothing was proved`);
    process.exit(2);
  }
}

const app = fs.mkdtempSync(path.join(os.tmpdir(), "prove-image-"));
const write = (file, text) => fs.writeFileSync(path.join(app, file), text);
const run = (command, args, input = "") => new Promise((resolve) => {
  const child = spawn(command, args, { cwd: app });
  let said = "";
  for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", (text) => (said += text));
  child.on("error", (err) => resolve({ status: 1, said: err.message }));
  child.on("close", (status) => resolve({ status, said }));
  child.stdin.end(input);
});
let failed = 0;
const check = (what, ok, said) => {
  if (!ok) failed++;
  console.log(ok ? `PASS  ${what}` : `FAIL  ${what}\n${said.trimEnd()}`);
};
const build = async (tag, dockerfile, ...options) => {
  const { status, said } = await run("docker", ["build", "-q", "-t", `${NAME}:${tag}`, ...options, "-f", "-", "."], dockerfile);
  if (status !== 0) throw new Error(`the image "${tag}" does not build:\n${said}`);
};
const smoke = (tag) => run("docker", ["run", "--rm", `${NAME}:${tag}`, "sh", "docker/smoke-image.sh"]);
const scan = (tag) => run("sh", ["-c", 'docker save "$1" | sh docker/scan-image.sh', "sh", `${NAME}:${tag}`]);
// A setting that this gitleaks cannot read stops it before it looks at anything.
const scanWithout = (tag) => run("sh", ["-c", 'sed "s/useDefault = true/useDefault = [/" docker/scan-image.sh > docker/broken.sh; docker save "$1" | sh docker/broken.sh', "sh", `${NAME}:${tag}`]);
// With -f, because a COMPOSE_FILE of the caller would otherwise win, and "down -v" would delete the volumes of that project.
const compose = (...args) => run("docker", ["compose", "-f", path.join(app, "compose.yaml"), "-p", NAME, ...args]);

async function prove() {
  fs.mkdirSync(path.join(app, "docker"));
  for (const file of ["entrypoint.sh", "scan-image.sh", "smoke-image.sh"]) {
    write(`docker/${file}`, fs.readFileSync(path.join(TEMPLATES, file), "utf8").replace(/\r\n/g, "\n").replace(/^probe=$/m, "probe=none"));
  }
  write("composer.json", JSON.stringify({ require: { "ext-mbstring": "*", "symfony/polyfill-mbstring": "1.44.1" } }));
  write("artisan", '<?php echo "started\\n";\n');
  write("leaked", "DB_PASSWORD=fictional\n");
  await build("polyfill", `FROM ${COMPOSER} AS composer
FROM ${PHP}
COPY --from=composer /usr/bin/composer /usr/local/bin/composer
WORKDIR /app
COPY composer.json artisan ./
COPY docker docker
RUN composer update --no-dev --no-interaction --no-progress && cp composer.lock vendor/installed-from.lock
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
ENTRYPOINT ["sh", "/usr/local/bin/entrypoint.sh"]
USER www-data
`);
  await build("good", `FROM ${NAME}:polyfill
USER root
RUN apk add --no-cache oniguruma-dev && docker-php-ext-install mbstring
USER www-data
`);
  const from = `FROM ${NAME}:good\n`;
  // A JAR is a zip by another name. Packed in a stage of its own, so that only the archive reaches the image.
  const packed = `FROM ${NAME}:good AS pack
WORKDIR /tmp
COPY leaked .env
RUN tar -czf backup.tgz .env && cp backup.tgz old.bak && tar -czf nested.tar.gz backup.tgz && php -r '$zip = new PharData("app.zip"); $zip->addFile(".env");' && mv app.zip app.jar
`;
  await Promise.all([
    build("jar", `${packed}${from}COPY --from=pack /tmp/app.jar /srv/app.jar\n`),
    build("closed", `${packed}${from}COPY --from=pack /tmp/old.bak /tmp/nested.tar.gz /srv/\n`),
    build("tgz", `${packed}${from}COPY --from=pack /tmp/backup.tgz /srv/backup.tgz\n`),
    build("deleted", `${from}USER root\nCOPY leaked .env\nRUN rm .env\nUSER www-data\n`),
    build("linked", `${packed}${from}USER root\nRUN --mount=from=pack,source=/tmp,target=/pack mkdir -p /srv && cp /pack/app.jar /srv/a.bin && ln /srv/a.bin /srv/b.jar\nUSER www-data\n`),
    build("label", `${from}LABEL db.password=fictional\n`),
    build("command", `${from}CMD ["php", "artisan", "--password", "fictional"]\n`),
    build("health", `${from}ENV BASIC_AUTH=true\nHEALTHCHECK CMD PGPASSWORD=fictional true\n`),
    build("login", `${from}ENV BASIC_AUTH=admin:fictional\n`),
    build("reading", `${from}LABEL needs.token=true\nHEALTHCHECK CMD app --password=$DB_PASSWORD --no-password db\nCMD ["app", "--private-key", "/certs/key.pem"]\n`),
    build("argument", `${from}ARG NPM_TOKEN\nRUN test -n "$NPM_TOKEN"\n`, "--build-arg", "NPM_TOKEN=fictional"),
    build("mounted", `${from}USER root\nRUN --mount=type=secret,id=npm test -s /run/secrets/npm\nUSER www-data\n`, "--secret", "id=npm,src=leaked"),
  ]);

  const cases = [
    ["smoke-image.sh passes a complete image", smoke, "good", 0, /smoke-image: ok/],
    ["smoke-image.sh refuses a polyfill in place of an extension", smoke, "polyfill", 1, /the extension mbstring is missing/],
    ["scan-image.sh passes a clean image", scan, "good", 0, /scan-image: ok/],
    ["scan-image.sh passes a secret that was only mounted for the build", scan, "mounted", 0, /scan-image: ok/],
    ["scan-image.sh finds a file that a later layer deletes", scan, "deleted", 1, /app\/\.env/],
    ["scan-image.sh finds a file of secrets in a JAR", scan, "jar", 1, /srv\/app\.jar\.zip!\.env/],
    ["scan-image.sh finds a file of secrets in a .tgz", scan, "tgz", 1, /srv\/backup\.tgz\.tar\.gz!\.env/],
    ["scan-image.sh names the archives that stayed closed", scan, "closed", 0, /stayed closed[^:]*: srv\/nested\.tar\.gz!backup\.tgz\s+srv\/old\.bak\s/],
    ["scan-image.sh finds a build argument", scan, "argument", 1, /: NPM_TOKEN/],
    ["scan-image.sh finds a file of secrets in a JAR that is a second name of a file", scan, "linked", 1, /srv\/b\.jar\.zip!\.env/],
    ["scan-image.sh finds a password in a label", scan, "label", 1, /: db\.password/],
    ["scan-image.sh finds a password among the options of the command", scan, "command", 1, /: --password/],
    ["scan-image.sh finds a password in the health check", scan, "health", 1, /: PGPASSWORD/],
    ["scan-image.sh finds a user with a password", scan, "login", 1, /: BASIC_AUTH/],
    ["scan-image.sh passes a command that reads its secret when it runs", scan, "reading", 0, /scan-image: ok/],
    ["scan-image.sh says that gitleaks did not run", scanWithout, "good", 1, /gitleaks did not run \(exit 1/],
  ];
  await Promise.all(cases.map(async ([what, tool, tag, status, says]) => {
    const r = await tool(tag);
    check(what, r.status === status && says.test(r.said), r.said);
  }));

  // Packages in a volume that outlives a rebuild, and both ways out that entrypoint.sh names.
  const { said: lock } = await run("docker", ["run", "--rm", `${NAME}:good`, "sh", "-c", "exec cat composer.lock"]);
  write("composer.lock", lock);
  write("Dockerfile", `${from}USER root\nCOPY composer.lock .\nRUN cp composer.lock vendor/installed-from.lock\nUSER www-data\nCMD ["sleep", "600"]\n`);
  const service = (volume) => ({ build: ".", init: true, volumes: ["./composer.lock:/app/composer.lock:ro", volume] });
  write("compose.yaml", JSON.stringify({ services: { anonymous: service("/app/vendor"), named: service("packages:/app/vendor") }, volumes: { packages: {} } }));
  const up = async (...options) => {
    const r = await compose("up", "-d", "--build", "--force-recreate", ...options);
    if (r.status !== 0) throw new Error(`Compose does not start:\n${r.said}`);
    await new Promise((resolve) => setTimeout(resolve, 3000)); // a refusal ends the container at once
    return (await compose("ps", "--status", "running", "--services")).said.trim().split(/\s+/).sort().join();
  };
  const expectRunning = async (what, wanted, running) => check(what, running === wanted, `running: ${running}\n${(await compose("logs", "--tail", "5")).said}`);
  await expectRunning("entrypoint.sh starts on the packages of the image", "anonymous,named", await up());
  write("composer.lock", `${lock}\n`);
  await expectRunning("entrypoint.sh refuses the packages of an earlier build", "", await up());
  const { said: advice } = await compose("logs", "anonymous");
  check("entrypoint.sh names both ways out", /--build --force-recreate -V/.test(advice) && /run --rm --user root <service> composer install/.test(advice), advice);
  await expectRunning("-V renews an anonymous volume and leaves a named one", "anonymous", await up("-V"));
  const repair = await compose("run", "--rm", "-T", "--user", "root", "named", "composer", "install");
  await expectRunning("composer install as root renews the named volume", "anonymous,named", repair.status === 0 ? await up() : repair.said);
}

try {
  await prove();
} catch (err) {
  check("the images and containers of this proof", false, err.message);
} finally {
  if (fs.existsSync(path.join(app, "compose.yaml"))) await compose("down", "-v", "--rmi", "local", "-t", "1");
  await run("docker", ["image", "rm", "-f", ...["polyfill", "good", "jar", "closed", "tgz", "deleted", "argument", "mounted", "linked", "label", "command", "health", "login", "reading"].map((tag) => `${NAME}:${tag}`)]);
  fs.rmSync(app, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
console.log(failed ? `prove-image: ${failed} cases went wrong` : "prove-image: ok");
process.exit(failed ? 1 : 0);
