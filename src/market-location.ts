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
  if (![latitude, longitude, accuracy].every(Number.isFinite) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || accuracy < 0) return;
  // Compare the reported uncertainty with the nearest competing catalogue.
  // Water within the uncertainty radius does not by itself make a land fix ambiguous.
  const longitudeScale = 111_000 * Math.cos(latitude * Math.PI / 180);
  const latitudeScale = 111_000;
  const marketDistances = (["ax", "fi", "se", "no", "dk", "is"] as const).map(market => {
    let nearest = Infinity;
    for (const [outer, ...holes] of boundaries[market]) {
      if (contains(outer, longitude, latitude) && !holes.some(hole => contains(hole, longitude, latitude))) return { market, distance: 0 };
      for (const ring of [outer, ...holes]) {
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const x = (ring[j][0] - longitude) * longitudeScale;
          const y = (ring[j][1] - latitude) * latitudeScale;
          const dx = (ring[i][0] - ring[j][0]) * longitudeScale;
          const dy = (ring[i][1] - ring[j][1]) * latitudeScale;
          const length = dx * dx + dy * dy;
          const t = length ? Math.max(0, Math.min(1, -(x * dx + y * dy) / length)) : 0;
          nearest = Math.min(nearest, (x + t * dx) ** 2 + (y + t * dy) ** 2);
        }
      }
    }
    return { market, distance: Math.sqrt(nearest) };
  }).sort((a, b) => a.distance - b.distance);
  const [closest, alternative] = marketDistances;
  const uncertainty = Math.max(100, accuracy);
  if (closest.distance <= Math.min(uncertainty, 2_000) && alternative.distance > uncertainty) {
    return closest.market;
  }
}
