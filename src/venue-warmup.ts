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

export type VenueWarmupPlan = { venueId: string; photos: () => string[]; map: boolean };

function prefetchMapAssets(pending: Map<string, () => void>, completed: Set<string>) {
  // An installed service worker already caches these same-origin chunks.
  try { if (navigator.serviceWorker?.controller) return; }
  catch { return; } // Storage access can be blocked. Continue the separate gallery queue.
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="voltura-swim-map-asset"]')) {
    const url = new URL(meta.content, location.href);
    if (url.origin !== location.origin || pending.has(url.href) || completed.has(url.href)) continue;
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = url.href;
    function remove() {
      link.onload = link.onerror = null;
      pending.delete(url.href);
      link.remove();
    }
    link.onload = () => { completed.add(url.href); remove(); };
    link.onerror = remove;
    pending.set(url.href, remove);
    document.head.append(link);
  }
}

export function createVenueWarmup() {
  let plan: VenueWarmupPlan | undefined, photos: string[] | undefined;
  let cancelIdle: (() => void) | undefined, cancelImage: (() => void) | undefined;
  let mapStarted = false, mapOpened = false, eligible = false;
  const pendingMapAssets = new Map<string, () => void>();
  const cachedMapAssets = new Set<string>();
  const attemptedPhotos = new Set<string>();

  function cancelMapHints() {
    if (!pendingMapAssets.size) return;
    for (const cancel of pendingMapAssets.values()) cancel();
    mapStarted = false;
  }

  function stop(keepCurrentPhoto = false) {
    eligible = false;
    cancelIdle?.();
    cancelIdle = undefined;
    cancelMapHints();
    if (!keepCurrentPhoto) {
      cancelImage?.();
      cancelImage = undefined;
    }
  }

  function schedule() {
    if (!eligible || !plan || cancelIdle || cancelImage) return;
    if (!(plan.map && !mapOpened && !mapStarted) && photos && !photos.some(url => !attemptedPhotos.has(url))) return;
    cancelIdle = afterPaintAndIdle(() => {
      cancelIdle = undefined;
      if (!eligible || !plan) return;
      if (plan.map && !mapOpened && !mapStarted) {
        mapStarted = true;
        // Only local JS/CSS. OpenStreetMap tile policy prohibits fetching tiles
        // before a person views the map. Leaflet mounts in the actual Map tab.
        // An inert resource hint cannot poison a failed dynamic import.
        prefetchMapAssets(pendingMapAssets, cachedMapAssets);
        schedule();
      } else {
        photos ??= [...new Set(plan.photos().map(httpsUrl).filter(url => url !== "#"))];
        const url = photos.find(url => !attemptedPhotos.has(url));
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
    sync(next: VenueWarmupPlan | undefined, enabled: boolean, keepCurrentPhoto = false) {
      // Re-rendering for rating/catalogue updates must not restart ongoing downloads.
      if (next !== plan) {
        stop();
        if (next?.venueId !== plan?.venueId) attemptedPhotos.clear();
        photos = undefined;
        plan = next;
      }
      if (!plan || !enabled) { stop(keepCurrentPhoto); return; }
      eligible = true;
      schedule();
    },
    openMap() {
      // Cancel an unfinished hint before the foreground import requests the same bytes.
      mapOpened = true;
      cancelMapHints();
    },
    stop,
  };
}
