#!/usr/bin/env node
/**
 * Eyes and ears for an agent that made a video: one picture with 16 frames, and what a picture does not show.
 *
 * Usage: node scripts/watch.mjs <video.mp4 | video.webm> <picture.png> [--at=<seconds>]
 *   sfaio watch <the same>
 *   --at gives that one frame in full size, to read its text.
 *
 * It says how long, large and loud the video is, where it is empty, stands still or is silent, whether it may flash more than three
 * times in a second, and whether an MP4 can start before it is loaded. It needs the browser that look.mjs needs and no FFmpeg. The
 * video stays on this machine. Exit 0 = picture written, 1 = the browser cannot play it, 2 = wrong use or no browser.
 */
import { randomUUID } from "node:crypto";
import { closeSync, createReadStream, existsSync, openSync, readSync, realpathSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";
import { look } from "./look.mjs";

const usage = "usage: watch.mjs <video.mp4 | video.webm> <picture.png> [--at=<seconds>] (16 frames in one picture, or one frame in full size)";
const stop = (message) => {
  console.error(`watch: ${message}`);
  process.exit(2);
};

/** An MP4 starts at once only when its index ("moov") stands before the pictures ("mdat"). */
export function startsAtOnce(file) {
  const fd = openSync(file, "r");
  try {
    const { size } = statSync(file);
    const head = Buffer.alloc(16);
    for (let at = 0; at + 8 <= size; ) {
      readSync(fd, head, 0, 16, at);
      const kind = head.toString("latin1", 4, 8);
      if (!/^[\w ]{4}$/.test(kind)) return null; // not an MP4
      if (kind === "moov") return true;
      if (kind === "mdat") return false;
      const short = head.readUInt32BE(0);
      const length = short === 1 ? Number(head.readBigUInt64BE(8)) : short;
      if (length < 8) return null;
      at += length;
    }
    return null;
  } finally {
    closeSync(fd);
  }
}

/** Runs in the page. Everything it measures goes back in one report. */
async function inPage(at, withSound) {
  const video = document.createElement("video");
  video.muted = true;
  video.preload = "auto";
  const event = (name) => new Promise((ok, no) => {
    video.addEventListener(name, ok, { once: true });
    video.addEventListener("error", () => no(Error(`the browser cannot play this video: ${video.error?.message || "unknown format"}`)), { once: true });
  });
  const loaded = event("loadedmetadata");
  video.src = "video";
  await loaded;
  const seek = async (t) => {
    if (Math.abs(video.currentTime - t) < 1e-4 && video.readyState >= 2) return;
    const there = event("seeked");
    video.currentTime = t;
    await there;
  };
  if (video.duration === Infinity) await seek(1e7); // a recording without a length: its end tells it
  const length = video.duration;
  const { videoWidth: w, videoHeight: h } = video;
  if (!w) throw Error("there is no picture in this file, only sound");
  const last = Math.max(0, length - 0.05);
  const paint = (width) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.round((width * h) / w);
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas;
  };
  const show = async (t, width) => {
    await seek(t);
    const box = document.createElement("figure");
    const name = document.createElement("figcaption");
    name.textContent = `${t.toFixed(1)} s`;
    box.append(paint(width), name);
    document.body.append(box);
  };
  if (at !== null) {
    if (at > length) throw Error(`the video ends at ${length.toFixed(1)} s`);
    await show(Math.min(at, last), w);
    return { length, w, h };
  }

  // Play it at twice the speed and look at every frame that is shown. Five minutes are enough to find what is wrong.
  const small = document.createElement("canvas");
  [small.width, small.height] = [32, 18];
  const pen = small.getContext("2d", { willReadFrequently: true });
  const linear = Array.from({ length: 256 }, (_, c) => (c <= 10 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
  const cells = Array.from({ length: 32 * 18 }, () => ({ low: 1, high: 0, turns: [] }));
  // WCAG measures a flash against a quarter of a field of 341 × 256 px on a screen of 1024 × 768: a third of the picture each way.
  const flashesIn = (flashing) => {
    if (flashing.length <= 16) return false;
    for (let x = 0; x <= 21; x++) for (let y = 0; y <= 12; y++) {
      if (flashing.filter((n) => n % 32 >= x && n % 32 < x + 11 && n >= y * 32 && n < (y + 6) * 32).length > 16) return true;
    }
    return false;
  };
  const seen = [];
  const flashes = [];
  await seek(0);
  await new Promise((done, no) => {
    const frame = (_, { mediaTime: t }) => {
      pen.drawImage(video, 0, 0, 32, 18);
      const { data } = pen.getImageData(0, 0, 32, 18);
      const before = seen.at(-1);
      const [low, high] = [[255, 255, 255], [0, 0, 0]];
      let moved = 0;
      const flashing = [];
      cells.forEach((cell, n) => {
        const i = n * 4;
        for (let c = 0; c < 3; c++) {
          low[c] = Math.min(low[c], data[i + c]);
          high[c] = Math.max(high[c], data[i + c]);
          if (before) moved = Math.max(moved, Math.abs(data[i + c] - before.data[i + c]));
        }
        // WCAG 2.2: a flash is a pair of opposite changes of a tenth of the full brightness, the darker one below 0.8.
        const light = 0.2126 * linear[data[i]] + 0.7152 * linear[data[i + 1]] + 0.0722 * linear[data[i + 2]];
        cell.low = Math.min(cell.low, light);
        cell.high = Math.max(cell.high, light);
        const down = cell.way !== -1 && cell.high - light >= 0.1 && light < 0.8;
        const up = cell.way !== 1 && light - cell.low >= 0.1 && cell.low < 0.8;
        if (down || up) {
          cell.way = down ? -1 : 1;
          cell.low = cell.high = light;
          cell.turns.push(t);
        }
        while (cell.turns.length && t - cell.turns[0] > 0.999) cell.turns.shift();
        if (cell.turns.length > 6) flashing.push(n);
      });
      if (!(t - flashes.at(-1) < 1) && flashesIn(flashing)) flashes.push(t);
      seen.push({ t, data, empty: Math.max(...high.map((v, c) => v - low[c])) < 10, still: Boolean(before) && moved < 3 });
      if (before) before.data = null;
      if (t < 300) video.requestVideoFrameCallback(frame);
      else done();
    };
    video.requestVideoFrameCallback(frame);
    video.addEventListener("ended", done, { once: true });
    video.addEventListener("error", () => no(Error("the browser stopped playing this video")), { once: true });
    video.playbackRate = 2;
    video.play().catch(no);
  });
  video.pause();
  const checked = seen.at(-1).t > last - 1 ? length : seen.at(-1).t;
  const stretches = (is, least) => {
    const out = [];
    let from = null;
    seen.forEach((s, i) => {
      if (is(s) && from === null) from = i && s.still ? seen[i - 1].t : s.t;
      if ((!is(s) || i === seen.length - 1) && from !== null) {
        const to = is(s) ? checked : s.t;
        if (to - from >= least) out.push([from, to]);
        from = null;
      }
    });
    return out;
  };

  const report = { length, w, h, checked, empty: stretches((s) => s.empty, 0.1), still: stretches((s) => s.still, 3), flashes };
  if (withSound) {
    try {
      const bytes = await (await fetch("video")).arrayBuffer();
      const sound = await new OfflineAudioContext(2, 1, 48_000).decodeAudioData(bytes);
      // Loudness after ITU-R BS.1770: two filters, blocks of 0.4 s, quiet blocks left out. In a file with six channels the surround ones count 1.41 times and the bass channel not at all; elsewhere all count the same.
      const context = new OfflineAudioContext(sound.numberOfChannels, sound.length, 48_000);
      const source = context.createBufferSource();
      source.buffer = sound;
      source
        .connect(context.createIIRFilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]))
        .connect(context.createIIRFilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621]))
        .connect(context.destination);
      source.start();
      const weighted = await context.startRendering();
      const step = 4_800;
      const weight = sound.numberOfChannels === 6 ? [1, 1, 1, 0, 1.41, 1.41] : [];
      const power = (buffer) => {
        const sums = new Float64Array(Math.ceil(buffer.length / step));
        for (let c = 0; c < buffer.numberOfChannels; c++) buffer.getChannelData(c).forEach((v, i) => (sums[Math.floor(i / step)] += v * v * (weight[c] ?? 1)));
        return [...sums].map((sum) => sum / step);
      };
      let peak = 0;
      for (let c = 0; c < sound.numberOfChannels; c++) for (const v of sound.getChannelData(c)) peak = Math.max(peak, Math.abs(v));
      const tenths = power(weighted);
      const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
      const level = (p) => -0.691 + 10 * Math.log10(p);
      const blocks = tenths.slice(3).map((_, i) => mean(tenths.slice(i, i + 4))).filter((p) => level(p) > -70);
      const loud = blocks.filter((p) => level(p) > level(mean(blocks)) - 10);
      const quiet = [];
      let from = null;
      const raw = [...power(sound), 1];
      raw.forEach((p, i) => {
        const silent = i < raw.length - 1 && p < 1e-6;
        if (silent) from ??= i / 10;
        else if (from !== null) {
          if (i / 10 - from >= 2) quiet.push([from, i / 10]);
          from = null;
        }
      });
      report.sound = { loudness: loud.length ? level(mean(loud)) : null, peak: 20 * Math.log10(peak), quiet };
    } catch {
      report.sound = null; // no sound track, or one that this browser cannot read
    }
  }
  const columns = w >= h ? 4 : 8;
  document.body.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
  for (let i = 0; i < 16; i++) await show((last * i) / 15, Math.floor(1160 / columns));
  return report;
}

