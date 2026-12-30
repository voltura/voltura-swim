import { dateOf, clockRanges, lines, weekdays } from "./swedish-timetable.mjs";

const editions = new Map([
  ["Familjebadet", ["h-Vecka5253Familjebadet", "svid12_27cf874d1a230fb593014f1b"]],
  ["Motionsbassängen", ["h-Vecka5253Motionsbassangen", "svid12_27cf874d1a230fb5930152b2"]],
]);

export function osterasChristmas($, today, label) {
  const anchors = editions.get(label);
  const updated = lines($, $("main p")).find(row => /^Uppdaterad: (?:8|14|29) december 2026$/u.test(row));
  // The council shifted both tables by a week without changing the 52–53 accordion IDs.
  const revised = updated === "Uppdaterad: 29 december 2026";
  const first = revised ? "2026-12-28" : "2026-12-21";
  const last = revised ? "2027-01-10" : "2027-01-03";
  if (!anchors || today < "2026-12-08" || today > last) return [];
  const dates = Array.from({ length: 14 }, (_, day) =>
    new Date(Date.parse(first) + day * 86400000).toISOString().slice(0, 10));
  const [heading, container] = anchors;
  const title = $("#" + heading);
  const table = $("#" + container + " table");
  if (!title.length && !table.length) return [];
  if (title.length !== 1 || table.length !== 1 ||
      !/^Vecka 52\s*[−–-]\s*53:/u.test(title.text().trim()) ||
      !updated || revised && today < "2026-12-29") {
    throw Error("Unconfirmed Österåsbadet holiday edition");
  }
  const rows = table.find("tr").toArray();
  if (rows.length !== dates.length) throw Error("Incomplete Österåsbadet holiday table");
  return rows.map((row, i) => {
    const cells = $(row).children("th,td");
    const day = cells.eq(0).text().trim().match(/^(\p{L}+)\s+(\d{1,2}\/\d{1,2})$/u);
    const date = dates[i];
    if (cells.length !== 2 || day?.[1].toLowerCase() !== weekdays[i % 7]
        || dateOf(day[2], date, date.slice(0, 4)) !== date) {
      throw Error("Unexpected date in Österåsbadet holiday table");
    }
    const text = lines($, cells.eq(1)).join(" ");
    const base = text.match(/^\d{1,2}[:.]\d{2}\s*[−–-]\s*\d{1,2}[:.]\d{2}/u)?.[0];
    const intervals = base ? clockRanges(base) : /^Stängt$/iu.test(text) ? [] : null;
    if (intervals === null) throw Error("Unconfirmed Österåsbadet holiday hours");
    const rest = base ? text.slice(base.length) : "";
    const obstacle = rest.match(/Endast öppet för hinderbana\s+(\d{1,2}[:.]\d{2}\s*[−–-]\s*\d{1,2}[:.]\d{2})/iu);
    if (/endast öppet/iu.test(rest) && (!obstacle || label !== "Motionsbassängen")) {
      throw Error("Unconfirmed Österåsbadet holiday access restriction");
    }
    const blocked = obstacle ? clockRanges(obstacle[1])[0] : null;
    const available = blocked ? intervals.flatMap(window => [
      { start: window.start, end: Math.min(window.end, blocked.start) },
      { start: Math.max(window.start, blocked.end), end: window.end },
    ].filter(x => x.start < x.end)) : intervals;
    return { date, intervals: available };
  });
}
