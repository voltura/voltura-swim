import reviewedAbsences from "../data/reviewed-amenity-absences.json" with { type: "json" };
import reviewedSpas from "../data/reviewed-spas.json" with { type: "json" };
import { noticeApplies } from "./availability.ts";

export const stockholmOperator = "Stockholms stad";

export type Source = { url: string; checkedAt: string; referenceDate?: string };
export function admissionVisible(source: Source, now: Date) {
  const age = now.getTime() - Date.parse(source.checkedAt);
  return age >= 0 && age <= 24 * 60 * 60_000;
}

export type Interval = {
  start: number;
  end: number;
  restricted?: boolean;
  /** Restricted ordinary water time after walk-up ticket sales stop; not a universal entry cutoff. */
  ticketSalesClosed?: true;
  /** Operator explicitly offers this restricted session to individual public bookings; not live inventory. */
  publicBookable?: true;
  note?: string;
};
export type Hours = {
  label: string;
  kind: "swim" | "gym" | "entry";
  poolKind?: Pool["kind"];
  poolLength?: number;
  poolName?: string;
  /** Published venue timetable, not evidence for any individual basin. */
  facilityOnly?: true;
  /** Separate fixed bookings, not one continuous admission window. */
  bookingSlots?: true;
  // Recurring published session boundaries, independent of dated availability.
  weeklyBookingSlots?: true;
  entryBeforeSwim?: true;
  closedOnEvenWeekday?: number;
  week: (Interval[] | null)[];
  validFrom?: string;
  validTo?: string;
  notes: string[];
  source: Source;
};
export type HolidayRule = { name: string; kind: "regular" | "closed" | "cap"; start?: number; end?: number };
export type DateOverride = {
  from: string; to: string; label?: string; kind?: Hours["kind"]; intervals?: Interval[]; floor?: number; cap?: number; unconfirmed?: true;
};
export type Pool = {
  name: string;
  quantity?: number;
  length?: number;
  swimLength?: number;
  width?: number;
  depth?: [number, number];
  depthMaximum?: number;
  depthApproximate?: number;
  temperature?: [number, number];
  temperatureApproximate?: number;
  // A weather-dependent range describes typical conditions, not a guaranteed minimum.
  temperatureRangeApproximate?: [number, number];
  temperatureSource?: Source;
  temperatureMinimum?: number;
  temperatureMinimumSource?: Source;
  lanes?: number;
  lanesSource?: Source;
  kind?: "lap" | "teaching" | "diving" | "leisure";
  restricted?: true;
};
export const swimmingLength = (pool: Pool) => pool.swimLength ?? pool.length;

export function poolDepth(section: Section, pool: Pool): Pick<Pool, "depth" | "depthMaximum" | "depthApproximate"> {
  // Qualify only the exact old measurements in cached catalogues. Björndammen's
  // 0.7 m refers to the adjacent children's area, not the main basin.
  const [low, high] = pool.depth ?? [];
  if (section.id === "bjorndammens-simhall" && pool.name === "Simbassäng" && low === 0.7 && high === 1.4) {
    return { depthMaximum: high };
  }
  if (low === high && (
    section.id === "fagerstahallen" && pool.name === "Undervisningsbassängen" && high === 0.8 ||
    section.id === "ratansbadet" && pool.name === "Lilla bassängen" && high === 0.9
  )) return { depthApproximate: high };
  return pool;
}

