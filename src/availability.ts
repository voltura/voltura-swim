import type { DateOverride, Facility, HolidayRule, Hours, Interval, Section, Source } from "./model";

import { activeMarket, marketInfo, type Market } from "./markets.ts";

export const zone = marketInfo.zone;
export const staleMs = 3 * 60 * 60 * 1000;
export const swimDurations = [30, 45, 60] as const;
export const planDateCount = 32;
export const lengthFilters = [25, 50];
export const temperatureFilters = [27, 28, 29, 30, 32];
export type SwimPlan = { date: string; minute: number; duration?: (typeof swimDurations)[number] };
export type SharedSwimPlan = SwimPlan & { length?: number; temperature?: number; programme?: string };
const dayMs = 86_400_000;
const stockholm = new Intl.DateTimeFormat("en-CA", {
  timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function localClock(now: Date) {
  const parts = Object.fromEntries(stockholm.formatToParts(now).map(part => [part.type, part.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minute: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

export function addDays(date: string, offset: number) {
  return new Date(Date.parse(date) + offset * dayMs).toISOString().slice(0, 10);
}

// The supported Nordic time zones can skip a whole local hour in spring.
// Query the market clock, including Iceland where there is no transition.
let checkedDate: string | undefined;
let missingHour: number | undefined;
export function skippedHour(date: string) {
  if (date !== checkedDate) {
    const start = Date.parse(date + "T00:00:00Z");
    const first = localClock(new Date(start)).minute;
    missingHour = undefined;
    if (localClock(new Date(start + 4 * 3_600_000)).minute > first + 240) {
      for (let hour = 1; hour <= 4; hour++) {
        if (localClock(new Date(start + hour * 3_600_000)).minute > first + hour * 60) {
          missingHour = first / 60 + hour;
          break;
        }
      }
    }
    checkedDate = date;
  }
  return missingHour;
}

export function swimmingMinutes(date: string, start: number, end: number) {
  const hour = skippedHour(date);
  const gap = hour === undefined ? 0 : Math.max(0, Math.min(end, (hour + 1) * 60) - Math.max(start, hour * 60));
  return end - start - gap;
}

export function weekday(date: string) {
  return (new Date(date).getUTCDay() + 6) % 7;
}

function easter(year: number) {
  const a = year % 19;
  const century = Math.floor(year / 100);
  const rest = year % 100;
  const leap = Math.floor(century / 4);
  const correction = Math.floor((century + 8) / 25);
  const moon = (19 * a + century - leap - Math.floor((century - correction + 1) / 3) + 15) % 30;
  const sunday = (32 + 2 * (century % 4) + 2 * Math.floor(rest / 4) - moon - rest % 4) % 7;
  const n = moon + sunday - 7 * Math.floor((a + 11 * moon + 22 * sunday) / 451) + 114;
  return new Date(Date.UTC(year, Math.floor(n / 31) - 1, n % 31 + 1)).toISOString().slice(0, 10);
}

export function holidayDates(year: number): Record<string, string> {
  const spring = easter(year);
  const june = `${year}-06-19`;
  const october = `${year}-10-31`;
  const midsummer = addDays(june, (5 - new Date(june).getUTCDay() + 7) % 7);
  const allSaints = addDays(october, (6 - new Date(october).getUTCDay() + 7) % 7);
  return {
    "nyårsdagen": `${year}-01-01`, "trettondagsafton": `${year}-01-05`,
    "trettondagen": `${year}-01-06`, "skärtorsdag": addDays(spring, -3),
    "långfredagen": addDays(spring, -2), "påskafton": addDays(spring, -1),
    "påskdagen": spring, "annandag påsk": addDays(spring, 1),
    "valborgsmässoafton": `${year}-04-30`, "första maj": `${year}-05-01`,
    "dag före kristi himmelsfärd": addDays(spring, 38), "kristi himmelsfärd": addDays(spring, 39),
    "pingstafton": addDays(spring, 48), "pingstdagen": addDays(spring, 49),
    "nationaldagen": `${year}-06-06`, "midsommarafton": midsummer,
    "midsommardagen": addDays(midsummer, 1), "dag före alla helgons dag": addDays(allSaints, -1),
    "alla helgons dag": allSaints, "dag före julafton": `${year}-12-23`,
    "julafton": `${year}-12-24`, "juldagen": `${year}-12-25`,
    "annandag jul": `${year}-12-26`, "dag före nyårsafton": `${year}-12-30`,
    "nyårsafton": `${year}-12-31`,
  };
}

// Older catalogues stored closed holidays as bare names.
export function normalizeHolidayRules(rules: readonly unknown[]): HolidayRule[] {
  if (!Array.isArray(rules)) return [];
  return rules.flatMap((rule): HolidayRule[] => {
    if (typeof rule === "string") {
      return rule.trim() ? [{ name: rule.trim(), kind: "closed" }] : [];
    }
    if (!rule || typeof rule !== "object" || !("name" in rule) || typeof rule.name !== "string" ||
      !rule.name.trim() || !("kind" in rule)) return [];
    const name = rule.name.trim();
    if (rule.kind === "closed" || rule.kind === "regular") return [{ name, kind: rule.kind }];
    if (rule.kind === "cap" && "end" in rule && typeof rule.end === "number" && Number.isInteger(rule.end) && rule.end >= 0 && rule.end <= 1440) {
      const start = "start" in rule ? rule.start : undefined;
      if (start !== undefined && (typeof start !== "number" || !Number.isInteger(start) || start < 0 || start >= rule.end)) return [];
      return [{ name, kind: "cap", end: rule.end, ...(start !== undefined && { start }) }];
    }
    return [];
  });
}

// The older Klippan catalogue uses the full holiday name. Retain the
// operator's spelling for display, including when reading an offline copy.
function holidayKey(name: string) {
  const lower = name.toLowerCase();
  return lower === "kristi himmelsfärdsdag" ? "kristi himmelsfärd" : lower;
}

export function upcomingHolidays(rules: HolidayRule[], date: string) {
  const year = Number(date.slice(0, 4));
  const byDate = new Map<string, HolidayRule & { date: string }>();
  for (const value of [year, year + 1]) {
    const dates = holidayDates(value);
    for (const rule of normalizeHolidayRules(rules)) {
      const day = dates[holidayKey(rule.name)];
      if (typeof day !== "string" || day < date) continue;
      const previous = byDate.get(day);
      if (previous?.kind === "closed" || previous && rule.kind === "regular") continue;
      // The summary must reflect the same intersection as the timetable.
      if (rule.kind === "cap") {
        const start = Math.max(previous?.start ?? 0, rule.start ?? 0);
        const end = Math.min(previous?.end ?? 1440, rule.end ?? 1440);
        byDate.set(day, start >= end ? { name: rule.name, date: day, kind: "closed" }
          : { ...rule, date: day, end, ...(previous?.start !== undefined || rule.start !== undefined ? { start } : {}) });
      } else byDate.set(day, { ...rule, date: day });
    }
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

// Directory rendering evaluates many schedules against the same few dates.
let scheduleHolidayYear: number | undefined;
let scheduleHolidayDates: Record<string, string>;

export function noticeApplies(notice: { from?: string; to?: string }, date: string) {
  return (!notice.from || notice.from <= date) && (!notice.to || date <= notice.to);
}

export function visitDisruption(section: Section, notice: NonNullable<Section["closure"]>, date: string) {
  if (!noticeApplies(notice, date)) return false;
  if (notice === section.closure || notice.unavailableAmenities?.length) return true;
  if (!(notice.from || notice.to || notice.ongoing)) return false;
  // Music and similar programme information is still readable with operator notices.
  return !/\bmusik\b/iu.test(notice.text) || /\b(?:stäng\w*|avstäng\w*|tävling\w*|ingen inpassering)\b/iu.test(notice.text);
}

export function hoursInPeriod(hours: Hours, date: string) {
  return (!hours.validFrom || hours.validFrom <= date) && (!hours.validTo || date <= hours.validTo);
}

export function sameHoursProgramme(left: Hours, right: Hours) {
  return Boolean(left.validFrom && left.validTo && right.validFrom && right.validTo
    && left.label === right.label && left.kind === right.kind && left.source.url === right.source.url
    && left.facilityOnly === right.facilityOnly && left.bookingSlots === right.bookingSlots
    && left.weeklyBookingSlots === right.weeklyBookingSlots
    && left.poolKind === right.poolKind && left.poolLength === right.poolLength && left.poolName === right.poolName);
}

// Apply the same precedence in the live directory, planner and generated pages.
function replacementHours(rules: DateOverride[], market: Market) {
  const exact = rules.filter(rule => rule.intervals);
  // Swedish importers append corrections, including multi-day competition
  // closures that supersede shorter opening exceptions.
  if (market === "se" || exact.length < 2) return exact.at(-1)?.intervals;
  const span = (rule: DateOverride) => Date.parse(rule.to) - Date.parse(rule.from);
  const compare = (a: DateOverride, b: DateOverride) =>
    Number(Boolean(b.label)) - Number(Boolean(a.label)) || Number(Boolean(b.kind)) - Number(Boolean(a.kind)) || span(a) - span(b);
  exact.sort(compare);
  const first = exact[0];
  const signature = (rule: DateOverride) => JSON.stringify(rule.intervals?.map(interval =>
    [interval.start, interval.end, Boolean(interval.restricted), interval.note ?? "", Boolean(interval.publicBookable)]));
  const expected = signature(first);
  return exact.some(rule => compare(rule, first) === 0 && signature(rule) !== expected) ? null : first.intervals;
}

export function hoursFor(section: Section, hours: Hours, date: string, market: Market = activeMarket): Interval[] | null {
  if (section.closure && noticeApplies(section.closure, date)) return [];
  const result = editionHours(section, hours, date, market);
  if (!hours.validFrom || !hours.validTo || result === null || !hoursInPeriod(hours, date)) return result;
  // Do not select a convenient result from two contradictory current editions.
  // Importers may also check one edition in isolation.
  for (const other of section.hours ?? []) {
    if (other === hours || !hoursInPeriod(other, date) || !sameHoursProgramme(hours, other)) continue;
    const variant = editionHours(section, other, date, market);
    if (hours.kind === "entry" && result.length && hours.entryBeforeSwim !== other.entryBeforeSwim) return null;
    if (!variant || variant.length !== result.length || result.some((a, i) => {
      const b = variant[i];
      return a.start !== b.start || a.end !== b.end || Boolean(a.restricted) !== Boolean(b.restricted) ||
        a.ticketSalesClosed !== b.ticketSalesClosed || a.publicBookable !== b.publicBookable || a.note !== b.note;
    })) return null;
  }
  return result;
}

function editionHours(section: Section, hours: Hours, date: string, market: Market): Interval[] | null {
  const day = weekday(date);
  const published = section.exceptions.filter(override =>
    (!override.kind || override.kind === hours.kind) && (!override.label || override.label === hours.label) && noticeApplies(override, date));
  if (published.some(override => override.unconfirmed)) return null;
  const exact = replacementHours(published, market);
  if (exact === null) return null;
  if (!exact && hours.closedOnEvenWeekday === day) {
    // The Thursday determines the ISO year and the first Thursday is in week one.
    const thursday = addDays(date, 3 - day);
    const yearStart = Date.UTC(Number(thursday.slice(0, 4)), 0, 1);
    const isoWeek = 1 + Math.floor((Date.parse(thursday) - yearStart) / (7 * dayMs));
    if (isoWeek % 2 === 0) return [];
  }
  const regular = exact ?? (hoursInPeriod(hours, date) ? hours.week[day] : null);
  const year = Number(date.slice(0, 4));
  if (scheduleHolidayYear !== year) {
    scheduleHolidayDates = holidayDates(year);
    scheduleHolidayYear = year;
  }
  const rules = normalizeHolidayRules(section.holidays).filter(rule => scheduleHolidayDates[holidayKey(rule.name)] === date);
  if (!exact && rules.some(rule => rule.kind === "closed")) return [];
  const limits = rules.filter(rule => !exact && rule.kind === "cap");
  const latestFloor = Math.max(0, ...limits.flatMap(rule => rule.start ?? []),
    ...published.flatMap(override => override.floor ?? []));
  const earliestCap = Math.min(...limits.map(rule => rule.end ?? 1440),
    ...published.flatMap(override => override.cap ?? []));
  return regular?.map(interval => ({ ...interval, start: Math.max(interval.start, latestFloor), end: Math.min(interval.end, earliestCap) }))
    .filter(interval => interval.start < interval.end) ?? null;
}

export function publicHoursFor(section: Section, hours: Hours, date: string): Interval[] | null {
  return publicWindowsFor(section, hours, date);
}

type PublicWindow = Interval & { lastEntry?: true; swimStart?: number; gateEnd?: number };

export function timetableHoursFor(section: Section, hours: Hours, date: string): Interval[] {
  // The swim programme as published, ignoring any arrival/entry gate: the
  // timetable evidence for "opens"/"booking" and for the today line. Walk-in
  // admissibility still goes through publicWindowsFor, which intersects with
  // the gate; a reception cutoff or an unknown gate must never erase the
  // timetable itself.
  return hoursFor(section, hours, date) ?? [];
}

// Only source-verified individual public access qualifies. A booking link,
// non-restricted legacy interval or translated booking wording alone does not.
export function generallyBookable(interval: Interval): boolean {
  return interval.restricted === true && interval.publicBookable === true && !interval.ticketSalesClosed;
}

// A dated exception can be valid outside the ordinary season. Read its
// hours, but never borrow the timestamp of a superseded edition for it.
function superseded(section: Section, group: Hours, date: string) {
  return !hoursInPeriod(group, date) && section.hours.some(other =>
    hoursInPeriod(other, date) && sameHoursProgramme(group, other));
}

// An expired or not-yet-active edition of the same ticket office is
// not an unknown second gate. Keep a gap unknown if no edition applies.
function admissionGroups(section: Section, date: string) {
  const groups = section.hours.filter(group => group.kind === "entry");
  return groups.filter(group => !superseded(section, group, date));
}

function publicWindowsFor(section: Section, hours: Hours, date: string, now?: Date,
  swimming = hoursFor(section, hours, date)): PublicWindow[] | null {
  if (hours.kind !== "swim" || !swimming?.length) return swimming;
  if (section.nonPublicAccess) return [];
  if (now && superseded(section, hours, date)) return null;
  const entry = admissionGroups(section, date).map(group => ({
    intervals: hoursFor(section, group, date),
    source: group.source,
    checked: now !== undefined && fresh(group.source, now),
    beforeSwim: group.entryBeforeSwim,
  }));
  if (!entry.length) return swimming;
  const gates = entry.flatMap(({ intervals, ...rules }) => (intervals ?? []).map(gate => ({ gate, ...rules })));
  // A stale admission source cannot verify walk-in access: the gate it
  // certifies is not verified (case 4a). Treat it like an unknown gate —
  // the swim timetable itself is untouched, only the walk-in window is
  // withheld. A source-less gate keeps the previous behaviour: with no
  // stamp there is nothing to judge stale.
  if (now !== undefined && entry.some(group => group.intervals !== null && group.source && !fresh(group.source, now))) return null;
  // An unknown arrival gate makes the *walk-up* hours unknown: publicHoursFor
  // keeps its contract of returning null here (callers from the holiday
  // overrides to the audit script read null as "unknown"), and at() /
  // plannedSwimWindows therefore offer no walk-in window. The swim timetable
  // itself is not erased by this — availability() reads it through the
  // separate timetableHoursFor accessor, so a verified programme still
  // yields "opens"/"booking" with the entry-unknown caveat flagged.
  if (!gates.length && entry.some(group => group.intervals === null)) return null;
  return swimming.flatMap(interval => gates.flatMap(({ gate, checked, beforeSwim }) => {
    // Some venues admit the public just before a scheduled swimming session.
    const start = beforeSwim && gate.end === interval.start ? gate.start : Math.max(interval.start, gate.start);
    const end = Math.min(interval.end, gate.end);
    if (start >= end) return [];
    const note = interval.note ?? gate.note;
    return [{ start, end, ...(interval.restricted || gate.restricted ? { restricted: true } : {}), ...(note ? { note } : {}),
      ...(now && { swimStart: interval.start }), ...(checked && { gateEnd: gate.end }),
      ...(checked && gate.end < interval.end ? { lastEntry: true as const } : {}) }];
  }));
}

export function fresh(source: Source | undefined, now: Date) {
  if (!source) return false;
  const age = now.getTime() - Date.parse(source.checkedAt);
  // Allow minor clock skew without trusting a timestamp arbitrarily far in the future.
  return age >= -5 * 60_000 && age <= staleMs;
}

export function swimProgrammeKey(hours: Hours) {
  return JSON.stringify([hours.label, hours.poolName ?? "", hours.poolLength ?? 0, hours.poolKind ?? ""]);
}

// An ordinary ticket-sale restriction changes when a walk-up can start,
// not when someone already admitted must leave the water. Read only a
// supported same-group pair; never reinterpret an entry gate or override.
function ordinaryTicketTail(section: Section, hours: Hours, date: string, now: Date,
  swimming: Interval[] | null, session: Interval): Interval | undefined {
  if (!swimming?.some(interval => interval.ticketSalesClosed === true) || hours.kind !== "swim" || !fresh(hours.source, now)
    || section.hours.some(group => group.kind === "entry")
    || section.exceptions.some(rule => noticeApplies(rule, date) && (!rule.kind || rule.kind === "swim")
      && (!rule.label || rule.label === hours.label))) return;
  const regular = hours.week[weekday(date)];
  const sameSpan = (a: Interval, b: Interval) => a.start === b.start && a.end === b.end;
  const index = regular?.findIndex(interval => sameSpan(interval, session) && !interval.restricted) ?? -1;
  if (!regular || index < 0) return;
  const before = regular[index], tail = regular[index + 1];
  if (!tail || tail.ticketSalesClosed !== true || tail.restricted !== true || !tail.note?.trim()
    || tail.start !== before.end || tail.end <= tail.start || tail.end >= 1440
    || regular.some((other, i) => i !== index && i !== index + 1 && other.start < tail.end && other.end > before.start)) return;
  // Do not extend a clipped day (e.g. holiday floor/cap), even if some of the
  // marked interval is still visible in the ordinary detail view.
  if (!swimming.some(interval => sameSpan(interval, before) && !interval.restricted)) return;
  return swimming.find(interval => sameSpan(interval, tail) && interval.restricted === true && interval.ticketSalesClosed === true);
}

export function plannedSwimWindows(section: Section, hours: Hours, now: Date, plan: SwimPlan) {
  // A programme whose own source is stale contributes no plan match, even
  // when the section stamp is fresh: the plan must rest on verified hours.
  if (!fresh(hours.source, now) || Math.floor(plan.minute / 60) === skippedHour(plan.date)) return [];
  const swimming = hoursFor(section, hours, plan.date);
  const sessions = merge((swimming ?? []).filter(interval => !interval.restricted));
  return (publicWindowsFor(section, hours, plan.date, now, swimming) ?? []).flatMap(window => {
    if (window.restricted || plan.minute < window.start || plan.minute >= window.end) return [];
    const starts = window.swimStart ?? window.start;
    const session = sessions.find(interval => interval.start <= starts && starts < interval.end);
    if (!session) return [];
    const swimFrom = Math.max(starts, plan.minute);
    const swimEnd = ordinaryTicketTail(section, hours, plan.date, now, swimming, session)?.end ?? session.end;
    if (swimmingMinutes(plan.date, swimFrom, swimEnd) < (plan.duration ?? 0)) return [];
    return [{ start: session.start, end: swimEnd, swimFrom,
      lastEntry: window.gateEnd !== undefined && window.gateEnd < session.end ? window.gateEnd : undefined }];
  });
}

type Availability = {
  kind: "open" | "opens" | "closed" | "unconfirmed" | "booking";
  end?: number;
  lastEntry?: true;
  // Set on "opens" when the next swim window is known but the arrival gate
  // for that day is unknown: walk-up entry at that time is not verified.
  entryUnknown?: true;
  start?: number;
  date?: string;
  today: Interval[];
  bookingSlots?: Interval[];
  bookingWindows?: Interval[];
};

function merge(intervals: PublicWindow[]) {
  const merged: PublicWindow[] = [];
  for (const interval of [...intervals].sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (!last || last.end < interval.start) {
      merged.push({ start: interval.start, end: interval.end, lastEntry: interval.lastEntry,
        ...(interval.gateEnd !== undefined ? { gateEnd: interval.gateEnd } : {}) });
    } else if (interval.end > last.end) {
      last.end = interval.end;
      last.lastEntry = interval.lastEntry;
      if (interval.gateEnd !== undefined) last.gateEnd = interval.gateEnd;
    } else if (interval.end === last.end && !interval.lastEntry) {
      last.lastEntry = undefined;
    }
  }
  return merged;
}

function mayHavePublicHours(group: Hours, booking: boolean | undefined) {
  const intervals = group.week.flatMap(day => day ?? []);
  return group.week.includes(null) || !intervals.length ||
    intervals.some(interval => !interval.restricted || (booking && generallyBookable(interval)));
}

export function availability(facility: Facility, now: Date, online: boolean, sections = facility.sections,
  atTime?: { date: string; minute: number; localToday?: string }, includeHours: (section: Section, group: Hours) => boolean = () => true): Availability {
  const { date, minute } = atTime ?? localClock(now);
  const closureVerified = (section: Section) => {
    const closure = section.closure;
    if (!closure || !noticeApplies(closure, date)) return false;
    const { hours, status, directory, details } = section.sources;
    if ([hours, status, directory, details].some(source => source?.url === closure.url && fresh(source, now))) return true;
    // A current, explicitly closed calendar can corroborate an existing closure notice from another official page.
    const dated = section.hours.filter(group => group.kind === "swim" && group.validFrom && group.validTo && hoursInPeriod(group, date));
    return fresh(hours, now) && dated.length > 0 && dated.every(group => fresh(group.source, now)
      && group.week.every(day => day?.length === 0));
  };
  // A booking-required section with verified hours counts toward confirmed
  // coverage: its hours are known, so the venue is not "unconfirmed". It
  // still never contributes a walk-in window below, and its status is the
  // separate "booking" kind, never "open" or "opens".
  const publicSection = (section: Section) => !section.nonPublicAccess ||
    section.nonPublicAccess === "bookingRequired" && section.reservationOnly;
  const eligible = sections.filter(section => publicSection(section) && fresh(section.sources.hours, now)
    && (!(section.statusRequired || section.outdoorStatusRequired) || fresh(section.sources.status, now))
    && (!(section.outdoorStatusRequired && !section.statusRequired) || fresh(section.sources.directory, now)));
  // A programme contributes walk-in windows only when its own source is
  // fresh: the section stamp must not certify a programme it did not check.
  // Windows whose arrival gate is unknown are not walk-in windows.
  const at = (day: string, included: Section[], checkedAt?: Date) => merge(included.flatMap(section => section.reservationOnly ? [] : section.hours
    .filter(group => group.kind === "swim" && includeHours(section, group) && fresh(group.source, checkedAt ?? now))
    .flatMap(group => (publicWindowsFor(section, group, day, checkedAt) ?? [])
      .filter(interval => !interval.restricted))));
  // Bookable windows are the swim programme itself, not the reception
  // cutoff: a booked guest's session is the published swim window, and a
  // known entry gate that ends before it stays as a gateEnd annotation on
  // the window, never as the session end. Only generally bookable
  // intervals count: eligibility-restricted sessions (rehab, members-only)
  // are never the next bookable window for the general public.
  type TimedBooking = PublicWindow & { separate?: true };
  const combineBookings = (windows: TimedBooking[]): TimedBooking[] => {
    const separate = windows.filter(window => window.separate);
    const combined: TimedBooking[] = [...merge(windows.filter(window => !window.separate)),
      ...new Map(separate.map(window => [`${window.start}:${window.end}`, window])).values()];
    combined.sort((a, b) => a.start - b.start || a.end - b.end);
    // Exact rows win over a duplicate generic row without hiding any
    // other verified booking window on the same day.
    return [...new Map(combined.map(window => [`${window.start}:${window.end}`, window])).values()];
  };
  const bookable = (day: string, included: Section[], checkedAt?: Date, independentlyDated = false) =>
    combineBookings(included.flatMap(section => !section.reservationOnly ? [] : section.hours
    .filter(group => group.kind === "swim" && includeHours(section, group) && fresh(group.source, checkedAt ?? now)
      && !superseded(section, group, day)
      && (!independentlyDated || group.validFrom !== undefined && group.validFrom > date && hoursInPeriod(group, day)))
    .flatMap(group => timetableHoursFor(section, group, day).filter(generallyBookable)
      .map(interval => {
        const gateEnd = Math.min(...section.hours.filter(entry => entry.kind === "entry")
          .flatMap(entry => hoursFor(section, entry, day) ?? [])
          .filter(gate => gate.start < interval.end && gate.end > interval.start).map(gate => gate.end));
        return { ...interval, ...((group.bookingSlots || group.weeklyBookingSlots) && { separate: true as const }),
          ...(gateEnd !== Infinity && gateEnd < interval.end && { gateEnd }) };
      }))));
  const entryUnknown = (section: Section, day: string, checkedAt?: Date) => admissionGroups(section, day)
    .some(group => {
      const gate = hoursFor(section, group, day);
      // No gate published for the day, or the gate's source is stale: the
      // arrival gate for that day is unverified (case 4a). A source-less
      // gate keeps the previous behaviour.
      if (gate === null) return true;
      return checkedAt !== undefined && group.source !== undefined && !fresh(group.source, checkedAt);
    });
  // Keep the fallback separate from public timetables with known gates.
  // Merging the two can move a swim to a time when its entrance is shut.
  const nextUnverifiedEntry = () => merge(eligible.flatMap(section =>
    section.reservationOnly || !entryUnknown(section, date, now) ? [] : section.hours
      .filter(group => group.kind === "swim" && includeHours(section, group) && fresh(group.source, now)
        && !superseded(section, group, date))
      .flatMap(group => timetableHoursFor(section, group, date).filter(interval => !interval.restricted))))
    .find(interval => interval.start > minute);
  // Verified walk-in windows from explicitly dated evidence only: a swim
  // programme that *begins after* the queried day — a separately known
  // alternative to the programme governing today. A programme whose
  // validFrom/validTo merely spans the queried day is not an alternative
  // (Thyregod's programme is dated 2026-12-10–2027-01-10 yet its
  // school-holiday days stay unconfirmed), and neither is a dated
  // exception on the same programme: Vesihiisi's 22 December stays
  // unconfirmed even though 23 December has dated hours, and Alsik's
  // Christmas Eve stays unconfirmed despite dated days after it. The
  // regular weekly programme rolling forward is not dated evidence
  // either (case 4b).
  const dated = (day: string, included: Section[], checkedAt?: Date) => merge(included.flatMap(section => section.reservationOnly ? [] : section.hours
    .filter(group => group.kind === "swim" && includeHours(section, group) && fresh(group.source, checkedAt ?? now)
      && group.validFrom !== undefined && group.validFrom > date && hoursInPeriod(group, day))
    .flatMap(group => (publicWindowsFor(section, group, day, checkedAt) ?? [])
      .filter(interval => !interval.restricted))));
  const intervals = (windows: PublicWindow[]) => windows.map(({ start, end }) => ({ start, end }));
  // The today line is the published timetable (unclipped swim windows;
  // bookable windows for booking-only sections), not the walk-in
  // intersection: a reception cutoff or an unknown gate must not erase it.
  // It is display evidence and, as before, is not freshness-filtered.
  // A separate reservation-only area must not lengthen the public timetable
  // on a walk-in card, or inherit the pool's drop-in hours on a booking card.
  const today = (booking?: boolean) => intervals(combineBookings(sections.filter(section => publicSection(section) &&
    (booking === undefined || Boolean(section.reservationOnly) === booking)).flatMap(section => section.hours
    .filter(group => group.kind === "swim" && includeHours(section, group))
    .flatMap(group => (hoursFor(section, group, date) ?? [])
      .filter(interval => section.reservationOnly ? generallyBookable(interval) : !interval.restricted)
      .map(interval => (group.bookingSlots || group.weeklyBookingSlots) ? { ...interval, separate: true as const } : interval)))));
  const bookingStatus = (day: string, window: TimedBooking, windows: TimedBooking[]): Availability => {
    const status: Availability = { kind: "booking", start: window.start, end: window.end, date: day, today: today(true) };
    if (windows.some(value => value.separate)) status.bookingSlots = intervals(windows);
    else if (windows.length > 1) status.bookingWindows = intervals(windows);
    return status;
  };
  if (facility.upcoming || !online || !sections.length) return { kind: "unconfirmed", today: today() };
  const verified = at(date, eligible, now);
  const current = verified.find(interval => minute >= interval.start && minute < interval.end);
  // The today line is the published water timetable, not the walk-in
  // intersection: a reception gate that ends before the water closes is a
  // separate gate (carried by end/lastEntry), never a shorter swim day.
  if (current) return { kind: "open", start: current.start, end: current.end, today: today(false),
    ...(current.lastEntry && { lastEntry: true }) };
  // The unconfirmed guard is about the queried date: it fires when today's
  // evidence is unresolved and today holds no verified window still ahead
  // of us. A verified window later today (walk-in, entry-unknown timetable,
  // or bookable) suppresses it, so an unresolved sibling programme or an
  // unknown gate cannot erase today's verified evidence (cases 1a/3b). But
  // an unresolved today is not papered over with a window on a later date:
  // dated holiday/admission uncertainty (Gigantium's unknown gate,
  // Lauritsala's unknown cashier hours, Thyregod's school-holiday
  // uncertainty) stays "unconfirmed" even though a later date is verified.
  // An unknown admission label is for actual today's swim programme, not
  // a positive result for a future Planner date.
  const isActualToday = date === (atTime?.localToday ?? localClock(now).date);
  const verifiedAhead = verified.some(interval => interval.start > minute);
  const unknown = isActualToday && !verifiedAhead ? nextUnverifiedEntry() : undefined;
  const aheadToday = verifiedAhead || unknown !== undefined
    || bookable(date, eligible, now).some(interval => interval.end > minute);
  // Private-only facilities still get their access label. Where a public
  // area exists, a private area is not a missing public timetable.
  const hasPublic = sections.some(publicSection);
  if (!aheadToday && (eligible.length < sections.length && sections.some(section =>
      (!hasPublic || section.nonPublicAccess !== "privateHire" && section.nonPublicAccess !== "schoolClubOnly")
      && !eligible.includes(section) && !closureVerified(section)) ||
    eligible.some(section => {
      if (section.closure && noticeApplies(section.closure, date)) return false;
      const groups = section.hours.filter(group => group.kind === "swim" && includeHours(section, group));
      if (!groups.length) return true;
      // A programme whose own source is stale is unresolved evidence, even
      // when the section stamp is fresh.
      if (groups.some(group => hoursInPeriod(group, date) && !fresh(group.source, now))) return true;
      // A stale admission source is unresolved access evidence too, even
      // when the swim programme itself is fresh: the gate it certifies is
      // not verified (case 4a). Booking-only sections do not admit
      // walk-ins, so their entry gate cannot erase a booking window.
      if (!section.reservationOnly && admissionGroups(section, date).some(group =>
        hoursFor(section, group, date) !== null && group.source !== undefined && !fresh(group.source, now))) return true;
      return groups.some(group => publicHoursFor(section, group, date) === null && mayHavePublicHours(group, section.reservationOnly)
        && (hoursInPeriod(group, date) || !groups.some(other => hoursInPeriod(other, date) && sameHoursProgramme(group, other))));
    }))) {
    // An unconfirmed today must not mask a confirmed future dated
    // alternative (case 4b): when the next opening is separately known
    // from dated evidence, show that opening — on its own future date,
    // never promoted to the unconfirmed current day. Undated weekly
    // windows do not qualify, so Gigantium/Thyregod-style uncertainty
    // still reads "unconfirmed".
    for (let offset = 1; offset <= 7; offset++) {
      const day = addDays(date, offset);
      const next = dated(day, eligible, now)[0];
      if (next) return { kind: "opens", start: next.start, date: day, today: today(false) };
      const windows = bookable(day, eligible, now, true);
      if (windows.length) return bookingStatus(day, windows[0], windows);
    }
    return { kind: "unconfirmed", today: today() };
  }
  for (let offset = 0; offset <= 7; offset++) {
    const day = addDays(date, offset);
    const next = at(day, eligible, now).find(interval => offset > 0 || interval.start > minute);
    if (next) return { kind: "opens", start: next.start, date: day, today: today(false) };
    // The entry-unknown timetable fallback applies only to the queried date:
    // a verified swim window later today still yields "opens" when the gate
    // is unknown (case 1a), but a known-closed today must not be papered
    // over with a later date's window (Porvoo's Christmas Eve stays
    // "closed" even though 26 December has verified swim hours).
    if (offset === 0 && unknown) return { kind: "opens", start: unknown.start, date: day, entryUnknown: true, today: today(false) };
  }
  // No walk-in window in the next seven days, but a verified bookable window
  // exists: the hours are confirmed, entry is by booking only. The window is
  // the current-or-next bookable one; it never promises a free booking slot.
  for (let offset = 0; offset <= 7; offset++) {
    const day = addDays(date, offset);
    const windows = bookable(day, eligible, now);
    const window = windows.find(interval => offset > 0 || interval.end > minute);
    if (window) return bookingStatus(day, window, windows);
  }
  // A legacy booking-only timetable without positive public access proof
  // is unknown, not a confirmed closure. It must not hide another programme's
  // known public booking window, searched above.
  const unprovedBooking = eligible.some(section => section.reservationOnly && section.hours.some(group =>
    group.kind === "swim" && includeHours(section, group) && fresh(group.source, now)
    && (hoursFor(section, group, date) ?? []).some(interval => !generallyBookable(interval))));
  return { kind: unprovedBooking ? "unconfirmed" : "closed", today: today() };
}

export function time(minute: number) {
  return `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
}

export function minutesUntilLocalTime(now: Date, date: string, target: number, includeTomorrow = false) {
  const clock = localClock(now);
  const sameDay = date === clock.date;
  if (sameDay ? target <= clock.minute : !includeTomorrow || date !== addDays(clock.date, 1)) return undefined;
  const minuteMs = 60_000;
  const estimatedMinute = Math.floor(now.getTime() / minuteMs) + target - clock.minute + (sameDay ? 0 : 1440);
  // Stockholm changes its UTC offset by one hour at the daylight-saving transitions.
  for (const adjustment of [-60, 0, 60]) {
    const candidate = new Date((estimatedMinute + adjustment) * minuteMs);
    if (candidate <= now) continue;
    const local = localClock(candidate);
    if (local.date === date && local.minute === target) return Math.ceil((candidate.getTime() - now.getTime()) / minuteMs);
  }
  return undefined;
}
