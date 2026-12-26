# PWA starter

It makes a site installable and shows a page of your own when there is no network. The worker stores that page and nothing else: the browser's own cache already keeps content-hashed files, and a stored answer could outlive a sign-out. Publish it together with `sw.js`: the page is stored when a new worker installs, and not again before the next one. Serve the page as a static file, without a sign-in or a redirect; otherwise the worker refuses to install.

Why these rules exist: [`../../../technologies/pwa/README.md`](../../../technologies/pwa/README.md).

## Copy into the frontend
- Copy `sw.js`, `sw-off.js`, `offline.html` and `manifest.webmanifest` into `public/`.
- Copy `register-service-worker.js` into your app source and import it from your entry module.
- The product supplies the icons the manifest lists under `/icons/`: real PNG files of those sizes. Chrome refuses to install with an icon that it cannot decode, and its message is only "no acceptable icon".
- `offline.html` has an inline `<style>`. Under a strict Content Security Policy, allow the hash of that style, or move it to a CSS file and add its path to `PRECACHE`. Otherwise the page works but shows without its styling.

## Build-time version
Replace `__VERSION__` in `sw.js` with the commit SHA before deploying, e.g.:

```sh
sed -i "s/__VERSION__/$GIT_SHA/g" public/sw.js
```

Serve `sw.js` with `Cache-Control: no-cache` so browsers check for each deploy.

## HTML head
```html
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#0f766e">
<link rel="apple-touch-icon" href="/icons/icon-192.png">
```

## Use the module
```js
import { registerServiceWorker, watchInstallPrompt } from "./register-service-worker.js";

registerServiceWorker({
  // Save drafts before applyUpdate(): it reloads the page.
  onUpdateReady: (applyUpdate) => showUpdateBanner(applyUpdate),
});

watchInstallPrompt((promptInstall) => {
  showInstallButton(async () => {
    await promptInstall();
    hideInstallButton(); // whatever the answer: a prompt works once
  });
});
window.addEventListener("appinstalled", hideInstallButton);
```

- **Browsers without that prompt.** Only Chromium browsers let a page ask. On an iPhone or iPad show a short "Share → Add to Home Screen" note, and hide it inside the installed app (`matchMedia("(display-mode: standalone)").matches`). Elsewhere the browser's own menu installs the site, where it can.
- **Updates.** A new version waits until the person accepts it. If another tab accepts it first, this tab offers the reload again. Until then it runs the old version, so keep the files of the previous build on the server for a while: an old tab may still load one of them.
- **A slow network.** The page appears when a connection fails. One that hangs keeps the page waiting, as without a worker: a time limit would call a slow server "offline".
- **Sign-out.** The starter has nothing to clear. IndexedDB, `localStorage`, cookies and every cache that you add are the product's job.
- **Before you store more** (an article to read offline, a list of orders): give it a cache or a database of its own, one per person or cleared at sign-out, and stop writes that are still under way before you clear it. Rules: [`best-practices.md`](../../../technologies/pwa/best-practices.md) § 4 and § 6.

## Emergency removal
Deploy `sw-off.js` as `sw.js` (same URL, `Cache-Control: no-cache`). It takes over at once; from then on every request goes to the network. If you added caches of your own and a bad answer sits in one, delete that cache there by name. Open pages are offered a reload through `onUpdateReady`, and nobody loses what they are typing. It stays registered on purpose: the page registers that URL on every load, so a worker that removes itself would start over without end. Leave it in place until a repaired `sw.js` replaces it.

## Checks
- `node --test pwa.test.mjs` runs the files against stand-ins for the browser.
- Stand-ins do not show a reload loop or a refused icon. In the factory, `node scripts/prove-pwa.mjs <folder with playwright-core>` runs this starter in a real Chrome. Do the same by hand with your product, and stop the server to go offline; that is stricter than the browser's switch:
  - Offline navigation shows `offline.html` at the same address; "Try again" opens the page once the server is back.
  - A new build shows the update banner in every open tab, and typed text stays; accepting reloads that tab once, and the others are offered it again.
  - DevTools → Application → Manifest shows no installability error, and the install button appears once.
  - With `sw-off.js` in place, no page reloads by itself, and a new tab loads once.
  - The offline page in light and dark, with the keyboard, and under the product's own Content Security Policy.
  - On a real iPhone: add it to the Home Screen, open it, and go offline.
