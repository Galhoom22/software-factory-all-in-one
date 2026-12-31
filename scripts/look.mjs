#!/usr/bin/env node
/**
 * Eyes for an agent: a page picture at the requested screen size, up to 12,000 px tall, and what a picture does not show.
 *
 * Usage: node scripts/look.mjs <file.html | http://localhost:3000/path> <picture.png> [width=390] [height=844] [--do="<JavaScript>"] [--scale=<1-4>] [--screen]
 *   sfaio look <the same>
 *   --do runs in the page first, for example to sign in or to open a menu: --do="fill('Email','anna@example.com'); press('Sign in')".
 *   fill() and press() find a field or a button by its words. When it leads to another page, that page is the one you see.
 *
 *   --scale=3 makes a sharp picture with three times as many pixels; --screen takes the screen alone and not the whole page.
 *
 * It needs Chrome, Edge, Chromium or Brave on this machine ($BROWSER_PATH names another place) and nothing else. The browser starts with an
 * empty profile. Exit 0 = picture written and cleanup complete, 1 = browser or cleanup error, 2 = wrong use or no browser.
 */
import { existsSync, realpathSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { clean, displayAddress, openBrowser, stopper } from "./browser.mjs";

const stop = stopper("look");
const usage = 'usage: look.mjs <file.html | http://…> <picture.png> [width] [height] [--do="<JavaScript>"] [--scale=<1-4>] [--screen] (captures up to 12,000 px tall)';
const maxHeight = 12_000;

export async function look(args, seconds = 45) {
  if (args.length === 1 && args[0] === "--help") {
    console.log(usage);
    return;
  }
  const positional = [];
  let doing;
  let scale = 1;
  let screen = false;
  for (const arg of args) {
    if (arg.startsWith("--do=")) {
      if (doing !== undefined) stop(2, "--do may be supplied only once");
      doing = arg.slice(5);
    } else if (/^--scale=([1-3](\.\d)?|4)$/.test(arg)) {
      scale = Number(arg.slice(8));
    } else if (arg === "--screen") {
      screen = true;
    } else if (arg.startsWith("-")) {
      stop(2, `unknown option ${clean(arg)}`);
    } else {
      positional.push(arg);
    }
  }
  const [page, picture, width = "390", height = "844", ...more] = positional;
  if (!page || !picture || more.length || ![width, height].every((n) => /^[1-9]\d{1,3}$/.test(n)) || !/\.png$/i.test(picture)) stop(2, usage);
  const [file, ask] = existsSync(page) ? [page, ""] : [page.replace(/[?#].*$/, ""), /[?#].*$/.exec(page)?.[0] ?? ""];
  const address = /^https?:\/\//i.test(page) ? page : file && existsSync(file) ? pathToFileURL(resolve(file)).href + ask : stop(2, `${clean(page)} is not there`);
  const { end, page: tab } = await openBrowser("look", seconds, "no picture");
  try {
    const { send, run, act, pause, settled, diagnostics } = await tab();
    const [w, h] = [Number(width), Number(height)];
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: scale, mobile: w < 700 });
    const { errorText } = await send("Page.navigate", { url: address });
    if (errorText) end(1, `${displayAddress(address)} did not open: ${clean(errorText)}`);
    await settled();
    if (doing) {
      const failed = await act(doing);
      if (failed) end(1, `--do failed: ${failed}`);
    }
    const tall = (await run("document.documentElement.scrollHeight")).value ?? h;
    for (let y = 0; y < Math.min(tall, maxHeight); y += Math.max(h * 0.8, maxHeight / 100)) {
      await run(`scrollTo(0, ${y})`); // wakes what appears on scrolling
      await pause(100);
    }
    await run("scrollTo(0, 0)");
    await pause(600);
    const { cssContentSize: size } = await send("Page.getLayoutMetrics");
    const shown = screen ? h : Math.min(Math.ceil(size.height), Math.floor(maxHeight / scale));
    // A right-to-left page starts at its right end: what is too wide hangs out on the left.
    const rtl = (await run("getComputedStyle(document.body ?? document.documentElement).direction")).value === "rtl";
    const { data } = await send("Page.captureScreenshot", { captureBeyondViewport: true, clip: { x: rtl ? Math.max(0, size.width - w) : 0, y: 0, width: w, height: shown, scale: 1 } });
    if (!data) end(1, "the browser gave no picture");
    writeFileSync(picture, Buffer.from(data, "base64"));
    const list = (kind) => {
      const found = new Set(diagnostics.filter((entry) => entry.kind === kind).map((entry) => entry.message));
      return found.size ? [`  ${kind}: ${[...found].slice(0, 5).join(" · ")}`] : [];
    };
    end(0, [
      `look: written ${clean(picture)} (${w} × ${shown}${scale > 1 ? `, ${Math.round(w * scale)} × ${Math.round(shown * scale)} pixels` : ""}${!screen && shown < size.height ? ` of ${Math.ceil(size.height)}` : ""}), ${displayAddress((await run("location.href")).value)}`,
      ...(size.width > w + 1 ? [`  WIDER than the screen: the page is ${Math.ceil(size.width)} wide and scrolls sideways`] : []),
      ...list("script errors"),
      ...list("did not load"),
      "  Open the picture and look at it.",
    ].join("\n"));
  } catch (e) {
    end(1, clean(e?.message ?? "the browser stopped answering"));
  }
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) await look(process.argv.slice(2));
