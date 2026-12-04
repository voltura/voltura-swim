import { municipalityCode } from "./geography.ts";
import { countyPagePath, escape as e, facilityPagePath, href } from "./html.ts";
import { swimmingLength, type Catalog, type Section } from "./model.ts";

export const stockholmCountyCode = "01";
export const stockholmLongCoursePath = countyPagePath(stockholmCountyCode) + "50m/";

export const stockholmLongCourseCopy = {
  en: {
    title: "50 m swimming pools in Stockholm County",
    description: "Find 50 m lap pools in Stockholm County, including indoor, covered and outdoor pools. Check public swimming hours and official lane schedules.",
    intro: "Check public swimming hours and the pool timetable before you go. Club bookings, competitions and how the pool is divided can affect when you can swim a full 50 m.",
    indoor: "Indoor pools",
    covered: "Covered pool",
    outdoor: "Outdoor pools",
    mixed: "Indoor and outdoor areas",
    coveredNote: "Stockholm City keeps Nälstabadet open year-round under a dome during the renovation of Vällingby swimming hall.",
    outdoorNote: "Outdoor pools have their own season dates. Check the operator’s opening hours before travelling.",
    hours: "Official opening hours",
    schedule: "Official pool timetable",
    hoursWithSchedule: "Official hours and pool timetable",
    booking: "Advance booking required",
    membership: "Swimming via membership",
    empty: "There are no verified 50 m pools in the guide right now.",
  },
  sv: {
    title: "50-metersbassänger i Stockholms län",
    description: "Hitta 50-metersbassänger för motionssim i Stockholms län, inomhus, under tält och utomhus. Se öppettider för allmänheten och officiella bassängscheman.",
    intro: "Kontrollera tiderna för motionssim och bassängschemat innan du åker. Föreningsbokningar, tävlingar och bassängens indelning kan påverka när det går att simma hela 50 meter.",
    indoor: "Inomhusbassänger",
    covered: "Bassäng under tält",
    outdoor: "Utomhusbassänger",
    mixed: "Bad med inne- och utebassänger",
    coveredNote: "Stockholms stad håller Nälstabadet öppet året runt med tält över bassängen medan Vällingby simhall renoveras.",
    outdoorNote: "Utomhusbaden har egna säsongsdatum. Kontrollera badets öppettider innan du åker.",
    hours: "Officiella öppettider",
    schedule: "Officiellt bassängschema",
    hoursWithSchedule: "Officiella öppettider och bassängschema",
    booking: "Förbokning krävs",
    membership: "Bad via medlemskap",
    empty: "Det finns inga verifierade 50-metersbassänger i guiden just nu.",
  },
} as const;

export function isLongCourse(section: Section) {
  return section.pools.some(pool => !pool.restricted && swimmingLength(pool) === 50
    && (pool.kind === "lap" || pool.name.toLowerCase().includes("avsedd för motionssim")));
}

function poolGroup(section: Section) {
  // The city's published pool name identifies Nälstabadet's temporary year-round operation.
  return section.id === "nalstabadet" && section.pools.some(pool => /året[-\s]+runt/iu.test(pool.name))
    ? "covered" : section.environment;
}

export function longCourseOfficialLinks(section: Section, words: { hours: string; schedule: string; hoursWithSchedule: string }) {
  const officialHours = href(section.sources.hours.url);
  // Medley's timetable pages stay at the same address as the displayed week changes.
  const schedule = section.schedules.find(item => (item.length === 50 || item.length === undefined)
    && /\/bassangschema\/?$/u.test(item.url));
  const timetable = schedule ? href(schedule.url) : "#";
  const hasTimetable = timetable !== "#" || section.schedules.some(item => item.length === 50);
  const hoursLabel = hasTimetable && (timetable === "#" || timetable === officialHours) ? words.hoursWithSchedule : words.hours;
  return [
    ...(officialHours !== "#" ? [{ url: section.sources.hours.url, label: hoursLabel }] : []),
    ...(schedule && timetable !== "#" && timetable !== officialHours ? [{ url: schedule.url, label: words.schedule }] : []),
  ];
}

export function hasCoveredLongCourse(facilities: Catalog["facilities"]) {
  return facilities.some(facility => facility.id === "nalstabadet"
    && facility.sections.some(section => isLongCourse(section) && poolGroup(section) === "covered"));
}

export function stockholmLongCourseBody(catalog: Catalog, language: keyof typeof stockholmLongCourseCopy, pageUrl: (path: string) => string) {
  const words = stockholmLongCourseCopy[language];
  const pools = catalog.facilities
    .filter(facility => municipalityCode(facility).startsWith(stockholmCountyCode))
    .sort((a, b) => a.name.localeCompare(b.name, "sv"))
    .flatMap(facility => facility.sections.filter(isLongCourse).map(section => ({ facility, section })));
  const categories = ["indoor", "covered", "outdoor", "mixed"] as const;
  const sections = categories.flatMap(group => {
    const entries = pools.filter(({ section }) => poolGroup(section) === group);
    if (!entries.length) return [];
    const note = group === "covered" ? words.coveredNote : group === "outdoor" ? words.outdoorNote : "";
    return [`<section aria-labelledby="long-course-${group}">
      <h2 class="coverage-heading" id="long-course-${group}">${words[group]}</h2>
      ${note ? `<p class="coverage-explainer">${note}</p>` : ""}
      <ul class="long-course-pools" role="list">${entries.map(({ facility, section }) => {
        const facilityUrl = e(pageUrl(facilityPagePath(facility.id)) + "?" + new URLSearchParams({ area: section.id }));
        const links = longCourseOfficialLinks(section, words).map(({ url, label }) => `<a href="${href(url)}">${label}</a>`);
        const visit = [facility.municipality, section.reservationOnly && words.booking, section.memberSwimming && words.membership]
          .filter(Boolean).join(" · ");
        return `<li><h3><a href="${facilityUrl}">${e(facility.name)}</a></h3>
          <p>${e(visit)}</p>${links.length ? `<div class="long-course-links">${links.join("")}</div>` : ""}</li>`;
      }).join("")}</ul></section>`];
  });
  return `<p class="coverage-explainer">${words.intro}</p>${sections.length ? sections.join("") : `<p>${words.empty}</p>`}`;
}
