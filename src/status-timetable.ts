import { fresh, hoursFor, hoursInPeriod, localClock, noticeApplies, swimProgrammeKey } from "./availability.ts";
import { swimmingLength, type Facility, type Interval, type Section } from "./model.ts";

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

// Today's published programme is display evidence, not an arrival or booking
// window. Keep this out of availability, sorting, filters and swim planning.
function programmeEvidence(facility: Facility, sections: Section[], now: Date, online: boolean, date: string) {
  if (facility.upcoming) return [];
  return sections.flatMap(section => {
    if (section.memberSwimming || section.closure && noticeApplies(section.closure, date)) return [];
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
      if (group.notes.length || /\b(?:rehab\w*|terapi\w*|skol\w*|school\w*|klub\w*|club\w*|medlem\w*|member\w*|forening\w*|förening\w*|privat\w*|hotellgäster?|hotel\s+guests?|only|endast|kun|bare|vain|ainoastaan)\b/iu
        .test(group.label)) return [];
      const basinScoped = Boolean(group.poolName || group.poolLength || group.poolKind);
      const basins = basinScoped ? section.pools.filter(pool => (!group.poolName || pool.name === group.poolName)
        && (!group.poolLength || swimmingLength(pool) === group.poolLength)
        && (!group.poolKind || pool.kind === group.poolKind)) : [];
      if (basinScoped && (group.facilityOnly || basins.length !== 1 || basins[0].restricted || (basins[0].quantity ?? 1) !== 1)) return [];
      const windows = published.filter(interval => !interval.restricted
        && !interval.ticketSalesClosed && !interval.publicBookable && !interval.note);
      if (!windows.length) return [];
      const sectionLabel = facility.sections.length > 1 && section.name !== facility.name ? displayName(section.name) : "";
      const labels = [...new Set([group.label, basins[0]?.name].filter(Boolean).map(displayName))];
      const scope = [...new Set([sectionLabel, ...labels].filter(Boolean))].join(" / ");
      const programmeLabel = labels.filter(label => label !== sectionLabel).join(" / ");
      // Basin-scoped programmes are not offers of generic spa admission.
      return [{ scope, needsScope: basinScoped || Boolean(group.facilityOnly) || facility.sections.length > 1, windows, access: section.reservationOnly && !basinScoped ? "booking" as const : "unconfirmed" as const,
        sectionId: section.id, sectionLabel, programmeLabel, checkedAt, stale }];
    });
}
