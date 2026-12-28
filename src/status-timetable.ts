import { addDays, fresh, hoursFor, hoursInPeriod, localClock, noticeApplies, swimProgrammeKey } from "./availability.ts";
import { accessWording } from "./source-policy.ts";
import { swimmingLength, type Hours, type Facility, type Interval, type Section } from "./model.ts";

export type StatusTimetable = {
  sectionId: string;
  sectionLabel: string;
  programmeLabel: string;
  scope: string;
  needsScope: boolean;
  windows: Interval[];
  access: "booking" | "unconfirmed";
  checkedAt: string;
  stale: boolean;
};

const qualified = /\b(?:rehab\w*|terapi\w*|skol\w*|school\w*|klub\w*|club\w*|medlem\w*|member\w*|forening\w*|förening\w*|privat\w*|hotellgäster?|hotel\s+guests?|only|endast|kun|bare|vain|ainoastaan)\b/iu;

function restrictedSession(note: string) {
  // The source limits the type of swimming or identifies a holiday period.
  if (/^(?:skollov|endast motionssim|kun banesvømning)$/iu.test(note.trim())) return false;
  return qualified.test(note) || accessWording(note);
}

// A scoped card needs a single identified basin. The future-date summary
// only states that a swim was published, without naming a specific basin.
function summaryScope(section: Section, group: Hours, future = false) {
  if (group.notes.length || qualified.test(group.label)) return;
  if (!group.poolName && !group.poolLength && !group.poolKind) return { basin: undefined };
  if (group.facilityOnly) return;
  const candidates = section.pools.filter(pool => (!group.poolName || pool.name === group.poolName)
    && (!group.poolLength || swimmingLength(pool) === group.poolLength));
  const matching = candidates.filter(pool => !group.poolKind || pool.kind === group.poolKind);
  if (future) {
    // A programme's activity (e.g. family swimming) may use a lap pool.
    const basins = matching.length ? matching : candidates;
    if (basins.length ? basins.every(pool => pool.restricted) : group.poolName || group.poolLength) return;
    return { basin: undefined };
  }
  if (matching.length !== 1 || matching[0].restricted || (matching[0].quantity ?? 1) !== 1) return;
  return { basin: matching[0] };
}

// Today's published programme is display evidence, not an arrival or booking
// window. Keep this out of availability, sorting, filters and swim planning.
function programmeEvidence(facility: Facility, sections: Section[], now: Date, online: boolean, date: string) {
  if (facility.upcoming) return [];
  return sections.flatMap(section => {
    if (section.nonPublicAccess === "privateHire" || section.nonPublicAccess === "schoolClubOnly"
      || section.memberSwimming || section.closure && noticeApplies(section.closure, date)) return [];
    const active = section.hours.filter(group => group.kind === "swim" && hoursInPeriod(group, date));
    return active.flatMap(group => {
      const key = swimProgrammeKey(group);
      if (active.filter(other => swimProgrammeKey(other) === key).length !== 1) return [];
      const rules = section.exceptions.filter(rule => (!rule.kind || rule.kind === "swim")
        && (!rule.label || rule.label === group.label) && noticeApplies(rule, date));
      if (rules.some(rule => rule.unconfirmed) || rules.filter(rule => rule.intervals !== undefined).length > 1) return [];
      const requiredStatus = section.statusRequired || section.outdoorStatusRequired;
      const sources = [group.source, section.sources.hours, ...(requiredStatus ? [section.sources.status] : []),
        ...(section.outdoorStatusRequired && !section.statusRequired ? [section.sources.directory] : [])];
      const dated = sources.map(source => Date.parse(source?.checkedAt ?? ""));
      if (dated.some(stamp => !Number.isFinite(stamp) || stamp > now.getTime())) return [];
      const windows = hoursFor(section, group, date) ?? [];
      if (!windows.length) return [];
      return [{ section, group, windows, checkedAt: new Date(Math.min(...dated)).toISOString(),
        stale: !online || sources.some(source => !fresh(source, now)) }];
    });
  });
}

// Limited programmes remain readable in their detailed views, never in the
// walk-in or booking summary. This answers only whether today's data exists.
export function detailedTimetable(facility: Facility, sections: Section[], now: Date, online: boolean,
  date = localClock(now).date) {
  const programmes = programmeEvidence(facility, sections, now, online, date);
  const current = programmes.filter(programme => !programme.stale);
  const evidence = current.length ? current : programmes;
  return evidence.sort((a, b) => a.checkedAt.localeCompare(b.checkedAt))[0];
}

