import { normal } from "./stockholm.mjs";
import { clockRanges, lines, weekdays } from "./swedish-timetable.mjs";
import { weekday } from "../src/availability.ts";

export const gallivareDirectory = "https://gallivare.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-och-badhus";
const allowed = new Set([gallivareDirectory, gallivareDirectory + "/veckoscheman-sjoparksbadet"]);
const rows = new Map([
  ["23/12", "onsdag"], ["24/12", "julafton"], ["25/12", "juldagen"], ["26/12", "annandagen"],
  ["30/12", "onsdag"], ["31/12", "nyårsafton"], ["1/1", "nyårsdagen"],
]);
const date = (key, year) => {
  const [day, month] = key.split("/").map(Number);
  return `${month === 1 ? year + 1 : year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};
const holidayPrefix = "Motionssimning i stora bassängen";
const legacyHolidayPrefix = "Endast motionssimning i stora bassängen";

function publishedHoliday($, source, today) {
  const canonical = $('link[rel="canonical"]');
  const mod = $('meta[name="rek:moddate"]');
  const year = Number(mod.attr("content")?.match(/^(20\d{2})-12-\d\dT/u)?.[1]);
  if (!allowed.has(source.url) || canonical.length !== 1 || mod.length !== 1 || !year ||
      new URL(canonical.attr("href") || "", source.url).href !== source.url ||
      mod.attr("content").slice(0, 10) > today) return;
  const heading = $("h4").filter((_, node) => normal($(node).text()) === "Julöppettider på Sjöparksbadet");
  if (heading.length !== 1) return;
  const blocks = lines($, heading.nextUntil("h1,h2,h3,h4", "p"));
  if (!blocks.includes("I övrigt gäller ordinarie öppettider")) return;
  const results = new Map();
  for (const row of blocks) {
    const matches = row.match(/^(\p{L}+) (\d{1,2}\/\d{1,2}) ((?:\d{1,2}[,:.]\d{2})\s*[-–]\s*(?:\d{1,2}[,:.]\d{2}))(.*)$/u);
    if (!matches || !rows.has(matches[2])) continue;  // Never infer the operator's contradictory Epiphany date.
    const [, label, key, time, note] = matches;
    const day = date(key, year);
    if (rows.get(key) !== label.toLowerCase() || (label === "Onsdag" && weekdays[weekday(day)] !== "onsdag") || results.has(day)) return;
    const windows = clockRanges(time.replace(/,/g, ":"));
    if (windows?.length !== 1) return;
    const laps = note.match(/^ \(motionssimning i stora bassängen (\d{1,2},\d{2})-(\d{1,2},\d{2})\)$/u);
    if (label === "Onsdag" && (!laps || !note.startsWith(" (motionssimning"))) return;
    if (laps) {
      const interval = clockRanges(laps[1].replace(",", ":") + "-" + laps[2].replace(",", ":"))?.[0];
      if (!interval || interval.start !== windows[0].start || interval.end > windows[0].end) return;
    }
    results.set(day, { windows, laps });
  }
  if (results.size !== rows.size) return;
  return results;
}

export function gallivareHoliday($, source, today, prior, hours) {
  const verified = publishedHoliday($, source, today);
  if (!verified) {
    if (!allowed.has(prior?.sources?.hours?.url)) return { exceptions: [], notices: [] };
    const dates = new Set([...rows.keys()].flatMap(key => [Number(today.slice(0, 4)) - 1, Number(today.slice(0, 4))]
      .map(year => date(key, year))));
    return {
      exceptions: (prior.exceptions ?? []).filter(e => e.to >= today && e.from === e.to && dates.has(e.from) && e.label === hours.label && e.kind === hours.kind),
      notices: (prior.notices ?? []).filter(n => n.to >= today && allowed.has(n.url) && (n.text?.startsWith(holidayPrefix) || n.text?.startsWith(legacyHolidayPrefix)) && dates.has(n.from))
        .map(n => n.text.startsWith(legacyHolidayPrefix) ? { ...n, text: holidayPrefix + n.text.slice(legacyHolidayPrefix.length) } : n),
    };
  }
  const exceptions = [], notices = [];
  for (const [day, { windows, laps }] of verified) {
    if (day < today) continue;
    exceptions.push({ from: day, to: day, label: hours.label, kind: hours.kind, intervals: windows });
    if (laps) notices.push({ from: day, to: day, url: source.url,
      text: `${holidayPrefix} kl. ${laps.slice(1).map(time => time.replace(",", ".")).join("–")}.` });
  }
  return { exceptions, notices };
}
