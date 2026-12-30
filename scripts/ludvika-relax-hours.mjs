import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { clockRanges, fullClock } from "./swedish-timetable.mjs";

export const ludvikaRelaxUrl = "https://www.ludvika.se/uppleva-och-gora/sporthallen-ludvika/sporthallen-och-badets-oppettider-och-priser";
const title = "Relax: jul och nyår";
const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const access = new Set(["Mix med badkläder", "Damer", "Herrar"]);
const closedPrefix = "Relaxen är stängd:";
const pricePrefix = "Vuxenentré med Relax:";
const reservedPrefix = "Relaxen är privatbokad:";
const revisedDays = new Set(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-28", "2026-12-29",
  "2026-12-30", "2027-01-02", "2027-01-04", "2027-01-05", "2027-01-06"]);
const numericDay = /^(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag) (\d{1,2}) (december|januari)(?: Trettondedag jul)?$/iu;

export function parseLudvikaRelax(html, today) {
  const page = load(html);
  const canonical = page("link[rel=canonical]").attr("href");
  const mod = page("main time[datetime]");
  const stamp = mod.attr("datetime");
  const section = page("main h2#h-RelaxensavvikandeoppettiderJulNyar").closest(".sv-text-portlet").next();
  const table = section.find("table");
  if (!canonical || new URL(canonical, ludvikaRelaxUrl).href !== ludvikaRelaxUrl ||
      normal(page("main h1").text()) !== "Öppettider och priser Sporthallen" || table.length !== 1 ||
      mod.length !== 1 || !/^20\d{2}-\d\d-\d\dT/u.test(stamp ?? "") || !Number.isFinite(Date.parse(stamp))) {
    throw new Error("Unrecognized Ludvika Relax holiday edition");
  }
  const published = stamp.slice(0, 10);
  if (published > today || published < addDays(today, -70)) return null;
  const december = Number(published.slice(0, 4)) - (published.slice(5, 7) === "01" ? 1 : 0);
  const read = node => {
    const cell = page(node).clone();
    cell.find("br").replaceWith(" ");
    cell.find("p").after(" ");
    return normal(cell.text());
  };
  const rows = table.find("tr").toArray().map(row => page(row).children("th,td").toArray().map(read)).filter(row => row.some(Boolean));
  if (rows[0].join("|") !== "Dag|Tid|Damer/Herrar/Mix" || rows.length < 5 || rows.length > 23) {
    throw new Error("Incomplete Ludvika Relax holiday schedule");
  }
  const revised = published === "2026-12-17" || published === "2026-12-21";
  const dated = new Map(), closures = new Set(), reserved = new Set();
  for (const [label, clocks, audience, ...extra] of rows.slice(1)) {
    // The operator misspells December in this specific reviewed row.
    const normalized = revised && label === "Måndag 21 decemcer" ? "Måndag 21 december" : label;
    const dateMatch = numericDay.exec(normalized);
    const privateBooking = revised && normalized === "Lördag 2 januari" && clocks === "Abonnerat" && audience === "Abonnerat";
    const intervals = privateBooking ? [] : clockRanges(fullClock(clocks ?? ""));
    if (!dateMatch || extra.length || intervals === null ||
        (!privateBooking && (intervals.length ? !access.has(audience) : !/^[–-]$/u.test(audience ?? "")))) {
      throw new Error("Unrecognized Ludvika Relax holiday row");
    }
    const [, name, n, month] = dateMatch;
    const january = month.toLowerCase() === "januari";
    const date = (december + Number(january)) + (january ? "-01-" : "-12-") + n.padStart(2, "0");
    if (!Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date || date > addDays(published, 42) ||
        date < addDays(published, -14) || daysWrong(name, date) || dated.has(date)) throw new Error("Conflicting Ludvika Relax holiday dates");
    dated.set(date, intervals.map(x => ({ ...x, audience })));
    if (privateBooking) reserved.add(date);
    else if (!intervals.length) closures.add(date);
  }
  if (revised && (dated.size !== revisedDays.size || ![...revisedDays].every(date => dated.has(date)) ||
      dated.get("2027-01-06").length !== 2)) throw new Error("Incomplete revised Ludvika Relax holiday schedule");
  const text = normal(section.text());
  if (/Julafton\/juldagen\/annandag jul samt Nyår och nyårsdagen\s*[–-]\s*STÄNGT(?:Dag|\s|$)/iu.test(text) &&
      [...dated.keys()].some(date => date.startsWith(december + "-12-")) && [...dated.keys()].some(date => date.startsWith((december + 1) + "-01-"))) {
    for (const date of [december+"-12-24",december+"-12-25",december+"-12-26",december+"-12-31",(december+1)+"-01-01"]) {
      if (dated.get(date)?.length) throw new Error("Conflicting Ludvika Relax closure");
      closures.add(date);
    }
  }
  if (revised && closures.size !== 5) throw new Error("Missing Ludvika Relax holiday closures");
  const price = page("main h2, main h3").filter((_, node) => normal(page(node).text()) === "Priser för besök på relaxen").closest(".sv-text-portlet");
  const amounts = price.find("li").toArray().flatMap(node => /^Vuxen ordinarie badpris (\d+) kr \+ (\d+) kr$/iu.exec(normal(page(node).text()))?.slice(1) ?? []);
  const exactAdult = amounts.length === 2 ? Number(amounts[0]) + Number(amounts[1]) : undefined;
  return { dated, closures, reserved, exactAdult };
}
function daysWrong(name, date) { return weekdays[weekday(date)] !== name.toLowerCase(); }

