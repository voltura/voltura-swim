import { clockRanges, makeGroup, weekdays } from "./swedish-timetable.mjs";

const venueId = "filborna-arena";
const hoursUrl = "https://filbornaarena.se/oppettider";
const sourceLabel = "Multibassäng, Motionssim & Allmänt bad";
export const filbornaMultibasinLabels = ["Multibassängen, Motionssim", "Multibassängen, Allmänt bad"];

export function filbornaMultibasinGroups(venue, spec, regular, source) {
  if (venue.id !== venueId || spec.label !== sourceLabel) return;
  if (source.url !== hoursUrl || spec.kind !== "swim" ||
      venue.pools.filter(pool => pool.name === "Multibassängen" && pool.kind === "leisure" && pool.length === 12.5).length !== 1) {
    throw new Error("Missing exact Filborna multibasin identity");
  }
  const byAudience = weekdays.map((_, day) => {
    const row = regular["day" + (day + 1)];
    if (typeof row !== "string" || !row.trim()) throw new Error("Missing Filborna multibasin weekday");
    if (/^Stängt$/iu.test(row.trim())) return [[], []];
    const labelled = row.trim().match(/^(\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2})\s+\((motionssim|allmänt bad)\)$/iu);
    if (!labelled) throw new Error("Unrecognized Filborna multibasin audience");
    const intervals = clockRanges(labelled[1]);
    if (intervals?.length !== 1) throw new Error("Missing Filborna multibasin window");
    return labelled[2].toLowerCase() === "motionssim" ? [intervals, []] : [[], intervals];
  });
  return filbornaMultibasinLabels.map((label, index) =>
    makeGroup({ label, kind: "swim", poolKind: "leisure", poolLength: 12.5, poolName: "Multibassängen" },
      byAudience.map(day => day[index]), source));
}

