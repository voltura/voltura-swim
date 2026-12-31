import { addDays } from "../src/availability.ts";
import { lines, addOverride, clockRanges } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const from = "2026-12-21";
const to = "2027-01-10";
const unknownDates = ["2027-01-05", "2027-01-06"];
const entries = [
  ["28-30 december,", ["2026-12-28", "2026-12-29", "2026-12-30"]],
  ["4 januari", ["2027-01-04"]],
  ["7 och 8 januari", ["2027-01-07", "2027-01-08"]],
];
const warmText = "Varmvattenbassängen har 70 centimeter djup under lovbadet.";

function isSource(link, url) {
  try { return Boolean(link) && new URL(link, url).href === url; } catch { return false; }
}

export function isKlippanHolidayPage($, url) {
  return $ && isSource($('link[rel="canonical"]').attr("href"), url) &&
    $("main h1").length === 1 && normal($("main h1").text()) === "Julöppettider på Klippans badhus" &&
    $("main table").toArray().some(node => /Reception\/Badtid/iu.test($(node).find("tr").first().text()) && $(node).find("tr").length > 1);
}

export function updateKlippanHolidayWarmPool({ opening, holiday, url, today, hours, exceptions, periods, previous }) {
  const announced = opening("main a[href]").filter((_, node) =>
    isSource(opening(node).attr("href"), url) &&
    lines(opening, node).includes("Jul och Nyårs öppettider 2026/2027, 21-31/12 och 1-10/1"));
  if (announced.length !== 1 || today > to) return [];

  const warm = hours[1];
  const scopedDates = [...entries.flatMap(([, dates]) => dates), ...unknownDates].filter(date => date >= today);
  const title = holiday && holiday("main h2").filter((_, node) => normal(holiday(node).text()) === "Avvikande tider under jul & nyår");
  const readable = title?.length === 1 && periods.size > 0;
  const previousFacts = previous?.sources.facts?.url === url && previous.sources.facts.checkedAt;
  // A holiday-only failure cannot make the general weekly timetable take over the listed edition.
  if (!readable && previousFacts) {
    const keep = previous.exceptions.filter(item => item.from === item.to && item.from >= today && item.from >= from && item.to <= to &&
      (item.label === hours[0].label && item.kind === hours[0].kind || item.label === hours[2].label && item.kind === hours[2].kind ||
       item.label === warm.label && item.kind === warm.kind && item.intervals?.length === 0));
    const key = item => item.from + "|" + item.kind + "|" + item.label;
    const duplicate = new Set(keep.map(key));
    exceptions.splice(0, exceptions.length, ...exceptions.filter(item => !duplicate.has(key(item))), ...keep);
  }
  if (!holiday) {
    // The primary page confirms a different edition, not the ordinary lap or entry hours.
    for (let date = today > from ? today : from; date <= to; date = addDays(date, 1)) {
      for (const group of [hours[0], hours[2]]) {
        if (exceptions.some(item => item.from === date && item.to === date && item.label === group.label && item.kind === group.kind)) continue;
        exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
      }
    }
  }
  const notices = [];
  const windows = new Map();
  if (readable) {
    const copy = title.nextUntil("h1,h2,h3", "p").toArray().map(node => lines(holiday, node));
    for (const [label, dates] of entries) {
      const blocks = copy.filter(rows => rows[0] === label);
      if (blocks.length !== 1) continue;
      const evidence = blocks[0].filter(line => /^\d{2}:\d{2}-\d{2}:\d{2} Fri lek i 25:an bana 1-4, 70\s*cm djup i varmvattenbassängen$/u.test(line));
      if (evidence.length !== 1) continue;
      const [window] = clockRanges(evidence[0]) ?? [];
      if (!window) continue;
      const corroborated = dates.every(date => periods.get(date)?.some(({ start, end }) => start === window.start && end === window.end));
      if (!corroborated) continue;
      for (const date of dates) windows.set(date, [window]);
      if (dates.at(-1) >= today) notices.push({ from: dates[0], to: dates.at(-1), url, text: warmText });
    }
  } else if (previousFacts) {
    for (const [, dates] of entries) {
      const notice = previous.notices.find(item => item.url === url && item.text === warmText &&
        item.from === dates[0] && item.to === dates.at(-1));
      if (!notice || notice.to < today) continue;
      notices.push(notice);
      for (const date of dates) {
        const last = previous.exceptions.findLast(item => item.from === date && item.to === date &&
          item.label === warm.label && item.kind === warm.kind && !item.unconfirmed && item.intervals?.length === 1);
        if (last) windows.set(date, last.intervals);
      }
    }
  }
  const scope = new Set(scopedDates);
  exceptions.splice(0, exceptions.length, ...exceptions.filter(item => !(item.label === warm.label && item.kind === warm.kind &&
    item.from === item.to && scope.has(item.from) && item.intervals?.length !== 0)));
  for (const date of scopedDates) {
    if (exceptions.some(item => item.label === warm.label && item.kind === warm.kind && item.from === date && item.to === date &&
      item.intervals?.length === 0 && !item.unconfirmed)) continue;
    if (windows.has(date)) addOverride(exceptions, warm, date, windows.get(date));
    else exceptions.push({ from: date, to: date, label: warm.label, kind: warm.kind, unconfirmed: true });
  }
  return notices;
}
