import { marketInfo } from "./markets.ts";
import { availability, fresh, localClock, minutesUntilLocalTime, plannedSwimWindows, publicHoursFor, swimmingMinutes, swimProgrammeKey, type SharedSwimPlan } from "./availability";
import { countyForMunicipality, countyName, municipalityAlias, municipalityCode, municipalityName } from "./geography";
import { facilityAmenity, swimmingLength, type AmenityKey, type Facility, type Hours, type Pool, type Section } from "./model";
import { distance, type Point } from "./location";
import type { PoolRatings } from "./ratings";

export { directions, distance, type Point } from "./location";
export type Filters = {
  query: string; open: boolean | 60 | 90 | 120; spa: boolean; environment: "" | Exclude<Section["environment"], "mixed">;
  access: "" | "withoutMembership" | "memberSwimming";
  booking: "" | "hideBookingOnly" | "bookingRequired";
  length: number; temperature: number; amenities: Set<AmenityKey>; operator: string; plan?: SharedSwimPlan;
  county: string; municipality: string; radius: number;
  exclude?: string;
};
export const initialFilters = (): Filters => ({ query: "", open: false, spa: false, environment: "", access: "", booking: "", length: 0, temperature: 0, amenities: new Set(), operator: "", county: "", municipality: "", radius: 0 });
export const radiusOptions = [10, 25, 50, 100] as const;
export type Sort = "availability" | "name" | "nearest" | "nearest-open" | "popular";
type SwimMatch = ReturnType<typeof plannedSwimWindows>[number] & { hours: Hours };

export const foldSearchText = (text: string) => text.normalize("NFD").replace(/[\p{M}\u00ad]/gu, "").toLowerCase()
  .replaceAll("ø", "o").replaceAll("æ", "ae").replaceAll("þ", "th").replaceAll("ð", "d");
function matchesProgramme(section: Section, group: Hours, pool: Pool) {
  const matchesBasin = (candidate: Pool) => (!group.poolName || candidate.name === group.poolName)
    && (!group.poolLength || swimmingLength(candidate) === group.poolLength);
  if (!matchesBasin(pool)) return false;
  if (!group.poolKind || pool.kind === group.poolKind) return true;
  // A programme can describe the activity, e.g. family swimming in
  // Karlskrona's 25 m lap pool. Disambiguate by kind only where possible.
  return Boolean(group.poolName || group.poolLength)
    && !section.pools.some(candidate => matchesBasin(candidate) && candidate.kind === group.poolKind);
}
type Opening = ReturnType<typeof availability>;

// A common entrance can serve pools on different schedules. Prefer the
// area responsible for the public opening when the pin cannot distinguish them.
export function matchesOpening(area: Opening | undefined, summary: Opening) {
  if (!area || area.kind !== summary.kind || area.entryUnknown !== summary.entryUnknown) return false;
  if (area.kind === "open") return area.end === summary.end && area.lastEntry === summary.lastEntry;
  if (area.kind === "opens" || area.kind === "booking") return area.date === summary.date && area.start === summary.start;
  return true;
}

export function candidateArrivalMinutes(section: Section, date: string, now: Date) {
  // Check real admission starts and lane reopenings. Merged programme
  // hours alone can hide a second sales window or a later long swim.
  const times = new Set<number>();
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
  return times;
}