export async function collectLudvikaRelax(section, previous, today, stamp, fetchOfficial, trySource) {
  const carried = previous?.schedules?.find(item => item.title === title && item.url === ludvikaRelaxUrl && item.to >= today);
  const oldNotes = previous?.visit?.notes ?? [];
  const verified = await trySource(ludvikaRelaxUrl, async () => {
    const result = parseLudvikaRelax(await fetchOfficial(ludvikaRelaxUrl), today);
    if (carried && (!result || carried.windows.some(item => item.date >= today && !result.dated.has(item.date) &&
        !result.closures.has(item.date)) ||
        today <= "2027-01-02" && oldNotes.some(note => note.startsWith(reservedPrefix)) &&
        !result.reserved.has("2027-01-02") && !result.dated.get("2027-01-02")?.length)) {
      throw new Error("Missing previously verified Ludvika Relax dates");
    }
    return result;
  });
  section.schedules = section.schedules.filter(item => item.title !== title || item.url !== ludvikaRelaxUrl);
  const ours = note => note.startsWith(closedPrefix) || note.startsWith(pricePrefix) || note.startsWith(reservedPrefix);
  if (section.visit) section.visit.notes = section.visit.notes.filter(note => !ours(note));
  if (verified === undefined && carried) {
    section.schedules.push(carried);
    if (section.visit) section.visit.notes.push(...previous.visit?.notes.filter(ours) ?? []);
    return;
  }
  if (!verified) return;
  const windows = [...verified.dated].filter(([date]) => date >= today).sort(([a],[b]) => a.localeCompare(b))
    .flatMap(([date, slots]) => slots.map(({ start, end, audience }) => ({
      date, start, end, publicLanes: null, activities: ["Relax, " + audience],
    })));
  if (!windows.length) return;
  section.schedules.push({ title, url: ludvikaRelaxUrl, checkedAt: stamp, from: windows[0].date, to: windows.at(-1).date, windows });
  section.visit ??= { notes: [], links: [] };
  const closures = [...verified.closures].filter(date => date >= today).sort().map(date =>
    Number(date.slice(8)) + "/" + Number(date.slice(5, 7)));
  if (closures.length) section.visit.notes.push(closedPrefix + " " + closures.join(", ") + ".");
  if (verified.reserved.has("2027-01-02") && today <= "2027-01-02") section.visit.notes.push(reservedPrefix + " 2 januari.");
  if (verified.exactAdult) section.visit.notes.push(pricePrefix + " " + verified.exactAdult + " kr, inklusive badentré.");
  else if (carried) section.visit.notes.push(...oldNotes.filter(note => note.startsWith(pricePrefix)));
}
