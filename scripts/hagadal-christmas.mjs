
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, dateOf, weekdays } from "./swedish-timetable.mjs";

const from = "2026-12-21", to = "2027-01-06", missing = "2026-12-27";
const scopes = [{ label: "Bad", kind: "swim" }, { label: "Insläpp", kind: "entry" }];

export function hagadalChristmas($, article, source, start, today, lead, prior) {
  if (today > to || start !== "2026-08-31" || source.url !== "https://www.hultsfred.se/artikel/simhallens-oppettider/" ||
    $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== source.url ||
    article.find("h1").length !== 1 || normal(article.find("h1").text()) !== "Simhallens öppettider") return;
  if (!/gäller inte under lov, se särskilda öppettider/iu.test(normal(article.text()))) return;
  const block = article.find("details").filter((_, node) => normal($(node).children("summary").text()) === "Julöppet");
  const table = block.children("table");
  if (block.length !== 1 || table.length !== 1) return;
  const [header, ...rows] = table.find("tr").toArray();
  const cells = node => $(node).children("th,td").toArray().map(cell => normal($(cell).text()));
  if (cells(header).join("|") !== "|Simhall|Friskotek") return;

  const edition = $('meta[property="article:modified_time"]');
  const updated = edition.attr("content")?.slice(0, 10);
  if (edition.length !== 1 || !/^2026-12-\d{2}$/u.test(updated ?? "")) return;
  const priorSunday = reviewedHagadalRows(prior, source).filter(item => item.from === missing);
  const oldEdition = updated < "2026-12-17" && !priorSunday.some(item => !item.unconfirmed);
  const values = new Map();
  let active;
  try {
    for (const row of rows) {
      const [label, water, , ...extra] = cells(row);
      if (extra.length || water === undefined) return;
      if (label) {
        const match = label.toLowerCase().match(/^(\p{L}+) (\d{1,2}) (dec|jan)$/u);
        if (!match) return;
        active = dateOf(match[2] + " " + match[3], today, match[3] === "dec" ? 2026 : 2027);
        if (!active || active < from || active > to || weekdays[weekday(active)] !== match[1] ||
          values.has(active) || (values.size && active <= [...values.keys()].at(-1))) return;
        values.set(active, []);
      } else if (!active || !values.get(active).length || values.get(active).at(-1).closed) return;
      if (/^stängt$/iu.test(water) && label) values.get(active).push({ closed: true });
      else {
        const range = /^\d{1,2}[.:]\d\d\s*[-–]\s*\d{1,2}[.:]\d\d$/u.test(water) && clockRanges(water)?.[0];
        if (!range) return;
        values.get(active).push(range);
      }
    }
  } catch { return; }
  if (values.size !== 17 && !(oldEdition && values.size === 16 && !values.has(missing))) return;
  const exceptions = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    if (date === missing && !values.has(date)) {
      scopes.forEach(group => exceptions.push({ from: date, to: date, kind: group.kind, label: group.label, unconfirmed: true }));
      continue;
    }
    const rows = values.get(date);
    if (!rows?.length) return;
    const windows = rows[0].closed ? [] : rows;
    if (windows.some((window, i) => i > 0 && window.start < windows[i - 1].end)) return;
    addOverride(exceptions, scopes[0], date, windows);
    addOverride(exceptions, scopes[1], date, windows.map(window => ({ ...window, end: window.end - lead }))
      .filter(window => window.start < window.end));
  }
  return exceptions;
}

function reviewedHagadalRows(prior, source) {
  if (prior?.sources?.hours?.url !== source.url) return [];
  return (prior.exceptions ?? []).filter(row => row.from === row.to && row.from >= from && row.to <= to &&
    scopes.some(group => row.kind === group.kind && row.label === group.label));
}

export function retainedHagadalChristmas(prior, source, today) {
  if (today > to) return;
  const exceptions = reviewedHagadalRows(prior, source);
  if (exceptions.length !== 34) return;
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const rows = exceptions.filter(item => item.from === date);
    if (rows.length !== 2 || !scopes.every(group => rows.some(item => item.kind === group.kind && item.label === group.label)) ||
        !(rows.every(item => Array.isArray(item.intervals) && !item.unconfirmed) ||
          date === missing && rows.every(item => item.unconfirmed))) return;
  }
  return { hours: prior.hours, hoursSource: prior.sources.hours, exceptions };
}

export function hagadalSchoolHolidayHold(calendar, today, prior) {
  if (today > "2027-01-08") return [];
  const url = "https://www.hultsfred.se/artikel/lasarstider-2026-2027-grundskola-och-hultsfreds-gymnasium/";
  const canonical = calendar?.("link[rel=canonical]");
  const article = calendar?.("article.single");
  const heading = article?.find("h1");
  const verified = canonical?.length === 1 && canonical.attr("href") === url && heading?.length === 1 &&
    normal(heading.text()) === "Läsårstider 2026/2027 grundskola och Hultsfreds gymnasium" &&
    article.find("p").toArray().some(node =>
      normal(calendar(node).text()).startsWith("Eleverna börjar fredagen den 8 januari 2027 (lovdag 8 januari)"));
  return ["2027-01-07", "2027-01-08"].flatMap(date => scopes.flatMap(group => verified ||
    prior?.exceptions.some(row => row.from === date && row.to === date && row.kind === group.kind &&
      row.label === group.label && row.unconfirmed) ? [{ from: date, to: date, ...group, unconfirmed: true }] : []));
}
