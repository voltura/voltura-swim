// Current municipal venue pages, verified 30 December 2026. Each page
// identifies its own ordinary pool hours and 2026–27 holiday schedule.
// The old municipal hub has no dated holiday programme for Stapalaug
// or Njarðvíkur; it is no longer needed. A close-only statement never
// establishes an opening time for the split-session Njarðvíkur pool.
import { load } from "cheerio";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import {
  checkEdition, EDITION_START, EDITION_END, interval, normalized, readTables,
  parseDayValuePairs, regularHours, weekFromPairs,
} from "./iceland-pool-hours-shared.mjs";

const base = "https://www.reykjanesbaer.is/mannlif/sundlaugar/";
export const reykjanesbaerHoursUrls = {
  vatnaverold: base + "vatnaverold",
  stapalaug: base + "stapalaug",
  njardevikur: base + "sundlaug-njardvikur",
};
const names = { vatnaverold: "Vatnaveröld", stapalaug: "Stapalaug", njardevikur: "Sundlaug Njarðvíkur" };
const pins = {
  vatnaverold: ["Vatnaveröld Reykjanesbæ", "", "2000", "Vatnaveröld Reykjanesbæ", "Sunnnubraut 31, 230 Reykjanesbæ", "indoor", false],
  stapalaug: ["Stapalaug", "", "2000", "Stapalaug", "Dalsbraut 11, 260 Reykjanesbær", "mixed", false],
  njardevikur: ["Sundlaug Njarðvíkur", "", "2000", "Sundlaug Njarðvíkur", "Norðurstíg 4, 260 Reykjanesbæ", "mixed", false],
};
export const reykjanesbaerPools = Object.fromEntries(Object.entries(reykjanesbaerHoursUrls).map(([slug, url]) => [slug, { url }]));
export const isReykjanesbaerPool = slug => Object.hasOwn(reykjanesbaerPools, slug);

const festive = [
  ["2026-12-23", "23. desember – Þorláksmessa"],
  ["2026-12-24", "24. desember – Aðfangadagur"],
  ["2026-12-25", "25. desember – Jóladagur"],
  ["2026-12-26", "26. desember – Annar í jólum"],
  ["2026-12-31", "31. desember – Gamlársdagur"],
  ["2027-01-01", "1. janúar – Nýársdagur"],
];
const stapaFestive = [
  ["2026-12-21", "Mánudagur 21. desember"],
  ["2026-12-22", "Þriðjudagur 22. desember"],
  ...festive.slice(0, 4),
  ["2026-12-27", "Sunnudagur 27. desember"],
  ["2026-12-28", "Mánudagur 28. desember"],
  ["2026-12-29", "Þriðjudagur 29. desember"],
  ["2026-12-30", "Miðvikudagur 30. desember"],
  ...festive.slice(4),
];
const holidayTitle = "Opnunartími yfir jól og áramót 2026–2027";

function values($, nodes) {
  return nodes.toArray().filter(node => isVisibleIcelandEvidence($, node))
    .map(node => normalized($(node).text()));
}

function oneLine(lines, prefix) {
  const found = lines.filter(value => value.startsWith(prefix));
  if (found.length !== 1) throw Error("Missing or repeated Reykjanesbær opening line: " + prefix);
  return found[0].slice(prefix.length);
}

