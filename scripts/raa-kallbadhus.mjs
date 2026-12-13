import { weekday } from "../src/availability.ts";
import { addOverride, dateOf, emptyWeek, heading, lines, makeGroup, minutes, weekdays } from "./swedish-timetable.mjs";

const official = "https://raabadarna.se/";
const mainIdentity = "Välkommen till Råå Kallbadhus";
const range = /^([0-9]{1,2})(?:[.:]([0-9]{2}))?\s*[–-]\s*([0-9]{1,2})(?:[.:]([0-9]{2}))?$/u;
function readRange(text) {
  if (/^stängt$/iu.test(text)) return [];
  const match = range.exec(text);
  if (!match) return;
  const [, a, b = "0", c, d = "0"] = match;
  const start = minutes(a, b), end = minutes(c, d);
  if (+a < 24 && +b < 60 && +c < 24 && +d < 60 && start < end) return [{ start, end }];
}

export function parseRaaKallbadhus($, venue, source, today, _supporting, previousSection) {
  if (source.url !== official || $("link[rel=canonical]").attr("href") !== official ||
      $("main h1").length !== 1 || $("main h1").text().trim() !== mainIdentity) {
    throw new Error("Wrong Råå Kallbadhus venue page");
  }
  const main = heading($, "^Öppettider på kallbadhuset$");
  const content = main.next(".wp-block-columns");
  const regular = lines($, content.children(".wp-block-column").first().children("p"));
  const saunaTitle = regular.indexOf("Bastubyggnad");
  const publicFee = regular[saunaTitle + 1] === "Avgift för icke medlemmar:" &&
    /^Ungdom och vuxen \d+:-$/u.test(regular[saunaTitle + 2] ?? "");
  if (main.length !== 1 || saunaTitle < 0 || !publicFee) throw new Error("Unverified Råå sauna visitor scope");
  const week = emptyWeek();
  for (const row of regular.slice(saunaTitle + 3)) {
    if (/^Telefonnummer till kassan/iu.test(row)) break;
    const match = /^([\p{L}]+)(?:\s*[-–]\s*([\p{L}]+))?:\s*(.+)$/u.exec(row);
    const start = weekdays.indexOf(match?.[1].toLowerCase());
    const end = match?.[2] ? weekdays.indexOf(match[2].toLowerCase()) : start;
    const windows = match && readRange(match[3]);
    if (start < 0 || end < start || !windows) throw new Error("Unverified Råå weekly sauna row");
    for (let day = start; day <= end; day++) {
      if (week[day]) throw new Error("Duplicate Råå weekly sauna row");
      week[day] = windows;
    }
  }
  if (week.includes(null)) throw new Error("Incomplete Råå sauna week");
  // These are access times for the sauna building, not a swimming timetable.
  const sauna = makeGroup({ label: venue.groups[0].label, kind: "entry" }, week, source);
  const exceptions = [];
  const holiday = content.find("h2").filter((_, node) => /^Öppettider vid jul och nyår\b/iu.test($(node).text().trim()));
  if (holiday.length) {
    const published = $("meta[property='article:modified_time']").attr("content")?.slice(0, 10);
    if (holiday.length !== 1 || !/^20\d{2}-(?:0[1-2]|1[12])-\d{2}$/u.test(published ?? "") ||
        !Number.isFinite(Date.parse(published)) || published > today ||
        !lines($, holiday.next("p")).some(row => /^I övrigt gäller ordinarie öppettider[.]$/iu.test(row))) {
      throw new Error("Unverified Råå holiday edition");
    }
    const seen = new Set();
    for (const line of lines($, holiday.next("p")).filter(row => !/^I övrigt gäller/iu.test(row))) {
      const row = line.replace(/\s+[🎄🎅🎇]+$/u, "");
      const m = /^([\p{L}]+) (\d{1,2})\/(12|1):\s*(.+)$/iu.exec(row);
      const date = m && dateOf(m[2] + "/" + m[3], published);
      const windows = m && readRange(m[4]);
      if (!date || weekdays[weekday(date)] !== m[1].toLowerCase() || seen.has(date) || !windows) {
        throw new Error("Unverified Råå holiday sauna row: " + row);
      }
      seen.add(date);
      if (date >= today) addOverride(exceptions, sauna, date, windows);
    }
    if (!seen.size || seen.size > 14) throw new Error("Unverified Råå holiday block");
  }
  if (previousSection?.exceptions.some(prior => prior.from >= today && !exceptions.some(item => item.from === prior.from))) {
    throw new Error("Unverified withdrawal of Råå holiday sauna hours");
  }
  return { hours: [sauna], exceptions };
}
