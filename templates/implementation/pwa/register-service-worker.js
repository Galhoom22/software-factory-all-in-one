/** onUpdateReady(applyUpdate) may be called again, for example when another tab has applied the update. */
export async function registerServiceWorker({ url = "/sw.js", onUpdateReady } = {}) {
  const sw = globalThis.navigator?.serviceWorker;
  if (!sw) return;

  const reload = () => globalThis.window.location.reload();
  let registration;
  let inCharge = sw.controller;
  // The very version that the person said yes to; a yes does not carry over to a later one.
  let accepted;

  const applyUpdate = () => {
    accepted = registration?.waiting;
    if (accepted) accepted.postMessage({ type: "ACTIVATE_UPDATE" });
    // Another tab already applied it, so no controllerchange is left to wait for.
    else reload();
  };
  const offerUpdate = () => onUpdateReady?.(applyUpdate);

  // Before register(), or a change during that wait would go unseen.
  sw.addEventListener("controllerchange", () => {
    const before = inCharge;
    inCharge = sw.controller;
    // The first worker of a new visitor replaces nobody.
    if (!before || before === inCharge) return;
    if (inCharge === accepted) reload();
    // Another tab or the emergency worker did it. This page still runs the old version; when it reloads is the person's choice.
    else offerUpdate();
  });

  registration = await sw.register(url, { updateViaCache: "none" });
  // After a hard reload a page has no controller although a worker is active.
  inCharge ??= registration.active;

  const watched = new WeakSet();
  const watchInstalling = () => {
    const { installing } = registration;
    if (!installing || watched.has(installing)) return;
    watched.add(installing);
    installing.addEventListener("statechange", () => {
      if (installing.state === "installed" && registration.active) offerUpdate();
    });
  };
  registration.addEventListener("updatefound", watchInstalling);
  // Either may have happened before register() resolved.
  watchInstalling();
  if (registration.waiting && registration.active) offerUpdate();

  return registration;
}

/** Only Chromium browsers fire the event behind this; the README says what to show in the others. */
export function watchInstallPrompt(onAvailable) {
  const win = globalThis.window;

  const onBeforeInstall = (event) => {
    event.preventDefault();
    let unused = true;
    onAvailable(async () => {
      // The browser shows each prompt once.
      if (!unused) return null;
      unused = false;
      await event.prompt();
      return event.userChoice;
    });
  };

  win.addEventListener("beforeinstallprompt", onBeforeInstall);
  return () => win.removeEventListener("beforeinstallprompt", onBeforeInstall);
}
