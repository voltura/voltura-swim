import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { clockRanges, weekdays } from "./swedish-timetable.mjs";

const url = "https://nybrosimhall.se/oppettider/";
const booking = "https://nybrosimhall.goactivebooking.com/service-categories/3";
const start = "2026-12-21", end = "2027-01-10";
const weeks = ["52", "53", "1"];
const clock = "(\\d{1,2}:\\d{2}\\s*[-–]\\s*\\d{1,2}:\\d{2})";
const passRow = new RegExp("^Badpass ([1-3]) kl[.] " + clock + "$", "iu");
const dropRow = new RegExp("^Drop in mellan (?:kl[.] )?" + clock + "$", "iu");
const breakRow = new RegExp("^Receptionen har lunchstängt mellan " + clock + "$", "iu");
const holidays = new Map([
  ["2026-12-24", "julafton"], ["2026-12-25", "juldagen"], ["2026-12-26", "annandag jul"],
  ["2026-12-31", "nyårsafton"], ["2027-01-01", "nyårsdagen"],
  ["2027-01-05", "trettondagsafton tisdag"], ["2027-01-06", "trettondedag jul onsdag"],
]);

export function nybroChristmas($, source, today, { detailed, generic }) {
  // This is a reviewed edition, not a calendar that may roll forward on the same weekday pattern.
  if (source.url !== url || today < "2026-12-12" || today > end) return;
  if ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url ||
    $("main h1").length !== 1 || normal($("main h1").text()) !== "Öppettider" ||
    detailed.length !== 1 || generic.children("h2").filter((_, node) => normal($(node).text()) === "2027").length !== 1) {
    throw new Error("Missing reviewed Nybro holiday timetable");
  }
  let week = -1;
  const days = new Map();
  let day;
  const finish = () => {
    if (!day) return;
    if (day.earlyLap !== day.lateFamily || (day.closed ? day.passes.length > 0 || day.drop.length > 0 || day.link || day.break || day.earlyLap
      : !day.passes.length || !day.link)) throw new Error("Missing Nybro holiday admission proof on " + day.date);
    const all = [...day.passes, ...day.drop].sort((a, b) => a.start - b.start);
    if (all.some((item, index) => index > 0 && item.start < all[index - 1].end)) throw new Error("Overlapping Nybro badpass on " + day.date);
    days.set(day.date, day);
    day = undefined;
  };
  for (const node of detailed.children("h2,p,hr").toArray()) {
    const row = $(node), text = normal(row.text());
    if (node.tagName === "h2" && !text && week === -1) continue;
    if (node.tagName === "h2") {
      finish();
      const heading = text.match(/^Vecka (\d{1,2})$/iu);
      if (!heading || heading[1] !== weeks[++week] || days.size !== week * 7) throw new Error("Unexpected Nybro holiday week");
      continue;
    }
    if (node.tagName === "hr") { finish(); continue; }
    if (!text) continue;
    const dateRow = text.match(/^(.+) (\d{1,2})\/(12|1)$/u);
    if (dateRow) {
      finish();
      const date = addDays(start, days.size);
      const label = holidays.get(date) ?? weekdays[weekday(date)];
      if (week !== Math.floor(days.size / 7) || date > end || Number(dateRow[2]) !== Number(date.slice(8, 10)) ||
        Number(dateRow[3]) !== Number(date.slice(5, 7)) || dateRow[1].toLowerCase() !== label) {
        throw new Error("Unexpected Nybro holiday date: " + text);
      }
      day = { date, passes: [], drop: [], closed: false, link: false };
      continue;
    }
    if (!day) throw new Error("Unanchored Nybro holiday row: " + text);
    const pass = text.match(passRow), drop = text.match(dropRow), gap = text.match(breakRow);
    if (/^Stängt$/iu.test(text) && !day.closed) day.closed = true;
    else if (pass && Number(pass[1]) === day.passes.length + 1) day.passes.push(clockRanges(pass[2])[0]);
    else if (drop) day.drop.push(clockRanges(drop[1])[0]);
    else if (day.date === "2026-12-22" && text === "Motionssim/frisim från kl. 10:00" && !day.earlyLap) day.earlyLap = true;
    else if (day.date === "2026-12-22" && text === "Familjebad öppnar 12:30 pga Babysim" && !day.lateFamily) day.lateFamily = true;
    else if (gap && !day.break) day.break = clockRanges(gap[1])[0];
    else if (/^Boka badpass$/iu.test(text) && !day.link && row.find("a[href]").length === 1 &&
      row.find("a[href]").attr("href") === booking) day.link = true;
    else throw new Error("Unrecognized Nybro holiday row: " + text);
  }
  finish();
  if (days.size !== 21 || week !== 2) throw new Error("Incomplete Nybro holiday timetable");
  return days;
}
