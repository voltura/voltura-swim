import { normal } from "./stockholm.mjs";
import { addDays, holidayDates, weekday } from "../src/availability.ts";
import { clockRanges, dateOf, fullClock, lines, minutes, weekdays } from "./swedish-timetable.mjs";

const url = "https://www.ulricehamn.se/uppleva-och-gora/idrott-motion-och-friluftsliv/sim--och-sporthallen/jullovet";
const start = "2026-12-20";
const end = "2027-01-08";
const splitAdult = (window, threshold) => {
  if (threshold >= window.end) return [window];
  const after = { ...window, start: Math.max(window.start, threshold), restricted: true, note: "Vuxenbad (18+)" };
  return threshold > window.start ? [{ ...window, end: threshold }, after] : [after];
};

function published($) {
  return normal($("dt").filter((_, x) => normal($(x).text()).toLowerCase() === "senast uppdaterad:").next("dd").first().text());
}

export function ulricehamnChristmas($, supplemental, expected, today) {
  if (today > end || expected !== url) return new Map();
  const announced = $("#h-Oppettider31augustitill31maj + div .sv-text-portlet-content > p:first-child")
    .filter((_, x) => normal($(x).children("strong").text()) === "OBS! Avvikande öppettider 20 december 2026 till 8 januari 2027");
  const source = announced.find("a[href]").toArray().some(x => new URL($(x).attr("href"), url).href === url);
  if (!source || published($) !== "10 December 2026" && published($) !== "10 december 2026" ||
      !supplemental || supplemental('link[rel="canonical"]').attr("href") !== url ||
      published(supplemental).toLowerCase() !== "10 december 2026") throw Error("Missing authoritative Ulricehamn Christmas calendar");
  const block = supplemental("#svid12_396dbfaa1a23a75bd84df4af > .sv-text-portlet-content");
  if (block.length !== 1 || block.children("#h-Simochsporthallen").length !== 1) throw Error("Missing Ulricehamn simhall holiday block");
  const summary = lines(supplemental, block.children("#h-Simochsporthallen").next("p")).join(" ");
  if (!summary.includes("Sista insläpp är 30 minuter innan stängning.") ||
      !summary.includes("Ordinarie öppettider gäller från och med lördag 9 januari 2027.")) {
    throw Error("Missing Ulricehamn holiday cutoff or final date");
  }
  const holidays = holidayDates(2026), jan = holidayDates(2027);
  const expanded = {
    "Julafton, juldagen och annandagen": [holidays.julafton, holidays.juldagen, holidays["annandag jul"]],
    "Nyårsafton och nyårsdagen": [holidays.nyårsafton, jan.nyårsdagen], "Trettondagen 6 januari": [jan.trettondagen],
  };
  const out = new Map();
  const ranges = row => {
    const value = row.replace(/^(?:Gym öppet:|Simhallen öppen:)\s*klockan\s+/iu, "")
      .replace(/\s*Vuxenbad \(18[+]\) från klockan \d{1,2}[.:]\d{2}[.]?$/iu, "").trim().replace(/[.]$/u, "");
    return clockRanges(fullClock(value.replace(/\s+till\s+/giu, "-").replace(/\s+och\s+/giu, ", ")));
  };
  for (const header of block.children("h3").toArray()) {
    const title = normal(supplemental(header).text());
    let dates = expanded[title];
    if (!dates) {
      const match = /^(\p{L}+)\s+(\d{1,2})\s+(december|januari)$/iu.exec(title);
      const date = match && dateOf(match[2] + " " + match[3], today, match[3].toLowerCase() === "januari" ? 2027 : 2026);
      if (!date || weekdays[weekday(date)] !== match[1].toLowerCase()) throw Error("Unrecognized Ulricehamn holiday weekday");
      dates = [date];
    }
    const items = lines(supplemental, supplemental(header).next("ul").children("li"));
    const swim = items.filter(x => /^Simhallen (?:öppen:|stängt[.]$)/iu.test(x)), gym = items.filter(x => /^Gym (?:öppet:|stängt[.]$)/iu.test(x));
    const event = dates.length === 1 && dates[0] === start && items.filter(x => x === "Bad: Vinterglöd").length === 1;
    if (gym.length !== 1 || swim.length !== Number(!event)) throw Error("Ambiguous Ulricehamn holiday swim or gym scope");
    const gymWindows = /^Gym stängt[.]$/iu.test(gym[0]) ? [] : ranges(gym[0]);
    const swimWindows = event ? undefined : /^Simhallen stängt[.]$/iu.test(swim[0]) ? [] : ranges(swim[0]);
    if (gymWindows === null || swimWindows === null) throw Error("Invalid Ulricehamn holiday hours");
    const adult = swim[0]?.match(/Vuxenbad \(18[+]\) från klockan (\d{1,2})[.:](\d{2})/iu);
    if (swim[0]?.includes("Vuxenbad") && !adult) throw Error("Invalid Ulricehamn adult-swim cutoff");
    const limit = adult ? minutes(adult[1], adult[2]) : Infinity;
    const baths = swimWindows?.flatMap(w => splitAdult(w, limit));
    const entry = swimWindows?.map(w => ({ ...w, end: w.end - 30 })).filter(w => w.end > w.start).flatMap(w => splitAdult(w, limit));
    for (const date of dates) {
      if (date !== addDays(start, out.size) || date > end) throw Error("Incomplete Ulricehamn holiday sequence");
      out.set(date, [entry, baths, gymWindows]);
    }
  }
  if (out.size !== 20 || !out.has(end)) throw Error("Incomplete Ulricehamn holiday calendar");
  return out;
}
