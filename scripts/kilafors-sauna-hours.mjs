import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { clockRanges, fullClock } from "./swedish-timetable.mjs";

export const kilaforsSaunaUrl = "https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/kilafors-simhall";
const title = "Bastu: jul och nyår";
const closedPrefix = "Bastun är stängd:";
const monthNames = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"];
const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const holidayLabels = new Map([
  ["12-24", "julafton"], ["12-25", "juldagen"], ["12-26", "annandag jul"],
  ["12-31", "nyårsafton"], ["01-01", "nyårsdagen"], ["01-05", "trettondagsafton"], ["01-06", "trettondag jul"],
]);

export function parseKilaforsSauna(html, today) {
  const page = load(html);
  const canonical = page('link[rel="canonical"]').attr("href");
  const heading = page("main h2#h-OppettiderbastuJulnyar");
  const table = heading.closest(".sv-collapsible-content").find("table");
  const modified = page("main dt").filter((_, node) => normal(page(node).text()) === "Senast uppdaterad:").next("dd");
  const edition = /^(\d{1,2}) (\p{L}+) (20\d{2}) kl\. \d{2}\.\d{2}$/u.exec(normal(modified.text()));
  if (!canonical || new URL(canonical, kilaforsSaunaUrl).href !== kilaforsSaunaUrl ||
      normal(page("main h1").text()) !== "Kilafors simhall" || heading.length !== 1 ||
      normal(heading.text()) !== "Öppettider bastu Jul & nyår" || table.length !== 1 ||
      modified.length !== 1 || !edition || normal(table.find("caption").text()) !== "Simhallens öppettider") {
    throw new Error("Unrecognized Kilafors sauna edition");
  }
  const month = monthNames.indexOf(edition[2]) + 1;
  const stamp = edition[3] + "-" + String(month).padStart(2, "0") + "-" + edition[1].padStart(2, "0");
  if (!month || !Number.isFinite(Date.parse(stamp)) || new Date(stamp).toISOString().slice(0, 10) !== stamp) {
    throw new Error("Invalid Kilafors sauna edition date");
  }
  if (stamp > today || stamp < addDays(today, -250)) return null;
  const year = Number(edition[3]) - Number(month === 1);
  if (today > (year + 1) + "-01-06") return null;
  const rows = table.find("tr").toArray().map(row =>
    page(row).children("th, td").toArray().map(node => normal(page(node).text())));
  if (rows.length !== 16 || rows[0].join("|") !== "Dag|Datum|Öppet") throw new Error("Incomplete Kilafors sauna edition");
  const dated = new Map();
  for (const [index, [label, rawDate, clocks, ...rest]] of rows.slice(1).entries()) {
    const date = addDays(year + "-12-23", index);
    const short = Number(date.slice(8)) + "/" + Number(date.slice(5, 7));
    const key = date.slice(5);
    const kind = label?.toLowerCase();
    const day = weekdays[weekday(date)];
    if (rest.length || rawDate !== short || (kind !== day && kind !== holidayLabels.get(key))) {
      throw new Error("Conflicting Kilafors sauna date");
    }
    const closed = /^stängt[.]?$/iu.test(clocks ?? "");
    const intervals = closed ? [] : /^\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2}$/u.test(clocks ?? "") ? clockRanges(fullClock(clocks)) : null;
    if (intervals === null || (!intervals.length && !closed)) {
      throw new Error("Unrecognized Kilafors sauna opening row");
    }
    dated.set(date, intervals);
  }
  return dated;
}

export async function collectKilaforsSauna(section, previous, today, stamp, fetchOfficial, trySource) {
  const match = item => item.title === title && item.url === kilaforsSaunaUrl;
  const prior = previous?.schedules?.find(item => match(item) && item.to >= today);
  const rows = await trySource(kilaforsSaunaUrl, async () => parseKilaforsSauna(await fetchOfficial(kilaforsSaunaUrl), today));
  section.schedules = section.schedules.filter(item => !match(item));
  const closure = note => note.startsWith(closedPrefix);
  if (section.visit) section.visit.notes = section.visit.notes.filter(note => !closure(note));
  if (rows === undefined && prior) {
    section.schedules.push(prior);
    section.visit ??= { notes: [], links: [] };
    section.visit.notes.push(...previous.visit?.notes.filter(closure) ?? []);
    return;
  }
  if (!rows) return;
  const remaining = [...rows].filter(([date]) => date >= today);
  if (!remaining.length) return;
  const windows = remaining.flatMap(([date, periods]) => periods.map(({ start, end }) => (
    { date, start, end, publicLanes: null, activities: ["Bastu"] }
  )));
  if (windows.length) section.schedules.push({
    title, url: kilaforsSaunaUrl, checkedAt: stamp, from: remaining[0][0], to: remaining.at(-1)[0], windows,
  });
  const closed = remaining.filter(([, periods]) => !periods.length)
    .map(([date]) => Number(date.slice(8)) + "/" + Number(date.slice(5, 7)));
  if (closed.length) {
    section.visit ??= { notes: [], links: [] };
    section.visit.notes.push(closedPrefix + " " + closed.join(", ") + ".");
  }
}

