export type Point = [number, number];

export function directions(provider: "google" | "apple", point: Point | undefined, address: string | undefined, municipality = "") {
  const street = address?.trim();
  const town = municipality.trim();
  const lower = street?.toLowerCase();
  const includeTown = street && town && ![", ", " ", "\n"].some(separator => lower?.endsWith(separator + town.toLowerCase()))
    && lower !== town.toLowerCase();
  const destination = point?.join(",") || (includeTown ? street + ", " + town : street);
  if (!destination) return "";
  const encoded = encodeURIComponent(destination);
  return provider === "apple"
    ? `https://maps.apple.com/directions?destination=${encoded}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encoded}&dir_action=navigate`;
}

const radians = (value: number) => value * Math.PI / 180;
export function distance(a: Point, b: Point) {
  const dLat = radians(b[0] - a[0]);
  const dLon = radians(b[1] - a[1]);
  const half = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a[0])) * Math.cos(radians(b[0])) * Math.sin(dLon / 2) ** 2;
  return 12_742 * Math.asin(Math.min(1, Math.sqrt(half)));
}

export function browserLocation() {
  try { return navigator.geolocation; }
  catch { return undefined; }
}

export type LocationFix = { point: Point; accuracy: number; timestamp: number };
export const locationRefreshAge = 15_000;
const targetAccuracy = 10;
const refinementDuration = 15_000;

export function readLocationFix(position: GeolocationPosition, now = Date.now()): LocationFix | undefined {
  try {
    const { coords: { latitude, longitude, accuracy }, timestamp: raw } = position;
    if (![latitude, longitude, accuracy, raw].every(Number.isFinite) || Math.abs(latitude) > 90
      || Math.abs(longitude) > 180 || accuracy < 0) return;
    // WebKit can supply epoch microseconds instead of milliseconds.
    const timestamp = raw >= 1e14 ? raw / 1_000 : raw;
    if (timestamp < now - locationRefreshAge - 1_000 || timestamp > now + 5_000) return;
    return { point: [latitude, longitude], accuracy, timestamp };
  } catch {
    // A native position can become unreadable before the callback runs.
    return undefined;
  }
}

export function acquireLocation(geo: Pick<Geolocation, "getCurrentPosition">, received: (fix: LocationFix) => void,
  failed: (error?: GeolocationPositionError) => void, firstFixPermission?: () => PermissionState | undefined,
  { stopOnDenial = false } = {}) {
  let active = true;
  let attempts = 0;
  const maxAttempts = firstFixPermission ? 3 : 2;
  let retry: ReturnType<typeof setTimeout> | undefined;

  function stop() {
    active = false;
    clearTimeout(retry);
  }

  function denied() {
    try { return firstFixPermission?.() === "denied"; }
    catch { return false; }
  }

  function retryOrFail(error?: GeolocationPositionError) {
    if (!active) return;
    const permissionDenied = () => denied() || stopOnDenial && error?.code === 1;
    if (attempts < maxAttempts && !permissionDenied()) {
      // The first location grant and the device's first usable fix can arrive on separate attempts.
      const delay = attempts > 1 ? 2000 : error?.code === 1 ? 1000 : 0;
      if (!delay) { acquire(); return; }
      retry = setTimeout(() => {
        if (permissionDenied()) { stop(); failed(error); }
        else acquire();
      }, delay);
      return;
    }
    stop();
    failed(error);
  }

  function acquire() {
    if (!active) return;
    const fresh = attempts++ > 0;
    let settled = false;
    try {
      geo.getCurrentPosition(position => {
        if (!active || settled) return;
        settled = true;
        if (denied()) { stop(); failed(); return; }
        const fix = readLocationFix(position);
        if (!fix) { retryOrFail(); return; }
        stop();
        received(fix);
      }, error => {
        if (!active || settled) return;
        settled = true;
        retryOrFail(error);
      }, fresh
        ? { enableHighAccuracy: true, maximumAge: 0, timeout: 12_000 }
        : { maximumAge: locationRefreshAge, timeout: 8_000 });
    } catch {
      if (active && !settled) { stop(); failed(); }
    }
  }

  acquire();
  return stop;
}

export function refineLocation(geo: Pick<Geolocation, "watchPosition" | "clearWatch">, initial: LocationFix,
  improved: (fix: LocationFix) => void, finished?: () => void) {
  if (initial.accuracy <= targetAccuracy) { finished?.(); return; }
  let active = true;
  let watch: number | undefined;
  let best = initial;
  const timer = globalThis.setTimeout(stop, refinementDuration);
  function stop() {
    if (!active) return;
    active = false;
    globalThis.clearTimeout(timer);
    if (watch !== undefined) {
      try { geo.clearWatch(watch); }
      catch { /* Permission can disappear while a watch is active. */ }
    }
    finished?.();
  }
  try {
    if (typeof geo.watchPosition !== "function") { stop(); return; }
    const id = geo.watchPosition(position => {
      if (!active) return;
      const fix = readLocationFix(position);
      if (!fix || fix.timestamp < best.timestamp || fix.accuracy >= best.accuracy) return;
      best = fix;
      improved(fix);
      if (best.accuracy <= targetAccuracy) stop();
    }, error => {
      if (error?.code === 1) stop();
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: refinementDuration });
    if (active) watch = id;
    else geo.clearWatch(id);
  } catch { stop(); }
  return stop;
}
