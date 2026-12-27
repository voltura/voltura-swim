import { addDays, fresh, localClock, planDateCount, publicHoursFor, type SwimPlan } from "./availability";
import { findFacilities, foldSearchText, initialFilters, radiusOptions, type DirectoryResult, type Filters, type Point } from "./directory";
import { countyForMunicipality, municipalities, municipalityCode } from "./geography";
import { marketInfo } from "./markets";
import type { Facility } from "./model";

const optionalFilters = { operator: "", environment: "", length: 0, temperature: 0, spa: false, access: "", booking: "" } as const;
type Recovery =
  | { kind: "time"; plan: SwimPlan }
  | { kind: "radius"; radius: number; count: number }
  | { kind: "unconfirmed"; pools: { facility: Facility; sections: DirectoryResult["sections"] }[] }
  | { kind: "coverage"; municipality: string; county: string }
  | { kind: "remove"; filter: string; count: number }
  | { kind: "filters" };

export function directoryRecovery(facilities: Facility[], filters: Filters, point: Point | undefined, now: Date, online: boolean): Recovery {
  const search = (candidate: Filters, venues = facilities, includeOutsideHours = false) =>
    findFacilities(venues, candidate, "name", point, now, online, undefined, { includeOutsideHours });
  const timeFiltered = Boolean(filters.open || filters.plan);
  const candidates = timeFiltered ? search(filters, facilities, true) : [];
  if (online && timeFiltered) {
    const today = localClock(now);
    const lastDate = addDays(today.date, planDateCount - 1);
    const reference = filters.plan ?? today;
    const candidateTime = (date: string, minute: number): SwimPlan => ({ date, minute,
      ...(filters.plan?.duration && { duration: filters.plan.duration }) });
    const openings = candidates.flatMap(({ facility, sections, sectionStatuses }) => facility.upcoming ? [] :
      sections.flatMap(section => {
        const status = sectionStatuses.get(section.id);
        if (!status || status.kind !== "open" && status.kind !== "opens") return [];
        const date = status.date ?? reference.date;
        if (date > lastDate || date < today.date || date < reference.date) return [];
        // Check real admission starts and lane reopenings. Merged programme
        // hours alone can hide a second sales window or a later long swim.
        const times = new Set<number>();
        if (status.start !== undefined) times.add(status.start);
        for (const group of section.hours) {
          if (group.kind !== "swim" || !fresh(group.source, now)) continue;
          for (const window of publicHoursFor(section, group, date) ?? []) {
            if (!window.restricted) times.add(window.start);
          }
        }
        for (const schedule of section.schedules) {
          if (!schedule.checkedAt || !schedule.from || !schedule.to || date < schedule.from || date > schedule.to
            || !fresh({ url: schedule.url, checkedAt: schedule.checkedAt }, now)) continue;
          for (const window of schedule.windows ?? []) {
            if (window.date === date && window.publicLanes === 0) times.add(window.end);
          }
        }
        return [...times].filter(minute => minute < 1440 && (date > today.date || minute > today.minute)
          && (date > reference.date || minute > reference.minute)).map(minute => ({ facility, plan: candidateTime(date, minute) }));
      }));
    openings.sort((a, b) => a.plan.date.localeCompare(b.plan.date) || a.plan.minute - b.plan.minute);
    // Recheck the proposed time through the planner, including dated lane and amenity rules.
    const next = openings.find(({ facility, plan }) => search({ ...filters, open: false, plan }, [facility]).length);
    if (next) return { kind: "time", plan: next.plan };
  }
  if (filters.radius && point) {
    for (const radius of radiusOptions) {
      if (radius <= filters.radius) continue;
      const count = search({ ...filters, radius }).length;
      if (count) return { kind: "radius", radius, count };
    }
  }
  if (timeFiltered) {
    const pools = candidates.flatMap(({ facility, sections, sectionStatuses }) => {
      if (facility.upcoming) return [];
      const unconfirmed = sections.filter(section => !section.reservationOnly && !section.memberSwimming && !section.nonPublicAccess && sectionStatuses.get(section.id)?.kind === "unconfirmed");
      return unconfirmed.length ? [{ facility, sections: unconfirmed }] : [];
    });
    if (pools.length) return { kind: "unconfirmed", pools };
  }
  const query = foldSearchText(filters.query.trim());
  if (query || filters.municipality || filters.county) {
    const suffixes = foldSearchText(marketInfo.municipality).split(" / ");
    const namedMunicipality = query && municipalities.find(({ code, name, alias }) => {
      if (filters.county && countyForMunicipality(code) !== filters.county) return false;
      return [name, alias].some(label => {
        if (!label) return false;
        const folded = foldSearchText(label);
        return query === folded || suffixes.some(suffix => query === folded + " " + suffix);
      });
    });
    const municipality = filters.municipality || (namedMunicipality ? namedMunicipality.code : "");
    const county = filters.county || countyForMunicipality(municipality);
    const listings = municipality && (!query || namedMunicipality && namedMunicipality.code === municipality)
      ? facilities.some(facility => municipalityCode(facility) === municipality)
      : search({ ...initialFilters(), query: filters.query, county, municipality: filters.municipality }).length > 0;
    if (!listings) return { kind: "coverage", municipality, county };
  }
  for (const [filter, value] of Object.entries(optionalFilters) as [keyof typeof optionalFilters, string | number | boolean][]) {
    if (!filters[filter]) continue;
    const count = search({ ...filters, [filter]: value }).length;
    if (count) return { kind: "remove", filter, count };
  }
  for (const filter of filters.amenities) {
    if (filter === "accessible") continue;
    const amenities = new Set(filters.amenities);
    amenities.delete(filter);
    const count = search({ ...filters, amenities }).length;
    if (count) return { kind: "remove", filter, count };
  }
  return { kind: "filters" };
}