function ordinaryWeek($, scope, slug) {
  const lines = values($, scope.filter("p"));
  if (slug === "vatnaverold") {
    return weekFromPairs(parseDayValuePairs("Virkir dagar:" + oneLine(lines, "Virkir dagar:")));
  }
  if (slug === "stapalaug") {
    // Verify both named seasons; publish only the winter schedule.
    weekFromPairs(parseDayValuePairs(oneLine(lines, "Sumaropnun (1. júní – 25. ágúst) ")));
    return weekFromPairs(parseDayValuePairs(oneLine(lines, "Vetraropnun (26. ágúst – 31. maí) ")));
  }
  const summer = scope.filter("h3").filter((_, e) => normalized($(e).text()) === "Sumartími (7. júní – 19. ágúst)");
  const winter = scope.filter("h3").filter((_, e) => normalized($(e).text()) === "Vetrartími (20. ágúst – 6. júní)");
  if (summer.length !== 1 || winter.length !== 1 ||
      !isVisibleIcelandEvidence($, summer[0]) || !isVisibleIcelandEvidence($, winter[0]) ||
      !values($, summer.next("ul").children("li")).includes("Sundlaug lokuð yfir sumartímann")) {
    throw Error("Missing Njarðvíkur named swimming seasons");
  }
  const morningLine = values($, winter.next("p"))[0];
  const eveningHeading = winter.next("p").next("p");
  const prefix = "Morgunopnun (virkir dagar): ";
  if (!morningLine?.startsWith(prefix) || values($, eveningHeading)[0] !== "Kvöldopnun:") {
    throw Error("Missing Njarðvíkur winter opening groups");
  }
  const morning = interval(morningLine.slice(prefix.length));
  const evening = values($, eveningHeading.next("ul").children("li"));
  const days = ["Mánudagar", "Þriðjudagar", "Miðvikudagar", "Fimmtudagar", "Föstudagar", "Helgar"];
  if (evening.length !== days.length || evening.some((row, i) => !row.startsWith(days[i] + ": ")) ||
      evening[5] !== "Helgar: Lokað") throw Error("Incomplete Njarðvíkur evenings");
  return days.slice(0, 5).map((day, i) => {
    const value = evening[i].slice(day.length + 2);
    const later = value === "Lokað" ? [] : [interval(value)];
    if (later.length && later[0].start < morning.end) throw Error("Overlapping Njarðvíkur sessions");
    return [morning, ...later];
  }).concat([[], []]);
}

export function parseReykjanesbaerPool(html, source, slug) {
  const today = checkEdition(source);
  if (!isReykjanesbaerPool(slug)) throw Error("Unknown Reykjanesbær pool: " + slug);
  const $ = load(html);
  if (source.url !== reykjanesbaerHoursUrls[slug] ||
      $('link[rel="canonical"]').attr("href") !== source.url ||
      values($, $("main h1")).join("|") !== names[slug]) throw Error("Wrong Reykjanesbær venue");
  const heading = $("main h2").filter((_, e) => normalized($(e).text()) === "Opnunartími");
  if (heading.length !== 1 || !isVisibleIcelandEvidence($, heading[0])) throw Error("Missing Reykjanesbær hours heading");
  const scope = heading.nextUntil("h2");
  const week = ordinaryWeek($, scope, slug);
  const hours = [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)];
  const tables = readTables($, scope.toArray()).filter(rows => rows[0][0] === holidayTitle);
  if (!tables.length && today > "2027-01-01") return { hours, exceptions: [], preserveExistingExceptions: true };
  const dates = slug === "stapalaug" ? stapaFestive : festive;
  const rows = tables[0];
  if (tables.length !== 1 || rows[0].join("|") !== holidayTitle + "|" ||
      rows.length !== dates.length + 1 || rows.slice(1).some((r, i) => r.length !== 2 || r[0] !== dates[i][1])) {
    throw Error("Missing or incomplete Reykjanesbær 2026–27 holiday table");
  }
  const exceptions = dates.map(([day], i) => {
    const value = rows[i + 1][1];
    const exception = { from: day, to: day, kind: "swim", source };
    if (slug === "njardevikur" && /^Opið til kl\. \d{2}:\d{2}$/u.test(value)) return { ...exception, unconfirmed: true };
    return { ...exception, intervals: value === "Lokað" ? [] : [interval(value)] };
  });
  return { hours, exceptions, specialHours: source };
}

export function reykjanesbaerVenuesForRefresh() {
  return Object.entries(reykjanesbaerPools).map(([slug, { url }]) => ({
    slug, url, destination: (facility, section) => facility.sections.length === 1 &&
      matchesNordicReviewPin(facility, section, pins[slug]) && section.website === url,
    parse: (html, source, id) => parseReykjanesbaerPool(html, source, id),
  }));
}
