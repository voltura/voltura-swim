import { fresh, hoursFor, hoursInPeriod, localClock, noticeApplies, swimProgrammeKey } from "./availability.ts";
import { swimmingLength, type Facility, type Interval, type Section } from "./model.ts";

export type StatusTimetable = {
  scope: string;
  windows: Interval[];
  access: "booking" | "unconfirmed";
  checkedAt: string;
  stale: boolean;
};

// Today's published programme is display evidence, not an arrival or booking
// window. Keep this out of availability, sorting, filters and swim planning.
export function statusTimetables(facility: Facility, sections: Section[], now: Date, online: boolean): StatusTimetable[] {
  if (facility.upcoming) return [];
  const { date } = localClock(now);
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
      const windows = (hoursFor(section, group, date) ?? []).filter(interval => !interval.restricted
        && !interval.ticketSalesClosed && !interval.publicBookable && !interval.note);
      if (!windows.length) return [];
      const scope = [...new Set([facility.sections.length > 1 ? section.name : "", group.label, basins[0]?.name].filter(Boolean))].join(" / ");
      // Basin-scoped programmes are not offers of generic spa admission.
      return [{ scope, windows, access: section.reservationOnly && !basinScoped ? "booking" as const : "unconfirmed" as const,
        checkedAt: new Date(Math.min(...dated)).toISOString(), stale: !online || sources.some(source => !fresh(source, now)) }];
    });
  });
}
