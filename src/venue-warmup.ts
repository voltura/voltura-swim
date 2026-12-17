import { httpsUrl } from "./html";

// Wait for the browser to present the current view before queuing optional work.
// An idle callback controls JS scheduling; each speculative image is also low priority on the network.
function afterPaintAndIdle(run: () => void) {
  let frame = 0, idle = 0, timer = 0;
  function paint() {
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(run);
        else timer = window.setTimeout(run, 150);
      });
    });
  }
  if (document.readyState === "complete") paint();
  else window.addEventListener("load", paint, { once: true });
  return () => {
    window.removeEventListener("load", paint);
    cancelAnimationFrame(frame);
    if (idle) window.cancelIdleCallback(idle);
    clearTimeout(timer);
  };
}

// A detached image uses the same browser image cache and referrer policy as the gallery.
// Route changes discard unfinished work; a single slow image cannot block the queue indefinitely.
function warmImage(url: string, done: () => void) {
  const image = new Image();
  image.referrerPolicy = "no-referrer";
  image.fetchPriority = "low";
  image.decoding = "async";
  const timer = window.setTimeout(() => { cancel(); done(); }, 12_000);
  function cleanup() {
    clearTimeout(timer);
    image.onload = image.onerror = null;
  }
  function cancel() {
    cleanup();
    image.removeAttribute("src");
  }
  image.onload = image.onerror = () => { cleanup(); done(); };
  image.src = url;
  return cancel;
}

type Plan = { path: string; photos: string[]; map: boolean };

export function createVenueWarmup(loadMap: () => Promise<unknown>) {
  let plan: Plan | undefined;
  let cancelIdle: (() => void) | undefined, cancelImage: (() => void) | undefined;
  let mapStarted = false, mapPending = false, eligible = false;
  const attemptedPhotos = new Set<string>();

  function stop() {
    eligible = false;
    cancelIdle?.();
    cancelIdle = undefined;
    cancelImage?.();
    cancelImage = undefined;
  }

  function schedule() {
    if (!eligible || !plan || cancelIdle || cancelImage || mapPending) return;
    if (!(plan.map && !mapStarted) && !plan.photos.some(url => !attemptedPhotos.has(url))) return;
    cancelIdle = afterPaintAndIdle(() => {
      cancelIdle = undefined;
      if (!eligible || !plan) return;
      if (plan.map && !mapStarted) {
        mapStarted = mapPending = true;
        // Only local JS/CSS. OpenStreetMap tile policy prohibits fetching tiles
        // before a person views the map. Leaflet mounts in the actual Map tab.
        void loadMap().catch(() => undefined).finally(() => { mapPending = false; schedule(); });
      } else {
        const url = plan.photos.find(url => !attemptedPhotos.has(url));
        if (!url) return;
        cancelImage = warmImage(url, () => {
          cancelImage = undefined;
          attemptedPhotos.add(url);
          schedule();
        });
      }
    });
  }

  return {
    sync(next: Plan | undefined, enabled: boolean) {
      // Re-rendering for rating/catalogue updates must not restart ongoing downloads.
      if (next?.path !== plan?.path) {
        stop();
        attemptedPhotos.clear();
      }
      plan = next && { ...next, photos: [...new Set(next.photos.map(httpsUrl).filter(url => url !== "#"))] };
      if (!plan || !enabled) { stop(); return; }
      eligible = true;
      schedule();
    },
    stop,
  };
}
