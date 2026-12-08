import shapes from "./assets/nordic-boundaries.json" with { type: "json" };
import { type Market } from "./markets.ts";

type Point = [number, number];
type Polygon = Point[][];
const boundaries = shapes as Record<Market, Polygon[]>;

function contains(ring: Point[], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

export function suggestMarket({ latitude, longitude, accuracy }: Pick<GeolocationCoordinates, "latitude" | "longitude" | "accuracy">) {
  if (![latitude, longitude, accuracy].every(Number.isFinite) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || accuracy < 0 || accuracy > 10000) return;
  const identify = (x: number, y: number) => (["ax", "fi", "se", "no", "dk", "is"] as const).find(id =>
    boundaries[id].some(([outer, ...holes]) => contains(outer, x, y) && !holes.some(ring => contains(ring, x, y))));
  const candidate = identify(longitude, latitude);
  if (!candidate) return;
  const latitudeRadius = Math.max(100, accuracy) / 111000;
  const longitudeRadius = latitudeRadius / Math.cos(latitude * Math.PI / 180);
  for (let step = 0; step < 8; step++) {
    const angle = step * Math.PI / 4;
    if (identify(longitude + Math.cos(angle) * longitudeRadius, latitude + Math.sin(angle) * latitudeRadius) !== candidate) return;
  }
  return candidate;
}
