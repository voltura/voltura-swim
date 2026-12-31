import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride, bookingHidden, clockRanges, dateOf, emptyWeek, lines, makeGroup } from "./swedish-timetable.mjs";

const vargarda = "https://www.vargarda.se/fritid-natur-och-kultur/simhall---badet/oppettider-jul-och-nyar-2026-2027.html";
const herrljunga = "https://www.herrljunga.se/uppleva-och-gora/simma-och-trana/oppettider-jul--och-nyar";
const osthammar = "https://www.osthammar.se/nyheter/2026/oppettider-under-jul-och-nyar/";
const editions = new Map([
  ["badet-vargarda", { url: vargarda, first: "2026-12-21", last: "2027-01-08", label: "Vårgårda" }],
  ["herrljunga-sportcenter", { url: herrljunga, first: "2026-12-22", last: "2027-01-06", label: "Herrljunga" }],
  ["gimo-simhall", { url: osthammar, first: "2026-12-23", last: "2027-01-08", label: "Gimo" }],
  ["osterbybruks-simhall", { url: osthammar, first: "2026-12-21", last: "2027-01-10", label: "Österbybruk" }],
]);
const hidden = bookingHidden + ",[inert]";
const fullRange = "\\d{1,2}[.:]\\d{2} *[-–] *\\d{1,2}[.:]\\d{2}";
const intervalPattern = new RegExp("^" + fullRange + "$", "u");
const poolLabel = "Simhall";
const noticesText = new Map([
  ["badet-vargarda", "Vårgårda badets jullovsschema 2026/27."],
  ["herrljunga-sportcenter", "Herrljunga Sportcenters jullovsschema 2026/27."],
  ["gimo-simhall", "Gimo simhalls jullovsschema 2026/27."],
  ["osterbybruks-simhall", "Österbybruks simhalls jullovsschema 2026/27."],
]);
const unknown = (out, group, date) => out.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
const fail = label => { throw new Error("Unrecognized " + label + " holiday timetable"); };
function canonical($, url) {
  const links = $("link[rel=canonical]");
  if (links.length !== 1 || !links.attr("href")) return false;
  try { return new URL(links.attr("href"), url).href === url; } catch { return false; }
}
const visible = ($, selector) => $(selector).filter((_, node) => !$(node).closest(hidden).length);
const bareDate = (text, today, edition) => {
  const match = /^(\d{1,2})\/(12|1)$/u.exec(text);
  const date = match && dateOf(text, today, match[2] === "12" ? 2026 : 2027);
  return date && date >= edition.first && date <= edition.last ? date : undefined;
};
const parseRange = (text, label) => {
  if (!intervalPattern.test(text)) fail(label);
  return clockRanges(text)[0];
};
function sorted(windows, label) {
  windows.sort((a, b) => a.start - b.start);
  if (windows.some((window, i) => i > 0 && windows[i - 1].end > window.start)) fail(label);
  return windows;
}
function group(hours, label, kind = "swim") {
  const result = hours.find(row => row.label === label && row.kind === kind);
  if (!result) fail(label);
  return result;
}
function completeDates(map, first, last, label) {
  for (let date = first; date <= last; date = addDays(date, 1)) if (!map.has(date)) fail(label);
}
function parseHerrljunga($, today, edition) {
  if (!canonical($, herrljunga) || normal(visible($, "main h1").text()) !== "Öppettider Jul och nyår 2026/2027") fail(edition.label);
  const rows = new Map();
  const abbreviations = ["mån", "tis", "ons", "tors", "fre", "lör", "sön"];
  for (const node of visible($, "main h3").toArray()) {
    const m = /^(Mån|Tis|Ons|Tors|Fre|Lör|Sön) (\d{1,2}\/(?:12|1))(-27)?:?$/u.exec(normal($(node).text()));
    if (!m) continue;
    const date = bareDate(m[2], today, edition);
    if (!date || (m[3] && date !== "2027-01-01") || abbreviations[weekday(date)] !== m[1].toLowerCase() || rows.has(date)) fail(edition.label);
    const list = $(node).next("ul").children("li").toArray().filter(li => !$(li).closest(hidden).length).map(li => normal($(li).text()));
    const read = label => {
      const match = list.filter(line => line.startsWith(label + ": "));
      if (match.length !== 1) fail(edition.label);
      const value = match[0].slice(label.length + 2);
      return value === "STÄNGT" ? [] : [parseRange(value, edition.label)];
    };
    const reception = read("Reception"), swimming = read("Simhallen");
    if (reception.length !== swimming.length || swimming.some((slot, i) => slot.start < reception[i].start || slot.end > reception[i].end)) fail(edition.label);
    rows.set(date, { reception, swimming });
  }
  completeDates(rows, edition.first, edition.last, edition.label);
  return rows;
}
function parseVargarda($, today, edition) {
  if (!canonical($, vargarda) || normal(visible($, "main h1").text()) !== "Öppettider Jul och Nyår 26/27" ||
      !visible($, "main p").toArray().some(node => normal($(node).text()) === "Vi har stängt alla röda dagar.")) fail(edition.label);
  const rows = new Map(), dayNames = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
  const tables = visible($, "main table");
  if (tables.length !== 3) fail(edition.label);
  const weekRanges = [["2026-12-21", "2026-12-27"], ["2026-12-28", "2027-01-03"], ["2027-01-04", "2027-01-10"]];
  for (const [index, table] of tables.toArray().entries()) {
    for (const node of $(table).find("tr").toArray().slice(1)) {
      if ($(node).closest(hidden).length) continue;
      const cells = $(node).children("td,th").toArray();
      if (cells.length !== 3 || cells.some(cell => $(cell).closest(hidden).length)) fail(edition.label);
      const [day, action, value] = cells.map(cell => normal($(cell).text()));
      const m = /^(\p{L}+) (\d{1,2}\/(?:12|1))$/u.exec(day);
      const date = m && bareDate(m[2], today, edition);
      if (!date || date < weekRanges[index][0] || date > weekRanges[index][1] || dayNames[weekday(date)] !== m[1].toLowerCase()) fail(edition.label);
      const row = rows.get(date) ?? { public: [], lap: [], closed: false, fitness: false };
      if (action === "STÄNGT" && value === "STÄNGT") {
        if (row.closed || row.public.length || row.lap.length || row.fitness) fail(edition.label);
        row.closed = true;
      } else {
        if (row.closed) fail(edition.label);
        const slot = parseRange(value, edition.label);
        if (/^Allmänhetens bad$|^Allmänheten$/u.test(action)) row.public.push(slot);
        else if (action === "Motionssim") row.lap.push(slot);
        else if (action === "Motionssim varmbad (vuxna)") row.lap.push({ ...slot, restricted: true, note: "Varmbad för vuxna" });
        else if (/^Aquafitness(?: 45)?$/u.test(action)) row.fitness = true;
        else fail(edition.label);
      }
      rows.set(date, row);
    }
  }
  const exactDates = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-28", "2026-12-29", "2026-12-30",
    "2027-01-04", "2027-01-05", "2027-01-07", "2027-01-08"];
  if (rows.size !== exactDates.length || exactDates.some(date => !rows.has(date))) fail(edition.label);
  for (const date of ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"]) rows.set(date, { public: [], lap: [], closed: true });
  for (const row of rows.values()) {
    sorted(row.public, edition.label);
    sorted(row.lap, edition.label);
  }
  return rows;
}
function parseOsthammar(venue, page, bulletin, today, edition) {
  const title = venue.id === "gimo-simhall" ? "Gimo simhall" : "Österbybruks simhall";
  if (!canonical(page, venue.url) || normal(visible(page, "h1").text()) !== title ||
      !canonical(bulletin, osthammar) ||
      !visible(bulletin, "a[href]").toArray().some(node => {
        const a = bulletin(node), href = new URL(a.attr("href"), osthammar);
        return href.origin + href.pathname === venue.url && /^#\d+$/u.test(href.hash) &&
          normal(a.text()) === title + " - Öppettider under jul och nyår " + (venue.id === "gimo-simhall" ? "23/12-8/1" : "23/12-10/1");
      })) fail(edition.label);
  const tables = visible(page, "h2").filter((_, node) => normal(page(node).text()) === "Avvikande öppettider")
    .toArray().map(node => page(node).next("dl"));
  // The municipal site publishes mobile and desktop copies of the schedule.
  if (!tables.length || tables.length > 2 || tables.some(table => table.length !== 1)) fail(edition.label);
  const readRows = table => {
    const rows = new Map();
    const pairs = table.children("dt,dd").toArray();
    if (pairs.length % 2 !== 0 || pairs.some(i => page(i).closest(hidden).length)) fail(edition.label);
    for (let i = 0; i < pairs.length; i += 2) {
      const key = pairs[i], value = pairs[i + 1];
      if (key.tagName !== "dt" || value.tagName !== "dd") fail(edition.label);
      const date = bareDate(normal(page(key).text()), today, edition);
      if (!date || rows.has(date)) fail(edition.label);
      rows.set(date, lines(page, page(value)));
    }
    // Östhammar removes elapsed days from both copies each morning.
    // Only the leading archive may disappear. Every date from today
    // through the end of the bulletin must still be present.
    completeDates(rows, today > edition.first ? today : edition.first, edition.last, edition.label);
    return rows;
  };
  const maps = tables.map(readRows);
  const rows = maps[0];
  if (maps[1] && (maps[1].size !== rows.size || [...rows].some(([date, data]) => JSON.stringify(data) !== JSON.stringify(maps[1].get(date))))) fail(edition.label);
  const result = new Map();
  for (const [date, events] of rows) {
    const row = { lap: [], teaching: [], general: [], closed: events.length === 1 && events[0] === "Stängt" };
    if (!events.length) fail(edition.label);
    if (!row.closed) for (const event of events) {
      const m = new RegExp("^(" + fullRange + ") (.+)$", "u").exec(event);
      if (!m) fail(edition.label);
      const slot = parseRange(m[1], edition.label);
      switch (m[2]) {
        case "Motionssim obevakat": row.lap.push({ ...slot, note: "Obevakat motionssim" }); break;
        case "Motionssim S": row.lap.push(slot); break;
        case "Allmänt bad S/U": row.lap.push(slot); row.teaching.push(slot); break;
        case "Allmänt bad U": row.teaching.push(slot); break;
        case "Allmänt bad": row.general.push(slot); break;
        case "För funktionsn. S/U": {
          const restricted = { ...slot, restricted: true, note: "Bad för personer med funktionsnedsättning" };
          row.lap.push(restricted); row.teaching.push(restricted); break;
        }
        default: fail(edition.label);
      }
    }
    for (const slots of [row.lap, row.teaching, row.general]) sorted(slots, edition.label);
    result.set(date, row);
  }
  return result;
}
export function lateSwedishHoliday(venue, page, calendar, today, checkedAt, hours, prior) {
  const edition = editions.get(venue.id);
  if (!edition || venue.hoursCalendarUrl !== edition.url || today > edition.last || today < "2026-12-14") return;
  const { url, first, last, label } = edition;
  const onsite = url === osthammar;
  const proof = onsite ? venue.url : url;
  const text = noticesText.get(venue.id);
  const sectionNotice = { from: first, to: last, text, url };
  const general = onsite ? venue.id === "osterbybruks-simhall" : url === herrljunga;
  // The annual Vårgårda ordinary timetable may still be the old year while
  // its independently verified holiday edition explicitly covers January 1–8.
  // Date-only owners must never imply any ordinary weekly or post-edition hours.
  const vargardaDatedOnly = url === vargarda && today >= "2027-01-01" && !hours.length;
  const generalGroup = source => vargardaDatedOnly ? [
    { label: "Allmänhetens bad", kind: "swim" },
    { label: "Motionssim och varmbad", kind: "swim", poolKind: "lap", poolLength: 16.5 },
    { label: "Babybad", kind: "swim" },
  ].map(spec => ({ ...makeGroup(spec, emptyWeek(), source), validFrom: "2027-01-01", validTo: last }))
    : general ? [makeGroup({ label: poolLabel, kind: "swim" }, emptyWeek().map(() => []), source)] : [];
  try {
    if (!calendar) fail(label);
    const rows = onsite ? parseOsthammar(venue, page, calendar, today, edition)
      : url === herrljunga ? parseHerrljunga(calendar, today, edition) : parseVargarda(calendar, today, edition);
    const source = { url: proof, checkedAt };
    const extra = generalGroup(source);
    if (vargardaDatedOnly) hours = extra;
    const exceptions = [];
    // The operator warns that ordinary hours may vary during school holidays.
    // If its holiday edition omits a date, do not claim drop-in or a closure.
    if (url === vargarda) {
      for (let date = first; date <= last; date = addDays(date, 1)) {
        if (date >= today && !rows.has(date)) {
          for (const scoped of hours.filter(h => h.kind === "swim")) unknown(exceptions, scoped, date);
        }
      }
    }
    for (const [date, row] of rows) {
      if (date < today) continue;
      if (url === herrljunga) {
        addOverride(exceptions, group(hours, "Reception", "entry"), date, row.reception);
        addOverride(exceptions, extra[0], date, row.swimming);
        for (const scoped of ["Motionssim", "Undervisningsbassäng"].map(name => group(hours, name))) {
          if (row.swimming.length) unknown(exceptions, scoped, date);
          else addOverride(exceptions, scoped, date, []);
        }
      } else if (url === vargarda) {
        addOverride(exceptions, group(hours, "Allmänhetens bad"), date, row.public);
        addOverride(exceptions, group(hours, "Motionssim och varmbad"), date, row.lap);
        if (hours.some(h => h.label === "Babybad")) {
          const baby = group(hours, "Babybad");
          if (row.closed) addOverride(exceptions, baby, date, []);
          else unknown(exceptions, baby, date);
        }
      } else {
        const lap = group(hours, "Stora bassängen");
        if (row.general.length && !row.lap.length) unknown(exceptions, lap, date);
        else addOverride(exceptions, lap, date, row.lap);
        const teaching = group(hours, "Undervisningsbassängen");
        if (row.general.length && !row.teaching.length) unknown(exceptions, teaching, date);
        else addOverride(exceptions, teaching, date, row.teaching);
        if (general) addOverride(exceptions, extra[0], date, row.general);
      }
    }
    return { extra, exceptions, notices: [sectionNotice], source };
  } catch {
    // Preserve verified rows and their timestamp if a synchronized source is
    // temporarily unavailable or stops matching the reviewed edition.
    const old = prior?.notices?.find(n => n.text === text && n.url === url && n.to === last);
    if (old && prior.sources?.hours?.url === proof && prior.sources.hours.checkedAt) {
      return {
        extra: generalGroup(prior.sources.hours),
        exceptions: prior.exceptions.filter(r => r.from >= first && r.to <= last && r.to >= today),
        notices: [old], source: prior.sources.hours,
      };
    }
  }
}

