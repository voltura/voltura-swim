import { countyForMunicipality, municipalityAlias } from "./geography.ts";
import { availability, fresh, localClock, minutesUntilLocalTime, plannedSwimWindows, swimProgrammeKey, type SharedSwimPlan } from "./availability";
import { countyName, municipalityCode } from "./geography";
import { facilityAmenity, swimmingLength, type AmenityKey, type Facility, type Hours, type Section } from "./model";
import { distance, type Point } from "./location";
import type { PoolRatings } from "./ratings";

export { distance, type Point } from "./location";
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

export const foldSearchText = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const compareName = new Intl.Collator("sv").compare;
export function findFacilities(facilities: Facility[], filters: Filters, sort: Sort, location: Point | undefined, now: Date, online: boolean,
  ratings?: PoolRatings, { includeSection, includeOutsideHours = false }: {
    includeSection?: (section: Section) => boolean; includeOutsideHours?: boolean;
  } = {}) {
  const terms = foldSearchText(filters.query).split(/\s+/u).filter(Boolean);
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
    if (!candidateSections.length || amenities.some(key => facilityAmenity(facility, key, visitTime.date, candidateSections).available !== true)) return [];
    const matchingPools = (section: Section) => section.pools.filter(pool => !pool.restricted && (!filters.length || swimmingLength(pool) === filters.length)
      && (!filters.temperature || (pool.temperature?.[0] ?? pool.temperatureMinimum ?? -Infinity) >= filters.temperature));
    const datedWindows = (section: Section) => !at ? [] : section.schedules.flatMap(schedule => {
      if (!schedule.checkedAt || !fresh({ url: schedule.url, checkedAt: schedule.checkedAt }, now)
        || !schedule.from || !schedule.to || at.date < schedule.from || at.date > schedule.to) return [];
      return (schedule.windows ?? []).filter(window => window.date === at.date && window.publicLanes !== null)
        .map(window => ({ length: schedule.length, window }));
    });
    const currentWindows = (section: Section) => at ? datedWindows(section)
      .filter(({ window }) => window.start <= at.minute && at.minute < window.end) : [];
    const swimmingPoolCount = (section: Section, length: number | undefined) => section.pools.reduce((count, entry) =>
      count + (!entry.restricted && swimmingLength(entry) === length ? entry.quantity ?? 1 : 0), 0);
    const sections = candidateSections.filter(section => {
      if (includeSection && !includeSection(section)) return false;
      if (filters.radius && location && (!section.location || distance(location, section.location) > filters.radius)) return false;
      if (filters.environment && section.environment !== filters.environment && section.environment !== "mixed") return false;
      if (filters.access && Boolean(section.memberSwimming) !== (filters.access === "memberSwimming")) return false;
      if (filters.booking && Boolean(section.reservationOnly) !== (filters.booking === "bookingRequired")) return false;
      if (filters.length || filters.temperature) {
        const pools = matchingPools(section);
        const blocked = (filters.plan?.duration && !includeOutsideHours ? [] : currentWindows(section))
          .filter(item => item.length && item.window.publicLanes === 0)
          .map(item => item.length);
        return pools.some(pool => !blocked.includes(swimmingLength(pool)) || swimmingPoolCount(section, swimmingLength(pool)) > 1);
      }
      return true;
    });
    if (!sections.length) return [];
    if (terms.length) {
      const searchable = foldSearchText([facility.name, ...(facility.aliases ?? []), facility.municipality, municipalityAlias(code), countyName(countyForMunicipality(code)), facility.operator, facility.hotel,
        ...sections.flatMap(section => [section.name, section.spaName, section.address, section.district])].join(" "));
      if (!terms.every(term => searchable.includes(term))) return [];
    }
    const includeHours = (section: Section, group: Hours) => {
      if (filters.plan?.programme && swimProgrammeKey(group) !== filters.plan.programme) return false;
      if (group.facilityOnly && (filters.length || filters.temperature || filters.plan?.length || filters.plan?.temperature)) return false;
      if (!filters.length && !filters.temperature) return true;
      const pools = matchingPools(section);
      if (group.poolName) return pools.some(pool => pool.name === group.poolName);
      if (group.poolLength) return pools.some(pool => swimmingLength(pool) === group.poolLength);
      if (group.poolKind) return pools.some(pool => pool.kind === group.poolKind);
      // When dedicated pool hours exist, broad hours cannot extend them.
      return !section.hours.some(hours => hours.kind === "swim" &&
        pools.some(pool => hours.poolName === pool.name ||
          hours.poolLength === swimmingLength(pool) && Boolean(hours.poolLength) || hours.poolKind === pool.kind && Boolean(pool.kind)));
    };
    const sectionStatuses = new Map(sections.map(section => [section.id, availability(facility, now, online, [section], visitTime, includeHours)]));
    const planMatches = new Map<string, SwimMatch>();
    const plan = filters.plan;
    if (plan && !includeOutsideHours) for (const section of sections) {
      if (sectionStatuses.get(section.id)?.kind !== "open") continue;
      const duration = plan.duration;
      const laneClosures = duration ? datedWindows(section).filter(({ window }) => window.publicLanes === 0) : [];
      const matches = section.hours.flatMap(hours => {
        if (hours.kind !== "swim" || !includeHours(section, hours)) return [];
        const pools = matchingPools(section).filter(pool => (!hours.poolName || pool.name === hours.poolName)
          && (!hours.poolLength || swimmingLength(pool) === hours.poolLength) && (!hours.poolKind || pool.kind === hours.poolKind));
        const lengths = hours.facilityOnly ? [] : hours.poolLength ? [hours.poolLength] : filters.length ? [filters.length]
          : [...new Set(pools.map(swimmingLength))];
        return plannedSwimWindows(section, hours, now, plan).filter(({ swimFrom }) => !duration || !lengths.length
          || lengths.some(length => !length || !hours.poolName && swimmingPoolCount(section, length) > 1 || !laneClosures.some(closure =>
            closure.length === length && closure.window.start < swimFrom + duration && swimFrom < closure.window.end)))
          .map(window => ({ ...window, hours }));
      });
      matches.sort((a, b) => a.swimFrom - b.swimFrom || b.end - a.end);
      if (matches[0]) planMatches.set(section.id, matches[0]);
    }
    const availableSections = !includeOutsideHours && (filters.open || filters.plan)
      ? sections.filter(section => {
        if (plan) return planMatches.has(section.id);
        const status = sectionStatuses.get(section.id)!;
        if (status.kind === "open") return true;
        if (!openingWithin || status.kind !== "opens" || status.date === undefined || status.start === undefined) return false;
        return (minutesUntilLocalTime(now, status.date, status.start, true) ?? Infinity) <= openingWithin;
      })
      : sections;
    if (!availableSections.length) return [];
    const statusSections = !includeOutsideHours && (openingWithin || plan) ? availableSections : sections;
    const status = statusSections.length === 1 ? sectionStatuses.get(statusSections[0].id)!
      : availability(facility, now, online, statusSections, visitTime, includeHours);
    if (!includeOutsideHours && at && status.kind !== "open") return [];
    const laneInfo = filters.plan ? availableSections.flatMap(section => currentWindows(section).flatMap(({ length, window }) =>
      (!filters.length || length === filters.length) && window.publicLanes !== null ? [{ length, count: window.publicLanes }] : [])) : [];
    const entrances = location ? availableSections.filter(section => sectionStatuses.get(section.id)?.kind === status.kind).map(section => ({
      section, km: section.location ? distance(location, section.location) : Infinity,
    })).sort((a, b) => a.km - b.km) : [];
    const closest = entrances[0];
    return [{ facility, sections: availableSections, sectionStatuses, status, poolSetting: filters.environment, km: closest?.km ?? Infinity,
      showStatusTimetables: !plan && !filters.open && !filters.length && !filters.temperature,
      nearestSection: closest && Number.isFinite(closest.km) ? closest.section : undefined, planned: plan, planMatches, laneInfo,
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

export function directions(provider: "google" | "apple", point: Point | undefined, address: string | undefined) {
  const destination = point?.join(",") || address;
  if (!destination) return "";
  const encoded = encodeURIComponent(destination);
  return provider === "apple"
    ? `https://maps.apple.com/directions?destination=${encoded}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encoded}&dir_action=navigate`;
}
