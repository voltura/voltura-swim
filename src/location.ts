export type Point = [number, number];

const radians = (value: number) => value * Math.PI / 180;
export function distance(a: Point, b: Point) {
  const dLat = radians(b[0] - a[0]);
  const dLon = radians(b[1] - a[1]);
  const half = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a[0])) * Math.cos(radians(b[0])) * Math.sin(dLon / 2) ** 2;
  return 12_742 * Math.asin(Math.min(1, Math.sqrt(half)));
}

export type LocationFix = { point: Point; accuracy: number; timestamp: number };
export const locationRefreshAge = 15_000;
const targetAccuracy = 10;
const refinementDuration = 15_000;

export function readLocationFix(position: GeolocationPosition, now = Date.now()): LocationFix | undefined {
  const { latitude, longitude, accuracy } = position.coords;
  const { timestamp } = position;
  if (![latitude, longitude, accuracy, timestamp].every(Number.isFinite) || Math.abs(latitude) > 90
    || Math.abs(longitude) > 180 || accuracy < 0 || timestamp < now - locationRefreshAge - 1_000 || timestamp > now + 5_000) return;
  return { point: [latitude, longitude], accuracy, timestamp };
}

export function acquireLocation(geo: Pick<Geolocation, "getCurrentPosition">, received: (fix: LocationFix) => void,
  failed: (error?: GeolocationPositionError) => void) {
  let active = true;
  let retry: ReturnType<typeof setTimeout> | undefined;

  function stop() {
    active = false;
    clearTimeout(retry);
  }

  function acquire(fresh: boolean) {
    try {
      geo.getCurrentPosition(position => {
        if (!active) return;
        const fix = readLocationFix(position);
        if (!fix && !fresh) { acquire(true); return; }
        stop();
        if (fix) received(fix);
        else failed();
      }, error => {
        if (!active) return;
        if (fresh) { stop(); failed(error); return; }
        // A native refusal can arrive before a first grant reaches the browser.
        if (error.code === 1) retry = setTimeout(() => acquire(true), 1000);
        else acquire(true);
      }, fresh
        ? { enableHighAccuracy: true, maximumAge: 0, timeout: 12_000 }
        : { maximumAge: locationRefreshAge, timeout: 8_000 });
    } catch {
      if (active) { stop(); failed(); }
    }
  }

  acquire(false);
  return stop;
}

export function refineLocation(geo: Pick<Geolocation, "watchPosition" | "clearWatch">, initial: LocationFix,
  improved: (fix: LocationFix) => void) {
  if (initial.accuracy <= targetAccuracy || typeof geo.watchPosition !== "function") return;
  let active = true;
  let watch: number | undefined;
  let best = initial;
  const timer = globalThis.setTimeout(stop, refinementDuration);
  function stop() {
    if (!active) return;
    active = false;
    globalThis.clearTimeout(timer);
    if (watch !== undefined) geo.clearWatch(watch);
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
