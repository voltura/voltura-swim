import { addDays, weekday } from "../src/availability.ts";
import { addOverride, clockRanges, combineSwimWindows, dateOf, lines, weekdays } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const venues = {
  "vaggeryds-simhall": "Välkommen till Vaggeryds simhall",
  "skillingaryds-simhall": "Välkommen till Skillingaryds simhall",
};
const accessRule = "Under dessa tider är kassan öppen. Efter att kassan har stängt får du vara kvar i bassängen i 30 minuter.";
const dateRow = /^(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag) (\d{1,2})\/(12|1)(?:-(20\d{2}))?(?: (STÄNGT))?$/iu;
const session = /^-\s*(?:motionssim|allmänhetens bad(?: \((?:motionssim 2 banor|ingen lina)\))?|familjebad\s*\(barn under 18 år måste ha vuxet sällskap\))$/iu;
const range = /^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/u;

export function vaggerydWinterEdition($, venue, source, today, swim, entry) {
  const title = venues[venue.id];
  if (!title) return { exceptions: [], notices: [] };
  const heading = $("main #h-Oppettiderunderjulochnyar");
  if (!heading.length) return { exceptions: [], notices: [] };
  const canonical = $("link[rel=canonical]").attr("href");
  if (heading.length !== 1 || normal(heading.text()) !== "Öppettider under jul och nyår" ||
      normal($("main h1").text()) !== title ||
      !canonical || !URL.canParse(canonical, source.url) || new URL(canonical, source.url).href !== source.url) {
    throw new Error("Unrecognized Vaggeryd winter timetable");
  }
  const table = heading.nextUntil("h1,h2,h3").filter("table");
  const footer = normal(table.next("p").text());
  if (table.length !== 1 || !footer.startsWith(accessRule)) throw new Error("Missing Vaggeryd winter entry rule");
  const trs = table.find("tr").toArray();
  const header = $(trs.shift()).children("th,td").toArray().map(node => normal($(node).text()));
  if (header.join(" / ") !== "Dag / Tid") throw new Error("Unrecognized Vaggeryd winter table heading");
  const parts = ($cell) => lines($, $cell.children().length && !$cell.children().is("br") ? $cell.children() : $cell);
  const years = [...new Set(trs.flatMap(tr => {
    const m = normal($(tr).children().first().text()).match(dateRow);
    return m?.[3] === "1" && m[4] ? [Number(m[4])] : [];
  }))];
  if (years.length !== 1) throw new Error("Missing exact Vaggeryd winter edition year");
  const year = years[0];
  if (today < (year - 1) + "-11-01" || today > year + "-01-31") return { exceptions: [], notices: [] };
  const dates = new Map();
  let active;
  for (const tr of trs) {
    const cells = $(tr).children("th,td");
    if (cells.length !== 2) throw new Error("Incomplete Vaggeryd winter table row");
    const text = normal(cells.first().text());
    const day = text.match(dateRow);
    if (day) {
      const expectedYear = day[3] === "12" ? year - 1 : year;
      const date = dateOf(day[2] + "/" + day[3], today, expectedYear);
      if (!date || (day[4] && Number(day[4]) !== expectedYear) ||
          weekdays[weekday(date)] !== day[1].toLowerCase() ||
          (active && date <= active.date) || normal(cells.last().text())) {
        throw new Error("Invalid Vaggeryd winter date");
      }
      active = { date, closed: Boolean(day[5]), slots: [], notes: new Set() };
      dates.set(date, active);
      continue;
    }
    const labels = [];
    for (const part of parts(cells.first())) {
      if (/^\(barn under 18 år måste ha vuxet sällskap\)$/iu.test(part) && /^-\s*familjebad$/iu.test(labels.at(-1) ?? "")) {
        labels[labels.length - 1] += " " + part;
      } else labels.push(part);
    }
    const values = parts(cells.last());
    if (!active || active.closed || !labels.length || labels.length !== values.length ||
        labels.some(label => !session.test(label)) || values.some(value => !range.test(value))) {
      throw new Error("Unverified Vaggeryd winter session row");
    }
    for (const [index, time] of values.entries()) {
      const [interval] = clockRanges(time) ?? [];
      if (!interval || active.slots.at(-1)?.end > interval.start) throw new Error("Invalid Vaggeryd winter hours");
      active.slots.push(interval);
      const label = labels[index];
      if (/ingen lina/iu.test(label)) active.notes.add("Allmänhetens bad utan banlinor kl. " + time + ".");
      if (/barn under 18 år/iu.test(label)) active.notes.add("Familjebad kl. " + time + ". Barn under 18 år måste ha en vuxen med sig.");
    }
  }
  const editionDates = [...dates.keys()];
  const first = editionDates[0], last = editionDates.at(-1);
  if (!first?.startsWith((year - 1) + "-12-") || !last?.startsWith(year + "-01-") ||
      [...dates.values()].some(day => !day.closed && !day.slots.length)) throw new Error("Incomplete Vaggeryd winter edition");
  const exceptions = [], notices = [];
  for (let date = first; date <= last; date = addDays(date, 1)) {
    if (date < today) continue;
    const day = dates.get(date);
    if (!day) {
      for (const group of [swim, entry]) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
      continue;
    }
    const admissions = combineSwimWindows(day.slots);
    const water = admissions.map((part, i) => ({ ...part, end: Math.min(1440, part.end + 30, admissions[i + 1]?.start ?? 1440) }));
    addOverride(exceptions, entry, date, admissions);
    addOverride(exceptions, swim, date, water);
    for (const text of day.notes) notices.push({ from: date, to: date, text, url: source.url });
  }
  return { exceptions, notices };
}
