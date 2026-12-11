import { load } from "cheerio";
import { checkEdition, EDITION_START, EDITION_END, interval, normalized, regularHours } from "./iceland-pool-hours-shared.mjs";

export const grundarfjordurUrl = "https://www.grundarfjordur.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamidstod";
export const grundarfjordurEnglishUrl = "https://www.grundarfjordur.is/is/eng/sports-leisure-activities/grundarfjordur-sports-center";
const slug = "grundarfjordur";

function scopedTable(html, lang) {
  const $ = load(html);
  const title = lang === "is" ? "Íþróttamiðstöð (sundlaug og íþróttahús)" :
    "Grundarfjörður Sports Center (Sports Hall & Swimming Pool Grundarfjörður)";
  const heads = $("h1").toArray().map(node => normalized($(node).text()));
  const labels = lang === "is" ? ["Sumaropnun", "Vetraropnun", "Mánudaga til föstudaga:", "Laugardaga:", "Sunnudaga:"] :
    ["Summer opening", "Winter opening", "Monday to Friday", "Saturday", "Sunday"];
  if (heads.length !== 1 || heads[0] !== title) throw new Error("Grundarfjörður source does not identify the pool");
  const narrative = normalized($(".entryContent").first().text());
  if (lang === "is") {
    if (/sundlaugin og vaðlaugin eru aðeins opnar yfir sumartímann/iu.test(narrative)) {
      throw new Error("Grundarfjörður Icelandic source has summer-only basin access");
    }
    const season = narrative.match(/Sumaropnun er frá (\d{1,2})\. maí\s*[-–]\s*(\d{1,2})\. september/giu);
    if (season?.length !== 1 || !/^Sumaropnun er frá 1\. maí\s*[-–]\s*30\. september$/iu.test(season[0])) {
      throw new Error("Grundarfjörður summer period changed or missing");
    }
  } else if (!/hot tubs and swimming pool is open all year/iu.test(narrative)) {
    throw new Error("Grundarfjörður English winter basin access is unclear");
  }
  const parseRows = table => $(table).find("tr").toArray().map(row =>
    $(row).children("th,td").toArray().map(cell => normalized($(cell).text())));
  const tables = $(".entryContent table").toArray().map(parseRows).filter(rows => rows[0]?.includes(labels[0]) || rows[0]?.includes(labels[1]));
  const rows = tables[0];
  if (tables.length !== 1 || rows.length !== 4 || rows.some(row => row.length !== 3) ||
    rows[0][0] !== "" || rows[0][1] !== labels[0] || rows[0][2] !== labels[1] ||
    rows.slice(1).some((row, i) => row[0] !== labels[i + 2])) {
    throw new Error("Grundarfjörður pool timetable structure changed or ambiguous");
  }
  const winterWeekday = lang === "is" ? rows[1][2].split(/\s+og\s+/iu) :
    rows[1][2].replace(/\s*[-–]\s*/gu, "-").match(/^(\d{2}:\d{2}-\d{2}:\d{2})-(\d{2}:\d{2}-\d{2}:\d{2})$/u)?.slice(1);
  if (winterWeekday?.length !== 2 || rows[3][2].toLowerCase() !== (lang === "is" ? "lokað" : "closed")) {
    throw new Error("Grundarfjörður winter weekdays or Sunday format changed");
  }
  const weekday = winterWeekday.map(interval);
  if (weekday[0].end >= weekday[1].start) throw new Error("Grundarfjörður winter windows overlap");
  interval(rows[2][2]); // Both sources must still identify a Saturday interval; do not certify its start.
  return { summer: rows.slice(1).map(row => interval(row[1])), weekday };
}

export function parseGrundarfjordur(native, source, venueSlug, english) {
  if (venueSlug !== slug || source.url !== grundarfjordurUrl || !english) throw new Error("Both official Grundarfjörður pages required");
  checkEdition(source);
  const is = scopedTable(native, "is"), en = scopedTable(english, "en");
  if (JSON.stringify(is.weekday) !== JSON.stringify(en.weekday) || JSON.stringify(is.summer) !== JSON.stringify(en.summer)) {
    throw new Error("Grundarfjörður translations disagree beyond the unresolved Saturday scope");
  }
  const week = [...Array.from({ length: 5 }, () => is.weekday), null, []];
  const hours = regularHours("Sundlaug og heitir pottar", "swim", week, EDITION_START, EDITION_END, source);
  hours.facilityOnly = true;
  hours.notes = ["Vetrartími á laugardögum er óstaðfestur. Opnunartímar á frídögum geta verið aðrir."];
  return { hours: [hours], preserveExistingExceptions: true };
}

export function grundarfjordurVenuesForRefresh() {
  return [{ slug, url: grundarfjordurUrl, extraUrl: grundarfjordurEnglishUrl, parse: parseGrundarfjordur }];
}
