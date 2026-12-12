import { normal } from "./stockholm.mjs";
import { clockRanges } from "./swedish-timetable.mjs";

const venueId = "logarangsbadet";
const url = "https://www.medley.se/logarangsbadet/oppettider/";
const selector = "main .fact-box:has(>h3:contains('Information')) > div:has(>h4:contains('Simhall')) > .fact-box";
const editionDates = new Map([
  ["24/12", "julafton"], ["25/12", "juldagen"], ["26/12", "annandag jul"],
  ["27/12", ""], ["31/12", "nyårsafton"], ["1/1", "nyårsdagen"], ["6/1", "trettondedag jul"],
]);
const visible = ($, node) => !$(node).closest("[hidden],[aria-hidden='true'],[inert]").length;

export function logarangsWinterHours($, venue, today, hours, exceptions) {
  if (venue.id !== venueId || venue.url + "oppettider/" !== url) return;
  const month = Number(today.slice(5, 7));
  if (![11, 12, 1].includes(month)) return;
  const year = Number(today.slice(0, 4)) - (month === 1 ? 1 : 0);
  if (today > (year + 1) + "-01-06") return;
  const edition = "AVVIKANDE ÖPPETTIDER " + year + "/" + (year + 1);
  const blocks = $(selector).filter((_, node) => visible($, node) &&
    normal($(node).children("h2").text()) === edition);
  const group = hours.filter(row => row.kind === "swim" && row.label === "Simhall");
  const isExact = $("link[rel=canonical]").attr("href") === url &&
    normal($("main h1").text()) === "Öppettider på Lögarängsbadet";
  if (!isExact) {
    if (year === 2026 && today >= "2026-12-12") throw new Error("Unrecognized Lögarängsbadet holiday page");
    return;
  }
  if (!blocks.length && (year !== 2026 || today < "2026-12-12")) return;
  // Refresh must not silently revert this reviewed edition to ordinary week hours.
  if (blocks.length !== 1 || group.length !== 1 || blocks.children("ul").length !== 1) {
    throw new Error("Missing or ambiguous Lögarängsbadet indoor holiday edition");
  }
  const seen = new Set();
  const rows = [];
  for (const node of blocks.children("ul").children("li").toArray()) {
    if (!visible($, node)) continue;
    const match = normal($(node).text()).match(/^(\d{1,2})\/(\d{1,2})\s+(?:(\p{L}+(?: \p{L}+)*)\s+)?(\d{2}:\d{2}[-–]\d{2}:\d{2})(?: \(Gäller även gymmet\))?$/iu);
    if (!match) throw new Error("Unrecognized Lögarängsbadet indoor holiday hours");
    const [, day, m, label = "", window] = match;
    const short = Number(day) + "/" + Number(m);
    const intervals = clockRanges(window);
    if (!editionDates.has(short) || editionDates.get(short) !== label.toLocaleLowerCase("sv") ||
        seen.has(short) || intervals?.length !== 1) {
      throw new Error("Conflicting Lögarängsbadet indoor holiday day");
    }
    seen.add(short);
    const date = (Number(m) === 12 ? year : year + 1) + "-" +
      m.padStart(2, "0") + "-" + day.padStart(2, "0");
    if (date >= today) rows.push({ from: date, to: date, kind: "swim", label: "Simhall", intervals });
  }
  if (seen.size !== editionDates.size) throw new Error("Incomplete Lögarängsbadet indoor holiday dates");
  for (const row of rows) {
    const prior = exceptions.find(item => item.label === row.label && item.kind === row.kind && item.from === row.from);
    if (prior && JSON.stringify(prior.intervals) !== JSON.stringify(row.intervals)) {
      throw new Error("Conflicting Lögarängsbadet indoor holiday tables");
    }
    if (!prior) exceptions.push(row);
  }
}
