
import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride, dateOf, lines, makeGroup, minutes, weekdays } from "./swedish-timetable.mjs";

export const orkelljungaFormat = "orkelljungaPool";
const specs = { label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 25 };
const leisure = { label: "Allmänt bad under jullovet", kind: "swim" };
const edition = [
  ["21-26 dec", "vecka 52", "2026-12-21", "2026-12-26"],
  ["28 dec-2 jan", "vecka 53", "2026-12-28", "2027-01-02"],
  ["4 jan-9 jan", "vecka 1", "2027-01-04", "2027-01-09"],
];

export const orkelljungaHolidayRelevant = today => today >= edition[0][2] && today <= edition.at(-1)[3];

function officialPage($, url) {
  const page = new URL(url);
  page.hostname = page.hostname.replace(/^www[.]/u, "");
  const canonical = $("link[rel=canonical]");
  return canonical.length === 1 && [url, page.href].includes(canonical.attr("href"));
}

function week($, table, exitLead, holiday = false) {
  const windows = weekdays.map(() => holiday ? null : []);
  const rows = table.find("tr").toArray();
  if (!rows.length) throw new Error("Missing Örkelljunga pool rows");
  for (const row of rows) {
    const cells = $(row).children("td");
    const [first, last = first, extra] = normal(cells.first().text()).toLowerCase().split(/\s*[-–]\s*/u);
    const from = weekdays.findIndex(day => day.startsWith(first));
    const to = weekdays.findIndex(day => day.startsWith(last));
    if (cells.length !== 2 || !first || !last || extra !== undefined || from < 0 || to < from) {
      throw new Error("Unrecognized Örkelljunga weekday");
    }
    const [published, ...details] = lines($, cells.eq(1).find("p"));
    const opening = published?.match(/^(\d{1,2})(?:[,:.](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[,:.](\d{2}))?(?![\d,.:])/u);
    const note = [published, ...details].filter(line => /motionssim|varmare vatten|lekbad/iu.test(line)).join(" · ");
    const intervals = published && /^stängt\b/iu.test(published) ? [] : opening && [{
      start: minutes(opening[1], opening[2]), end: minutes(opening[3], opening[4]) - exitLead, ...(note && { note }),
    }];
    if (!intervals || intervals.some(({ start, end }) => !(start < end))) throw new Error("Invalid Örkelljunga pool time");
    for (let day = from; day <= to; day++) {
      if (holiday && windows[day] !== null) throw new Error("Overlapping Örkelljunga holiday rows");
      windows[day] = intervals;
    }
  }
  return windows;
}

function holidayRows(html, venue, source, today, exitLead) {
  if (!html || today > edition.at(-1)[3]) return;
  const $ = load(html);
  if (!officialPage($, venue.exceptionsUrl)) return;
  const elements = $("h1,h2,h3,table").toArray().filter(node => !$(node).parents("table").length);
  const title = elements.findIndex(node => node.name === "h1" && normal($(node).text()) === "Öppettider Jul & Nyår 2026/2027");
  if (title < 0 || elements.filter(node => node.name === "h1" && normal($(node).text()) === "Öppettider Jul & Nyår 2026/2027").length !== 1) return;
  // The gym's access-tag window is a separate heading between the
  // public facility list and the holiday period, never pool time.
  const gym = elements[title + 2];
  if (gym?.name === "h1" && normal($(gym).text()) === "Träning med tagg alla dagar kl 05-24") elements.splice(title + 2, 1);
  const expected = ["Simhall/Bowling/Sol/Gym (utan tagg)", "21 dec - 9 jan"];
  if (!expected.every((text, index) => elements[title + 1 + index]?.name === "h1" &&
    normal($(elements[title + 1 + index]).text()) === text)) return;
  const finish = elements.findIndex((node, index) => index > title && node.name === "h2" && normal($(node).text()) === "Happenings Jullov");
  if (finish !== title + 3 + edition.length * 3) return;
  const wholePoolPlay = $("p").toArray().filter(node => normal($(node).text()) ===
    "Bada med Bläckis under jullovet mellan kl 10-15,30, (lördagar mellan kl 10-14,30). Vi har lek i hela bassängen, trevlig musik och tävlingar!").length === 1;
  const overrides = [];
  const hoursByKnownScope = (date, intervals, saturday) => {
    const [window] = intervals;
    if (!window || !/\bLekbad m(?:ed)? Bläckis\b/iu.test(window.note ?? "")) {
      addOverride(overrides, specs, date, intervals);
      return;
    }
    const playEnd = saturday ? 870 : 930;
    const lapStart = /\bendast motionssim efter kl\s*16$/iu.test(window.note) && window.end > 960 ? 960 : null;
    // Once the activity appears in an exact row, the full general swim timetable
    // remains known. Its 25 m lap status requires independent scope evidence.
    addOverride(overrides, leisure, date, [{ ...window, end: lapStart ?? window.end }]);
    if (lapStart !== null) {
      addOverride(overrides, specs, date, [{ start: lapStart, end: window.end, note: "Endast motionssim." }]);
    } else if (wholePoolPlay && window.start === 600 && window.end <= playEnd) {
      addOverride(overrides, specs, date, []);
    } else {
      overrides.push({ from: date, to: date, label: specs.label, kind: specs.kind, unconfirmed: true });
    }
  };
  try {
    edition.forEach(([dates, weekTitle, from, to], index) => {
      const [range, heading, table] = elements.slice(title + 3 + 3 * index, title + 6 + 3 * index);
      if (range.name !== "h3" || heading.name !== "h3" || table.name !== "table" ||
        normal($(range).text()) !== dates || normal($(heading).text()).toLowerCase() !== weekTitle) {
        throw new Error("Unrecognized Örkelljunga holiday section");
      }
      const values = week($, $(table), exitLead, true);
      const offset = weekday(from);
      const last = weekday(to);
      if (values.some((value, i) => (i >= offset && i <= last) !== (value !== null))) {
        throw new Error("Incomplete or out-of-period Örkelljunga holiday rows");
      }
      for (let i = offset; i <= last; i++) hoursByKnownScope(addDays(from, i - offset), values[i], i === 5);
    });
  } catch { return; }
  const scopedDates = new Set(overrides.filter(row => row.label === leisure.label).map(row => row.from));
  if (scopedDates.size) {
    const closesAll = overrides.filter(row => row.label === specs.label && row.intervals?.length === 0 && !scopedDates.has(row.from));
    for (const row of closesAll) addOverride(overrides, leisure, row.from, []);
  }
  return { exceptions: overrides, statusSource: { url: venue.exceptionsUrl, checkedAt: source.checkedAt } };
}

// Older releases contain inferred Sunday closures. Keep only the actual dates in the reviewed bulletin.
export function retainedOrkelljungaHoliday(venue, previous, today) {
  if (previous?.sources.status?.url !== venue.exceptionsUrl || today > edition.at(-1)[3]) return { exceptions: [] };
  const exceptions = previous.exceptions.filter(row => row.kind === "swim" && [specs.label, leisure.label].includes(row.label) &&
    row.from === row.to && (row.intervals || row.unconfirmed) && edition.some(([, , from, to]) => row.from >= from && row.to <= to));
  return { exceptions, ...(exceptions.length > 0 && { statusSource: previous.sources.status }) };
}

export function parseOrkelljungaPool($, venue, source, today, specialHours, prior) {
  if (!officialPage($, source.url)) throw new Error("Unrecognized Örkelljunga hours page");
  const elements = $("h1,h2,h3,table").toArray().filter(node => !$(node).parents("table").length);
  const index = elements.findIndex(node => node.name === "h3" && normal($(node).text()) === "Öppettider Simhall");
  const term = elements[index + 1], table = elements[index + 2];
  const dates = term?.name === "h3" && normal($(term).text())
    .match(/^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)(?: (20\d{2}))?$/u);
  const cutoffs = lines($, $("p")).map(line => line.match(/^uppstigning ur bassäng (\d+) min(?:uter)? innan stängning[.]?$/iu)).filter(Boolean);
  if (index < 0 || !dates || table?.name !== "table" || cutoffs.length !== 1) {
    throw new Error("Missing Örkelljunga season dates or pool cutoff");
  }
  // An undated printed edition is not renewed merely because the system date changed.
  const year = Number(dates[3] ?? (dates[1] === "17 augusti" && dates[2] === "19 december" ? 2026 : NaN));
  if (!Number.isInteger(year)) throw new Error("Unverified Örkelljunga timetable year");
  const through = dateOf(dates[2], today, year);
  const first = dateOf(dates[1], today, year);
  if (!first || !through) throw new Error("Invalid Örkelljunga season dates");
  const validFrom = first > through ? dateOf(dates[1], today, year - 1) : first;
  if (!validFrom || validFrom > through) throw new Error("Invalid Örkelljunga season dates");
  const exitLead = Number(cutoffs[0][1]);
  const current = holidayRows(specialHours, venue, source, today, exitLead);
  const holiday = current ?? retainedOrkelljungaHoliday(venue, prior, today);
  // The exact overrides share the ordinary group. Keep that group conservative on an
  // outage: a fresh ordinary download must not certify retained holiday rows in the Planner.
  const scheduleSource = !current && holiday.statusSource ? { ...source, checkedAt: holiday.statusSource.checkedAt } : source;
  const hours = [{ ...makeGroup(specs, week($, $(table), exitLead), scheduleSource), validFrom, validTo: through }];
  if (holiday.statusSource && holiday.exceptions.some(row => row.label === leisure.label)) {
    hours.push({ ...makeGroup(leisure, weekdays.map(() => null), holiday.statusSource), facilityOnly: true,
      validFrom: edition[0][2], validTo: edition.at(-1)[3] });
  }
  return { hours, hoursSource: scheduleSource, ...(hours.length > 1 && { datedOnly: true }), ...holiday };
}