const compareName = new Intl.Collator(marketInfo.language).compare;
export function findFacilities(facilities: Facility[], filters: Filters, sort: Sort, location: Point | undefined, now: Date, online: boolean,
  ratings?: PoolRatings, { includeSection, includeOutsideHours = false }: {
    includeSection?: (section: Section) => boolean; includeOutsideHours?: boolean;
  } = {}) {
  if (filters.plan?.length && !filters.length || filters.plan?.temperature && !filters.temperature) {
    filters = { ...filters, length: filters.length || filters.plan?.length || 0,
      temperature: filters.temperature || filters.plan?.temperature || 0 };
  }
  const query = foldSearchText(filters.query).trim().replace(/\s+/gu, " ");
  const terms = query.split(" ").filter(Boolean);
  const suffix = foldSearchText(marketInfo.municipality).split(" / ").find(name => query.endsWith(" " + name));
  const namedArea = suffix ? query.slice(0, -suffix.length - 1) : "";
  const amenities = [...filters.amenities];
  const visitTime = filters.plan ?? localClock(now);
  const at = filters.open === true || filters.plan ? visitTime : undefined;
  const openingWithin = !filters.plan && typeof filters.open === "number" ? filters.open : 0;
  if (filters.radius && !location) return [];
  const result = facilities.flatMap(facility => {
    if (facility.id === filters.exclude || filters.operator && facility.operator !== filters.operator) return [];
    const code = municipalityCode(facility);
    if (filters.county && countyForMunicipality(code) !== filters.county || filters.municipality && code !== filters.municipality) return [];
    const candidateSections = filters.spa ? facility.sections.filter(section => section.spaSource) : facility.sections;
    const offersAmenities = (date: string) => amenities.every(key =>
      facilityAmenity(facility, key, date, candidateSections).available === true);
    if (!candidateSections.length || (!openingWithin || includeOutsideHours) && !offersAmenities(visitTime.date)) return [];
    const eligiblePool = (pool: Pool) => !pool.restricted && (!filters.length || swimmingLength(pool) === filters.length)
      && (!filters.temperature || (pool.temperature?.[0] ?? pool.temperatureMinimum ?? -Infinity) >= filters.temperature);
    const matchingPools = (section: Section) => section.pools.filter(eligiblePool);
    const datedWindows = (section: Section, date = visitTime.date) => section.schedules.flatMap(schedule => {
      if (!schedule.checkedAt || !fresh({ url: schedule.url, checkedAt: schedule.checkedAt }, now)
        || !schedule.from || !schedule.to || date < schedule.from || date > schedule.to) return [];
      return (schedule.windows ?? []).filter(window => window.date === date && window.publicLanes !== null)
        .map(window => ({ length: schedule.length, window }));
    });
    const currentWindows = (section: Section, time = visitTime) => datedWindows(section, time.date)
      .filter(({ window }) => window.start <= time.minute && time.minute < window.end);
    const swimmingPoolCount = (section: Section, length: number | undefined) => section.pools.reduce((count, entry) =>
      count + (!entry.restricted && swimmingLength(entry) === length ? entry.quantity ?? 1 : 0), 0);
    const sections = candidateSections.filter(section => {
      if (includeSection && !includeSection(section)) return false;
      if (filters.radius && location && (!section.location || distance(location, section.location) > filters.radius)) return false;
      if (filters.environment && section.environment !== filters.environment && section.environment !== "mixed") return false;
      if (filters.access && Boolean(section.memberSwimming) !== (filters.access === "memberSwimming")) return false;
      if (filters.booking && Boolean(section.reservationOnly) !== (filters.booking === "bookingRequired")) return false;
      if (filters.length || filters.temperature) {
        return matchingPools(section).length > 0;
      }
      return true;
    });
    if (!sections.length) return [];
    if (terms.length) {
      const searchable = foldSearchText([facility.name, ...(facility.aliases ?? []), facility.municipality, municipalityName(code), municipalityAlias(code), countyName(countyForMunicipality(code)), facility.operator, facility.hotel,
        ...sections.flatMap(section => [section.name, section.spaName, section.address, section.district])].join(" "));
      const municipalityMatch = namedArea && [municipalityName(code), municipalityAlias(code)]
        .some(name => name && (foldSearchText(name) === namedArea || namedArea.endsWith(" " + foldSearchText(name))));
      const requiredTerms = municipalityMatch ? terms.slice(0, -1) : terms;
      if (!requiredTerms.every(term => searchable.includes(term))) return [];
    }
    const includeHours = (section: Section, group: Hours) => {
      if (filters.plan?.programme && swimProgrammeKey(group) !== filters.plan.programme) return false;
      if (group.facilityOnly && (filters.length || filters.temperature || filters.plan?.length || filters.plan?.temperature)) return false;
      if (!filters.length && !filters.temperature) return true;
      const pools = matchingPools(section);
      if (group.poolName || group.poolLength || group.poolKind) return pools.some(pool => matchesProgramme(section, group, pool));
      // When dedicated pool hours exist, broad hours cannot extend them.
      return !section.hours.some(hours => hours.kind === "swim" && (hours.poolName || hours.poolLength || hours.poolKind)
        && pools.some(pool => matchesProgramme(section, hours, pool)));
    };
    const sectionStatuses = new Map(sections.map(section => [section.id, availability(facility, now, online, [section], visitTime, includeHours)]));
    const planMatches = new Map<string, SwimMatch>();
    const plan = filters.plan;
    const swimMatches = (section: Section, arrival: SharedSwimPlan) => {
      const laneClosures = datedWindows(section, arrival.date).filter(({ window }) => window.publicLanes === 0);
      return section.hours.flatMap(hours => {
        if (hours.kind !== "swim" || !includeHours(section, hours)) return [];
        const pools = matchingPools(section).filter(pool => matchesProgramme(section, hours, pool));
        const lengths = hours.facilityOnly ? [] : hours.poolLength ? [hours.poolLength] : filters.length ? [filters.length]
          : [...new Set(pools.map(swimmingLength))];
        // An early admission gate can close just as the swim starts. Check
        // the water time, including the first minute of an untimed visit.
        return plannedSwimWindows(section, hours, now, arrival).filter(({ swimFrom }) => !lengths.length
          || lengths.some(length => !length || !hours.poolName && swimmingPoolCount(section, length) > 1 || !laneClosures.some(closure =>
            closure.length === length && swimFrom < closure.window.end
            && swimmingMinutes(arrival.date, swimFrom, closure.window.start) < (arrival.duration ?? 1)
            && swimmingMinutes(arrival.date, closure.window.start, closure.window.end) > 0)))
          .map(window => ({ ...window, hours }));
      });
    };
    if (plan && !includeOutsideHours) for (const section of sections) {
      if (sectionStatuses.get(section.id)?.kind !== "open") continue;
      const matches = swimMatches(section, plan);
      matches.sort((a, b) => a.swimFrom - b.swimFrom || b.end - a.end
        || (b.lastEntry ?? b.end) - (a.lastEntry ?? a.end));
      if (matches[0]) planMatches.set(section.id, matches[0]);
    }
    let shiftedOpening = false;
    const availableSections = !includeOutsideHours && (filters.open || filters.plan)
      ? sections.filter(section => {
        if (plan) return planMatches.has(section.id);
        const status = sectionStatuses.get(section.id)!;
        // A short opening window can cross midnight into a different outage day.
        if (openingWithin && !offersAmenities(status.date ?? visitTime.date)) return false;
        const checkLanes = (filters.length || filters.temperature) && section.schedules.length;
        const date = status.date ?? visitTime.date;
        const within = (minute: number) => (minutesUntilLocalTime(now, date, minute, true) ?? Infinity) <= openingWithin;
        if (status.kind !== "open" && (!openingWithin || status.kind !== "opens" || status.entryUnknown
          || status.date === undefined || status.start === undefined || !within(status.start))) return false;
        if (!checkLanes) return true;
        const arrival = status.kind === "open" ? visitTime : { date, minute: status.start! };
        if (swimMatches(section, arrival).length) return true;
        if (!openingWithin) return false;
        // A verified lane closure can end before the requested deadline.
        // Recheck admission as well as lanes, including later sales windows.
        const start = [...candidateArrivalMinutes(section, date, now)].sort((a, b) => a - b)
          .find(minute => minute > arrival.minute && minute < 1440 && within(minute) && swimMatches(section, { date, minute }).length);
        if (start === undefined) return false;
        shiftedOpening = true;
        sectionStatuses.set(section.id, { kind: "opens", date, start, today: status.today });
        return true;
      })
      : sections;
    if (!availableSections.length) return [];
    const statusSections = availableSections;
    let status = statusSections.length === 1 ? sectionStatuses.get(statusSections[0].id)!
      : availability(facility, now, online, statusSections, visitTime, includeHours);
    if (shiftedOpening && statusSections.length > 1) {
      // The unadjusted entrance summary may include a time when no lanes were available.
      const areas = statusSections.map(section => sectionStatuses.get(section.id)!);
      const open = areas.filter(area => area.kind === "open").sort((a, b) => (b.end ?? 0) - (a.end ?? 0))[0];
      const next = open ?? areas.sort((a, b) => a.date!.localeCompare(b.date!) || a.start! - b.start!)[0];
      status = { ...next, today: status.today };
    }
    if (!includeOutsideHours && at && status.kind !== "open") return [];
    const entrances = location ? availableSections.flatMap(section => {
      const area = sectionStatuses.get(section.id);
      if (!section.location || area?.kind !== status.kind || area.entryUnknown !== status.entryUnknown) return [];
      return [{ section, km: distance(location, section.location), preferred: !plan && matchesOpening(area, status) }];
    }).sort((a, b) => a.km - b.km || Number(b.preferred) - Number(a.preferred)) : [];
    const closest = entrances[0];
    const nearestSection = closest?.section;
    const target = nearestSection ?? availableSections.find(section => section.address) ?? availableSections[0];
    const chosen = planMatches.get(target.id);
    const laneLength = filters.length || chosen?.hours.poolLength;
    const laneInfo: { length: number | undefined; count: number }[] = [];
    if (plan && chosen && !chosen.hours.facilityOnly && target.schedules.length) {
      // A schedule identifies lanes by length only. For a particular basin,
      // activity or minimum temperature, every possible pool of that length
      // must match. Keep unrelated counts on the separately linked schedules.
      const specific = chosen.hours.poolName || chosen.hours.poolKind || filters.temperature;
      const canAssign = (length?: number) => {
        if (!specific) return true;
        if (!length) return false;
        const possible = target.pools.filter(pool => !pool.restricted && swimmingLength(pool) === length);
        return possible.length > 0 && possible.every(pool => eligiblePool(pool) && matchesProgramme(target, chosen.hours, pool));
      };
      const counts = new Map<number | undefined, number | null>();
      for (const { length, window } of currentWindows(target, { date: plan.date, minute: chosen.swimFrom })) {
        if (laneLength && length !== laneLength || window.publicLanes === null) continue;
        if (!canAssign(length)) continue;
        const previous = counts.get(length);
        counts.set(length, previous === undefined || previous === window.publicLanes ? window.publicLanes : null);
      }
      for (const [length, count] of counts) if (count !== null) laneInfo.push({ length, count });
    }
    // Sort by the very same entrance time the visitor sees on the card.
    const shown = nearestSection && !plan ? sectionStatuses.get(nearestSection.id)! : status;
    return [{ facility, sections: availableSections, sectionStatuses, status: shown, poolSetting: filters.environment, km: closest?.km ?? Infinity,
      showStatusTimetables: !plan && !filters.open && !filters.length && !filters.temperature,
      nearestSection, planned: plan, planMatches, laneInfo,
      visitDate: openingWithin && shown.date ? shown.date : visitTime.date,
      plannedLength: plan ? filters.length : 0, plannedTemperature: plan ? filters.temperature : 0 }];
  });
  const rank = { open: 0, opens: 1, booking: 2, closed: 3, unconfirmed: 4 };
  const order = sort === "nearest-open" && !location ? "availability" : sort;
  return result.sort((a, b) => {
    if (order === "nearest-open") {
      const byOpen = Number(b.status.kind === "open") - Number(a.status.kind === "open");
      if (byOpen) return byOpen;
    }
    if (order === "nearest" || order === "nearest-open") {
      return (a.km - b.km) || compareName(a.facility.name, b.facility.name);
    }
    if (order === "popular") {
      const first = ratings?.get(a.facility.id);
      const second = ratings?.get(b.facility.id);
      return (second?.average ?? 0) - (first?.average ?? 0) || (second?.count ?? 0) - (first?.count ?? 0)
        || compareName(a.facility.name, b.facility.name);
    }
    if (order === "availability") {
      const byStatus = rank[a.status.kind] - rank[b.status.kind];
      if (byStatus) return byStatus;
      if (a.status.kind === "opens") {
        const byOpening = (a.status.date ?? "").localeCompare(b.status.date ?? "") || (a.status.start ?? 0) - (b.status.start ?? 0);
        if (byOpening) return byOpening;
      }
    }
    return compareName(a.facility.name, b.facility.name);
  });
}

