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
  const { latitude, longitude, accuracy } = position.coords;
  // WebKit can supply epoch microseconds instead of milliseconds.
  const timestamp = position.timestamp >= 1e14 ? position.timestamp / 1_000 : position.timestamp;
  if (![latitude, longitude, accuracy, timestamp].every(Number.isFinite) || Math.abs(latitude) > 90
    || Math.abs(longitude) > 180 || accuracy < 0 || timestamp < now - locationRefreshAge - 1_000 || timestamp > now + 5_000) return;
  return { point: [latitude, longitude], accuracy, timestamp };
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

  function retryOrFail(error?: GeolocationPositionError) {
    if (!active) return;
    const permissionDenied = () => firstFixPermission?.() === "denied" || stopOnDenial && error?.code === 1;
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
    try {
      geo.getCurrentPosition(position => {
        if (!active) return;
        const fix = readLocationFix(position);
        if (!fix) { retryOrFail(); return; }
        stop();
        received(fix);
      }, retryOrFail, fresh
        ? { enableHighAccuracy: true, maximumAge: 0, timeout: 12_000 }
        : { maximumAge: locationRefreshAge, timeout: 8_000 });
    } catch {
      if (active) { stop(); failed(); }
    }
  }

  acquire();
  return stop;
}

export function refineLocation(geo: Pick<Geolocation, "watchPosition" | "clearWatch">, initial: LocationFix,
  improved: (fix: LocationFix) => void, finished?: () => void) {
  if (initial.accuracy <= targetAccuracy || typeof geo.watchPosition !== "function") { finished?.(); return; }
  let active = true;
  let watch: number | undefined;
  let best = initial;
  const timer = globalThis.setTimeout(stop, refinementDuration);
  function stop() {
    if (!active) return;
    active = false;
    globalThis.clearTimeout(timer);
    if (watch !== undefined) geo.clearWatch(watch);
    finished?.();
  }
  try {
    const id = geo.watchPosition(position => {
      if (!active) return;
      const fix = readLocationFix(position);
      if (!fix || fix.timestamp < best.timestamp || fix.accuracy >= best.accuracy) return;
      best = fix;
      improved(fix);
      if (best.accuracy <= targetAccuracy) stop();
    }, error => {
      if (error.code === 1) stop();
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: refinementDuration });
    if (active) watch = id;
    else geo.clearWatch(id);
  } catch { stop(); }
  return stop;
}