export function statusTimetables(facility: Facility, sections: Section[], now: Date, online: boolean,
  date = localClock(now).date, displayName: (name: string) => string = name => name): StatusTimetable[] {
  return programmeEvidence(facility, sections, now, online, date)
    .flatMap(({ section, group, windows: published, checkedAt, stale }) => {
      // Do not turn a school, rehabilitation, club, or members' programme into
      // generic public swim. Structured restrictions and source wording both
      // matter: unreviewed qualifications stay in the detailed weekly view.
      const match = summaryScope(section, group);
      if (!match) return [];
      const basinScoped = !!match.basin;
      const windows = published.filter(interval => !interval.restricted
        && !interval.ticketSalesClosed && !interval.publicBookable && !interval.note);
      if (!windows.length) return [];
      const sectionLabel = facility.sections.length > 1 && section.name !== facility.name ? displayName(section.name) : "";
      const labels = [...new Set([group.label, match.basin?.name ?? ""].filter(Boolean).map(displayName))];
      const scope = [...new Set([sectionLabel, ...labels].filter(Boolean))].join(" / ");
      const programmeLabel = labels.filter(label => label !== sectionLabel).join(" / ");
      // Basin-scoped programmes are not offers of generic spa admission.
      return [{ scope, needsScope: basinScoped || Boolean(group.facilityOnly) || facility.sections.length > 1, windows, access: section.reservationOnly && !basinScoped ? "booking" as const : "unconfirmed" as const,
        sectionId: section.id, sectionLabel, programmeLabel, checkedAt, stale }];
    });
}

export type PoolAccessSummary =
  | { kind: "privateHire" | "schoolClubOnly" | "memberSwimming" | "bookingRequired" }
  | { kind: "publishedFutureSwim"; date: string; start: number };

// This is descriptive only. Never feed an access label or a later date back
// into availability, open-now filters, last admission, or the swim planner.
export function poolAccessSummary(facility: Facility, sections: Section[], now: Date, online: boolean): PoolAccessSummary | undefined {
  if (!sections.length || facility.upcoming) return;
  const { date } = localClock(now);
  const visible = sections.filter(section => !section.closure || !noticeApplies(section.closure, date));
  if (!visible.length) return;
  const access = visible.map(section => section.nonPublicAccess ?? (section.memberSwimming ? "memberSwimming"
    : section.reservationOnly ? "bookingRequired" : undefined));
  const [first] = access;
  if (first && access.every(value => value === first)) return { kind: first };
  if (!online) return;
  let next: { kind: "publishedFutureSwim"; date: string; start: number } | undefined;
  const tomorrow = addDays(date, 1), horizon = addDays(date, 32);
  for (const [index, section] of visible.entries()) {
    if (access[index] || !fresh(section.sources.hours, now)
      || (section.statusRequired || section.outdoorStatusRequired) && !fresh(section.sources.status, now)
      || section.outdoorStatusRequired && !section.statusRequired && !fresh(section.sources.directory, now)) continue;
    for (const group of section.hours) {
      if (group.kind !== "swim" || !fresh(group.source, now) || !summaryScope(section, group, true)) continue;
      const dates = new Set<string>();
      const add = (from: string, to: string) => {
        for (let day = from < tomorrow ? tomorrow : from; day <= to && day <= horizon; day = addDays(day, 1)) dates.add(day);
      };
      if (group.validFrom && group.validFrom >= tomorrow) add(group.validFrom, group.validTo ?? addDays(group.validFrom, 6));
      for (const rule of section.exceptions) {
        if ((!rule.kind || rule.kind === "swim") && (!rule.label || rule.label === group.label) &&
          !rule.unconfirmed && rule.intervals?.some(window => !window.restricted && !window.publicBookable && !window.ticketSalesClosed)) {
          add(rule.from, rule.to);
        }
      }
      for (const candidate of [...dates].sort()) {
        if (next && candidate > next.date) break;
        if (!hoursInPeriod(group, candidate) || section.closure && noticeApplies(section.closure, candidate)) continue;
        if (section.hours.filter(other => other.kind === "swim" && hoursInPeriod(other, candidate) &&
          swimProgrammeKey(other) === swimProgrammeKey(group)).length !== 1) continue;
        const rules = section.exceptions.filter(rule => (!rule.kind || rule.kind === "swim") &&
          (!rule.label || rule.label === group.label) && noticeApplies(rule, candidate));
        if (rules.some(rule => rule.unconfirmed) || rules.filter(rule => rule.intervals !== undefined).length > 1) continue;
        const water = hoursFor(section, group, candidate)?.filter(window => !window.restricted &&
          !window.publicBookable && !window.ticketSalesClosed &&
          (!window.note || !restrictedSession(window.note)));
        if (!water?.length) continue;
        const start = Math.min(...water.map(window => window.start));
        if (!next || candidate < next.date || candidate === next.date && start < next.start) {
          next = { kind: "publishedFutureSwim", date: candidate, start };
        }
      }
    }
  }
  return next;
}