const babyCourses = new Map([
  ["herrljunga-sportcenter", {
    url: "https://www.herrljunga.se/uppleva-och-gora/simma-och-trana/simkurser-information/babysim-och-minisim",
    title: "Babysim- och minisimskurser",
    age: /från 4 månaders ålder och då naveln är läkt/iu,
    book: "https://herrljunga.actorsmartbook.se/",
  }],
  ["badet-vargarda", {
    url: "https://vargarda.se/fritid-natur-och-kultur/simhall---badet/babysim-och-babybad.html",
    canonical: "https://www.vargarda.se/fritid-natur-och-kultur/simhall---badet/babysim-och-babybad.html",
    title: "Babysim och babybad",
    age: /Barnet skall vara 4 månader/iu,
    book: "https://vargarda.e-serve.se/facilities/badet",
  }],
]);
export async function collectLateSwedishBabyCourse(id, section, prior, checkedAt, fetchOfficial, trySource) {
  const config = babyCourses.get(id);
  if (!config) return;
  const { url, title, age, book } = config;
  const found = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (!canonical(page, config.canonical ?? url) || normal(visible(page, "main h1").text()) !== title ||
        !visible(page, "main p").toArray().some(node => age.test(normal(page(node).text()))) ||
        !visible(page, "main a[href]").toArray().some(node => page(node).attr("href") === book)) {
      throw new Error("Missing verified babysim course proof");
    }
    return true;
  });
  const old = prior?.amenities.babysim;
  if (found) section.amenities.babysim = { available: true, source: { url, checkedAt } };
  else if (old?.available === true && old.source?.url === url) section.amenities.babysim = old;
  if (section.amenities.babysim?.source?.url === url) {
    section.visit ??= { notes: [], links: [] };
    if (!section.visit.links.some(link => link.url === url)) section.visit.links.push({ title, url });
  }
}
