import { countyForMunicipality, municipalityCode } from "./geography.ts";
import { marketInfo } from "./markets.ts";
import { distance, type Point } from "./location.ts";
import type { Facility } from "./model.ts";
import type { PoolRatings } from "./ratings.ts";

export type CoverageSort = "name" | "count" | "popular" | "nearest";
type Area = { code: string; name: string };
type AreaTotals = { count: number; rated: number; totalRating: number; nearest: number };

const byName = new Intl.Collator(marketInfo.language).compare;

export function summarizeCoverage(facilities: readonly Facility[], ratings: PoolRatings, point?: Point, spaOnly = false) {
  const totals = new Map<string, AreaTotals>();
  const listed = new Set<string>();
  for (const facility of facilities) {
    if (listed.has(facility.id)) continue;
    listed.add(facility.id);
    const municipality = municipalityCode(facility);
    if (!municipality) continue;
    const rating = ratings.get(facility.id);
    let nearest = Infinity;
    if (point) for (const section of facility.sections) {
      if (section.location && (!spaOnly || section.spaSource)) nearest = Math.min(nearest, distance(point, section.location));
    }
    for (const code of [countyForMunicipality(municipality), municipality]) {
      const area = totals.get(code) ?? { count: 0, rated: 0, totalRating: 0, nearest: Infinity };
      area.count++;
      area.nearest = Math.min(area.nearest, nearest);
      if (rating?.count) {
        area.rated++;
        area.totalRating += rating.average;
      }
      totals.set(code, area);
    }
  }
  return { totals, listedCount: listed.size };
}

export function areaAverage(area?: AreaTotals) {
  return area?.rated ? area.totalRating / area.rated : undefined;
}

export function sortCoverageAreas(items: readonly Area[], totals: ReadonlyMap<string, AreaTotals>, sort: CoverageSort) {
  return [...items].sort((a, b) => {
    const first = totals.get(a.code);
    const second = totals.get(b.code);
    const difference = sort === "count" ? (second?.count ?? 0) - (first?.count ?? 0)
      : sort === "popular" ? (areaAverage(second) ?? 0) - (areaAverage(first) ?? 0)
      : sort === "nearest" ? (first?.nearest ?? Infinity) - (second?.nearest ?? Infinity) : 0;
    return difference || byName(a.name, b.name);
  });
}