function say(report, file) {
  const s = (n) => n.toFixed(1);
  const spans = (list) => list.slice(0, 6).map(([a, b]) => `${s(a)}–${s(b)} s`).join(" · ") + (list.length > 6 ? ` and ${list.length - 6} more` : "");
  const { size } = statSync(file);
  const { sound } = report;
  const heard = sound === undefined ? "" : !sound ? ", no sound" : sound.loudness === null ? ", a silent sound track" : `, ${s(sound.loudness)} LUFS (peak ${s(sound.peak)} dBFS)`;
  console.log([
    `watch: ${basename(file)}, ${report.w} × ${report.h}, ${s(report.length)} s, ${(size / 1e6).toFixed(1)} MB${heard}`,
    ...(report.checked === undefined ? [] : [
      ...(report.flashes.length ? [`  MAY FLASH more than three times in a second, near ${report.flashes.slice(0, 4).map(s).join(" · ")} s: this can cause seizures (WCAG 2.2, 2.3.1)`] : []),
      ...(report.empty.length ? [`  empty (one colour): ${spans(report.empty)}`] : []),
      ...(report.still.length ? [`  nothing moves: ${spans(report.still)}`] : []),
      ...(sound?.quiet.length ? [`  silent: ${spans(sound.quiet)}`] : []),
      ...(sound && sound.peak > -0.1 ? ["  the sound touches the maximum and may crackle"] : []),
      ...(report.length > report.checked ? [`  the pictures were checked up to ${s(report.checked)} s only`] : []),
    ]),
    ...(startsAtOnce(file) === false ? ["  starts late on the web: its index stands at the end. Export again with fast start (FFmpeg: -movflags +faststart)"] : []),
  ].join("\n"));
}

