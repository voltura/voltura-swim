import { dateOf, clockRanges, lines, weekdays } from "./swedish-timetable.mjs";
import { addDays, weekday } from "../src/availability.ts";

const editionStart = "2026-12-21", editionEnd = "2027-01-02";
const dateWords = {
  "12-24": "Julafton", "12-25": "Juldagen", "12-26": "Annandag jul",
  "12-31": "Nyårsafton", "01-01": "Nyårsdagen",
};

export function sysslebacksJanuary($, today, poolLead) {
  const title = $("main table > caption").filter((_, x) => lines($, x).join(" ") === "Extra jullovsöppet 2027");
  if (!title.length || today > "2027-01-10") return [];
  const rows = title.closest("table").find("tr").toArray().map(tr =>
    $(tr).children("th,td").toArray().map(td => lines($, td).join(" ")));
  if (title.length !== 1 || rows.length !== 9 || rows[0].join("|") !== "Dag|Tid" ||
    rows.at(-1)[0] !== "Bassängerna stänger 30 minuter innan anläggningen stänger." || poolLead !== 30) {
    throw Error("Incomplete Sysslebäcksbadet January edition");
  }
  return rows.slice(1, -1).map(([row, value], i) => {
    const date = addDays("2027-01-04", i);
    const match = row.match(/^(\p{L}+) (\d{1,2} januari)(?:, Trettondagsafton|, Trettondag jul)?$/iu);
    if (!match || weekdays[i] !== match[1].toLowerCase() || dateOf(match[2], date, 2027) !== date) {
      throw Error("Invalid Sysslebäcksbadet January date");
    }
    const clocks = clockRanges(value);
    if (!clocks || clocks.length > 1 || clocks.some(w => w.end - poolLead <= w.start)) {
      throw Error("Invalid Sysslebäcksbadet January swim hours");
    }
    return { date, intervals: clocks.map(w => ({ ...w, end: w.end - poolLead })) };
  });
}

export function sysslebacksHoliday($, today, poolLead) {
  if (today < "2026-12-11" || today > editionEnd) return [];
  const matches = $("main table > caption").filter((_, x) =>
    lines($, x).join(" ") === "Öppettider i jul och nyår 2026");
  if (!matches.length) return [];
  if (matches.length !== 1) throw Error("Ambiguous Sysslebäcksbadet holiday edition");
  const rows = matches.closest("table").find("tr").toArray().map(tr =>
    $(tr).children("th,td").toArray().map(td => lines($, td).join(" ")));
  if (rows.length !== 15 || rows[0].join("|") !== "Dag|Tid" ||
      !rows.at(-1)[0].match(/^Bassängerna stänger 30 minuter innan anläggningen stänger[.]$/u) || poolLead !== 30) {
    throw Error("Incomplete Sysslebäcksbadet holiday edition");
  }
  return rows.slice(1, -1).map(([row, value], i) => {
    const date = new Date(Date.parse(editionStart) + i * 86400000).toISOString().slice(0, 10);
    const [base] = row.split(/\s*\(/u);
    const match = base.match(/^(.+?) (\d{1,2} (?:december|januari)(?: 2027)?)$/u);
    if (!match || match[1].toLowerCase() !== (dateWords[date.slice(5)] ?? weekdays[weekday(date)]).toLowerCase() ||
        dateOf(match[2], date, date.slice(0, 4)) !== date) {
      throw Error("Unexpected date in Sysslebäcksbadet holiday table");
    }
    const clocks = clockRanges(value);
    if (clocks === null || clocks.length > 1) throw Error("Unconfirmed Sysslebäcksbadet holiday hours");
    const intervals = clocks.map(w => ({ ...w, end: w.end - poolLead }));
    if (intervals.some(w => w.end <= w.start)) throw Error("Invalid Sysslebäcksbadet holiday swim window");
    const mys = date === "2026-12-22" && /\(med mys-sim från 18 år kl[.] 15[.]00-16[.]00\)$/iu.test(row);
    if (row !== base && !mys) throw Error("Unknown Sysslebäcksbadet holiday restriction");
    return { date, intervals, mys };
  });
}