export function publicLapLengths(facility: Facility) {
  const lengths = facility.sections.flatMap(section => section.pools
    .filter(pool => pool.kind === "lap" && !pool.restricted)
    .map(swimmingLength)
    .filter((length): length is number => typeof length === "number" && length > 0));
  return [...new Set(lengths)].sort((a, b) => a - b);
}
export type Amenity = { available: boolean | null; count?: number; source?: Source; validTo?: string; guidance?: string };
export const visitorAmenityKeys = ["divingTower", "cafe", "accessible", "relaxArea"] as const;
type VisitorAmenityKey = (typeof visitorAmenityKeys)[number];
export const amenityKeys = ["sauna", "hotTub", "gym", "classes", "babysim", ...visitorAmenityKeys] as const;
export type AmenityKey = (typeof amenityKeys)[number];
export type Notice = {
  text: string;
  url: string;
  from?: string;
  to?: string;
  ongoing?: true;
  unavailableAmenities?: AmenityKey[];
};
export type LaneWindow = {
  date: string;
  start: number;
  end: number;
  publicLanes: number | null;
  activities: string[];
};
export type Schedule = {
  title: string;
  url: string;
  from?: string;
  to?: string;
  length?: number;
  windows?: LaneWindow[];
  checkedAt?: string;
};
export type Section = {
  spaSource?: string;
  spaName?: string;
  id: string;
  name: string;
  environment: "indoor" | "outdoor" | "mixed";
  address?: string;
  district?: string;
  website?: string;
  contact?: { phone?: string; email?: string; facebook?: string; source: string; phoneSource?: string; emailSource?: string };
  location?: [number, number];
  hours: Hours[];
  holidays: HolidayRule[];
  exceptions: DateOverride[];
  closure?: Notice;
  notices: Notice[];
  pools: Pool[];
  poolCount?: number;
  amenities: Record<Exclude<AmenityKey, "babysim" | VisitorAmenityKey>, Amenity> & Partial<Record<"babysim" | VisitorAmenityKey, Amenity>>;
  schedules: Schedule[];
  booking: { title: string; url: string }[];
  photos?: { url: string; preview?: string; source: string; caption: string; publisher?: string; credit?: string; cover?: boolean;
    license?: { name: string; url: string } }[];
  visit?: { notes: string[]; links: { title: string; url: string }[] };
  admission?: (Source & { title: string; scope?: string; prices: string[]; terms: string[] })[];
  sources: { hours: Source; facts: Source; status?: Source; details?: Source; directory?: Source; amenities?: Source; booking?: Source; membership?: Source; spa?: Source; poolMeasurements?: Source; accessibility?: Source; visit?: Source; contact?: Source };
  outdoorStatusRequired?: boolean;
  statusRequired?: boolean;
  reservationOnly?: boolean;
  memberSwimming?: true;
  nonPublicAccess?: "privateHire" | "schoolClubOnly" | "bookingRequired";
};
export type Facility = {
  id: string;
  name: string;
  municipality: string;
  municipalityCode?: string;
  operator: string;
  hotel?: string;
  directory: string;
  sections: Section[];
  alternative?: string;
  aliases?: string[];
  upcoming?: boolean;
  babysim?: Source & { validTo?: string };
  classes?: { source: Source; date: string; sessions: { name: string; start: number; end: number }[] };
};
export type Coverage = { municipalityCode: string; status: "in review" | "coverage verified" | "reviewed with no eligible pool"; sources: string[]; reviewedAt?: string };
export type Catalog = {
  version: 1;
  market?: string;
  generatedAt: string;
  directories: Source[];
  facilities: Facility[];
  cardThumbnails?: Record<string, string>;
  coverage?: Coverage[];
};

// A firsthand negative is distinct from silence on an operator page. Apply it
// to the same section in fresh imports and in older cached catalogues.
export function applyReviewedAbsences(facilities: Facility[]) {
  for (const { sectionId, amenity, poolName } of reviewedAbsences) {
    const key = amenityKeys.find(item => item === amenity);
    if (!poolName && !key) throw new Error("Unknown reviewed amenity: " + amenity);
    for (const facility of facilities) {
      const section = facility.sections.find(item => item.id === sectionId);
      if (!section) continue;
      if (poolName) section.pools = section.pools.filter(pool => pool.name !== poolName);
      else if (key) section.amenities[key] = { available: false };
    }
  }
}

export function applyReviewedSpas(facilities: Facility[]) {
  const sources = new Map<string, { url: string; name?: string }>(Object.entries(reviewedSpas));
  for (const facility of facilities) {
    for (const section of facility.sections) {
      const spa = sources.get(section.id);
      section.spaSource = spa?.url;
      section.spaName = spa?.name;
    }
  }
}

export function backfillReviewedSpas(facilities: Facility[]) {
  // Releases produced before spa classification still work with the bundled review.
  if (!facilities.some(facility => facility.sections.some(section => section.spaSource))) {
    applyReviewedSpas(facilities);
  }
}

export function normalizeCatalogueTemperatures(catalogue: Catalog) {
  for (const facility of catalogue.facilities) {
    for (const section of facility.sections) {
      for (const pool of section.pools) {
        // Previously cached catalogues can contain a number for an exact temperature.
        const temperature: unknown = pool.temperature;
        if (typeof temperature === "number" && Number.isFinite(temperature)) {
          pool.temperature = [temperature, temperature];
        }
      }
    }
  }
}