export async function watch(args) {
  if (args.length === 1 && args[0] === "--help") return console.log(usage);
  const wrong = args.find((a) => a.startsWith("-") && !/^--at=\d+(\.\d+)?$/.test(a));
  if (wrong) stop(`unknown option ${wrong.slice(0, 40)}\n${usage}`);
  const [file, picture, ...more] = args.filter((a) => !a.startsWith("-"));
  if (!file || !picture || more.length || !/\.png$/i.test(picture)) stop(usage);
  if (!existsSync(file) || !statSync(file).isFile()) stop(`${file} is not there`);
  const at = args.find((a) => a.startsWith("--at="))?.slice(5) ?? null;
  const { size } = statSync(file);
  const page = `<!doctype html><meta charset="utf-8"><title>watch</title><style>body{margin:20px;display:grid;gap:12px;background:#777;font:14px system-ui}figure{margin:0}canvas{display:block;max-width:100%}figcaption{color:#fff;background:#222;padding:2px 6px}</style><body><script>window.watched=(${inPage})(${at}, ${size < 300e6}).then((r)=>fetch("report",{method:"POST",body:JSON.stringify(r)}))</script>`;
  // Only this run knows the path, so no other page on this machine can ask for the video.
  const secret = `/${randomUUID()}/`;
  const server = createServer((request, response) => {
    if (request.url === secret) return response.writeHead(200, { "content-type": "text/html" }).end(page);
    if (request.url === `${secret}report` && request.method === "POST") {
      let text = "";
      request.on("data", (part) => (text += part));
      return request.on("end", () => {
        say(JSON.parse(text), file);
        response.end();
      });
    }
    if (request.url !== `${secret}video`) return response.writeHead(request.url === "/favicon.ico" ? 204 : 404).end();
    const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "") ?? [];
    const start = Number(from ?? 0);
    const end = Math.min(to ? Number(to) : size - 1, size - 1);
    if (start > end) return response.writeHead(416, { "content-range": `bytes */${size}` }).end();
    response.writeHead(from ? 206 : 200, { "accept-ranges": "bytes", "content-length": end - start + 1, ...(from ? { "content-range": `bytes ${start}-${end}/${size}` } : {}) });
    createReadStream(file, { start, end }).on("error", () => response.destroy()).pipe(response);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  await look([`http://127.0.0.1:${server.address().port}${secret}`, picture, "1200", "800", "--do=await window.watched"], 240);
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) await watch(process.argv.slice(2));
