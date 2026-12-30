import { createHash } from "node:crypto";
import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride, bookingHidden, clockRanges, weekdays } from "./swedish-timetable.mjs";

const canonical = "https://avesta.se/gora-och-uppleva/metropoolen/";
const image = "https://avesta.se/contentassets/f5991573d5ba42f89d30462aaab9691f/image.png";
const fingerprint = "d8f0b9154cc04909713edc5175c028e28e2a2ab405220042ae406922e6cd5826";
const first = "2026-12-21", last = "2027-01-17";
const hours = [[360, 1260], [600, 1260], [600, 1260], [600, 1260], [360, 1200], [600, 1020], [600, 1020]];
const dates = {
  "2026-12-23": [600, 1020], "2026-12-24": [360, 540], "2026-12-25": [],
  "2026-12-31": [], "2027-01-01": [], "2027-01-06": [600, 1020],
};

export function linkedMetropoolenPoster($, today) {
  if (!today.startsWith("2026-12") && !today.startsWith("2027-01") || today > last ||
      $("link[rel=canonical]").attr("href") !== canonical || normal($("h1").first().text()) !== "Metropoolen" ||
      !/Senast granskad\s+\d{1,2}\s+december\s+2026\b/iu.test(normal($("body").text()))) return false;
  const header = $('.faq[aria-label="Information"] .collapsible-header').filter((_, node) =>
    normal($(node).text()) === "Avvikande öppettider jul och nyår");
  const asset = header.next(".collapsible-body").find("img[src]");
  return header.length === 1 && asset.length === 1 && URL.parse(asset.attr("src"), canonical)?.href === image;
}

export async function verifyMetropoolenPoster(html, today, fetchOfficial, trySource) {
  if (!linkedMetropoolenPoster(load(html), today)) return undefined;
  return trySource(image, async () => {
    const bytes = await fetchOfficial(image, "bytes");
    return createHash("sha256").update(bytes).digest("hex") === fingerprint;
  });
}

// On 21 December Avesta replaced the image with an accessible table.
// Check both sets of rows, including the dated exceptions. A partial
// calendar must not refresh ordinary hours across the omitted dates.
export function metropoolenHolidayTable($, group, today) {
  if (today < "2026-12-01" || today > last) return;
  const header = $('.faq[aria-label="Information"] .collapsible-header').filter((_, node) =>
    normal($(node).text()) === "Öppettider Jullov 21/12-17/01" && !$(node).closest(bookingHidden).length);
  if (!header.length) return;
  const invalid = () => { throw Error("Incomplete Metropoolen holiday table"); };
  const table = header.next(".collapsible-body").find("table");
  if (header.length !== 1 || table.length !== 1 || $("link[rel=canonical]").attr("href") !== canonical ||
      normal($("h1").first().text()) !== "Metropoolen" ||
      !/Senast granskad\s+(?:2[1-9]|3[01]) december 2026\b/u.test(normal($("body").text()))) return invalid();
  const rows = table.clone().find(bookingHidden).remove().end().find("tr").toArray()
    .map(node => $(node).children("th,td").toArray().map(cell => normal($(cell).text())));
  const headings = ["Onsdag 23/12", "Julafton 24/12", "Juldagen 25/12", "Nyårsafton 31/12", "Nyårsdagen 1/1", "Trettondedag jul 6/1"];
  if (rows.length !== 15 || rows.some(row => row.length !== 2) ||
      rows[0].join("|") !== "Öppettider under jullovet|21 december-17 januari" ||
      rows[8].join("|") !== "Avvikande öppettider|" ||
      !weekdays.every((name, i) => rows[i + 1][0].toLowerCase() === name) ||
      !headings.every((name, i) => rows[i + 9][0] === name)) return invalid();
  const range = ([, value]) => {
    if (value === "Stängt") return [];
    if (!/^\d\d:\d\d[-–]\d\d:\d\d$/u.test(value)) return invalid();
    const [window] = clockRanges(value);
    return [window.start, window.end];
  };
  return metropoolenPosterExceptions(group, today, rows.slice(1, 8).map(range),
    Object.fromEntries(Object.keys(dates).map((date, index) => [date, range(rows[index + 9])])));
}

export function metropoolenPosterExceptions(group, today, regular = hours, changed = dates) {
  const exceptions = [];
  for (let date = today < first ? first : today; date <= last; date = addDays(date, 1)) {
    const range = changed[date] ?? regular[weekday(date)];
    if (!range.length) addOverride(exceptions, {}, date, []);
    else {
      addOverride(exceptions, group, date, [{ start: range[0], end: range[1] }]);
      exceptions.push({ from: date, to: date, label: "Undervisningsbassängen", kind: "swim", unconfirmed: true });
    }
  }
  return exceptions;
}