function activeAmenityOutage(section: Section, key: AmenityKey, date: string) {
  return [section.closure, ...section.notices].find(notice =>
    notice?.unavailableAmenities?.includes(key) && noticeApplies(notice, date));
}

export function sectionAmenity(section: Section, key: AmenityKey, date?: string): Amenity {
  if (date && activeAmenityOutage(section, key, date)) return { available: false };
  return documentedAmenity(section, key, date);
}

// A dated course stops being evidence after its final day. A temporary outage,
// by contrast, affects visitors on that date but does not erase the evidence.
export function documentedAmenity(section: Section, key: AmenityKey, date?: string): Amenity {
  const entry = section.amenities[key];
  if (date && entry?.validTo && date > entry.validTo) return { available: null };
  return entry ?? {
    available: key === "divingTower" && section.pools.some(pool => /\bhopptorn(?:et|s\p{L}+)?\b/iu.test(pool.name)) ? true : null,
  };
}

export function confirmedAmenitySetting(facility: Facility, key: AmenityKey, date?: string, sections = facility.sections) {
  const settings = new Set(sections.filter(section => sectionAmenity(section, key, date).available === true)
    .map(section => section.environment));
  const [setting] = settings;
  return settings.size === 1 && setting !== "mixed" ? setting : undefined;
}

export function facilityProgrammeSource(facility: Facility, key: AmenityKey, date?: string) {
  if (key === "babysim" && facility.babysim && (!date || !facility.babysim.validTo || date <= facility.babysim.validTo)) {
    return facility.babysim;
  }
  if (key === "classes" && facility.classes?.sessions.length && (!date || facility.classes.date === date)) {
    return facility.classes.source;
  }
}

export function facilityAmenity(facility: Facility, key: AmenityKey, date?: string, sections = facility.sections): Amenity {
  const allSectionsAffected = date && sections.length > 0 &&
    (key === "babysim" || key === "classes") &&
    sections.every(section => activeAmenityOutage(section, key, date));
  if (!allSectionsAffected && sections.length === facility.sections.length) {
    const source = facilityProgrammeSource(facility, key, date);
    if (source) return key === "babysim" ? { available: true, source } : { available: true };
  }
  const reports = sections.map(section => sectionAmenity(section, key, date));
  const confirmed = reports.filter(item => item.available === true);
  if (!confirmed.length) {
    return { available: reports.length && reports.every(item => item.available === false) ? false : null };
  }
  // Both listings can describe the same amenity. Use a published count only when the reports agree.
  const counts = [...new Set(confirmed.flatMap(item => item.count === undefined ? [] : [item.count]))];
  return counts.length === 1 ? { available: true, count: counts[0] } : { available: true };
}

export type Counts = { listedPools: number; spa: number; sauna: number; hotTub: number };
export type Statistics = Record<string, Counts>;

export const emptyCounts = (): Counts => ({ listedPools: 0, spa: 0, sauna: 0, hotTub: 0 });
const fields = Object.keys(emptyCounts()) as (keyof Counts)[];

export function sumCounts(rows: Counts[]) {
  const result = emptyCounts();
  for (const row of rows) for (const key of fields) result[key] += row[key];
  return result;
}

// Aggregate at publication time. Keeping municipality codes lets the UI apply
// region changes without re-publishing the source catalogue.
export function poolStatistics(facilities: Facility[]) {
  const rows: Statistics = Object.create(null);
  for (const { municipalityCode, sections } of facilities) {
    const row = rows[municipalityCode ?? ""] ??= emptyCounts();
    row.listedPools++;
    if (sections.some(section => section.spaSource)) row.spa++;
    for (const key of ["sauna", "hotTub"] as const) {
      if (sections.some(section => section.amenities[key]?.available === true)) row[key]++;
    }
  }
  return rows;
}

export function validStatistics(value: unknown, total: number): value is Statistics {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const rows = Object.entries(value);
  return rows.every(([code, row]) => /^\d{3,4}$/u.test(code) && row?.listedPools > 0 &&
    fields.every(key => Number.isSafeInteger(row[key]) && row[key] >= 0 && row[key] <= row.listedPools)) &&
    sumCounts(Object.values(value)).listedPools === total;
}