export type DirectoryResult = ReturnType<typeof findFacilities>[number];

export function directionDestinations(sections: Section[]) {
  const addressKey = (address?: string) => address?.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("sv");
  const addressesAtPin = new Map<string, Set<string>>();
  for (const section of sections) {
    const address = addressKey(section.address);
    if (!address || !section.location) continue;
    const pin = section.location.join(",");
    const addresses = addressesAtPin.get(pin) ?? new Set<string>();
    addresses.add(address);
    addressesAtPin.set(pin, addresses);
  }
  const groups = new Map<string, Section[]>();
  for (const section of sections) {
    const pin = section.location?.join(",");
    const atPin = pin ? addressesAtPin.get(pin) : undefined;
    const address = addressKey(section.address) || (atPin?.size === 1 ? [...atPin][0] : undefined);
    if (!address && !pin) continue;
    const key = address ? "address:" + address : "pin:" + pin;
    const group = groups.get(key);
    if (group) group.push(section);
    else groups.set(key, [section]);
  }
  return [...groups.values()].map(group => {
    const address = group.find(section => section.address?.trim())?.address?.trim();
    const pins = group.flatMap(section => section.location ? [section.location] : []);
    const firstPin = pins[0]?.join(",");
    const location = firstPin && pins.every(pin => pin.join(",") === firstPin) && (addressesAtPin.get(firstPin)?.size ?? 0) <= 1
      ? pins[0] : undefined;
    return { sections: group, address, location };
  });
}
