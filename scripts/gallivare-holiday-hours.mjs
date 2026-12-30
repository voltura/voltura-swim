import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, lines, weekdays } from "./swedish-timetable.mjs";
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
const epiphanyPage = "https://gallivare.se/arkiv/evenemang/2026/2026-12-23-jul-och-nyarsoppet-pa-sjoparksbadet";
const epiphanyDate = "2027-01-06";

export function hakkasChristmas($, title, source, today, group) {
  const expected = ["21/12", "23/12", "24/12", "25/12", "28/12", "30/12", "1/1", "4/1", "6/1", "8/1"];
  const modified = $("meta[name='rek:moddate']");
  const rows = lines($, title.nextUntil("h2,h3", "p,li"));
  if (source.url !== gallivareDirectory || title.length !== 1 || modified.length !== 1 ||
      !modified.attr("content")?.startsWith("2026-12-29T") || today < "2026-12-29" || rows.length !== expected.length) {
    throw Error("Incomplete Hakkas Christmas board");
  }
  const exceptions = [];
  for (const [i, row] of rows.entries()) {
    const match = row.match(/^(\p{L}+) (\d{1,2}\/\d{1,2}) (stängt|\d{1,2}[.:]\d\d[-–]\d{1,2}[.:]\d\d)$/iu);
    const day = date(expected[i], 2026);
    if (!match || match[2] !== expected[i] || match[1].toLowerCase() !== weekdays[weekday(day)]) {
      throw Error("Invalid Hakkas Christmas day");
    }
    addOverride(exceptions, group, day, clockRanges(match[3]));
  }
  return exceptions;
}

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

export function gallivareEpiphanyHours(html) {
  const $ = load(html);
  const canonical = $("link[rel=canonical]").attr("href");
  const page = normal($("main").text());
  if (!canonical || new URL(canonical, epiphanyPage).href !== epiphanyPage ||
      normal($("main h1").text()) !== "Jul och nyårsöppet på Sjöparksbadet" ||
      !/23 dec 2026\s*[-‐–]\s*till\s+6 jan 2027/iu.test(page) ||
      !/Hellebergsvägen\s+2/u.test(page)) throw new Error("Unrecognized Sjöparksbadet holiday event");
  const exact = lines($, $("main li")).filter(line => /^Trettondag(?:safton|en) 6\/1\b/u.test(line));
  const intervals = exact.length === 1 && clockRanges(exact[0].replace(/(\d),(\d{2})/gu, "$1:$2"));
  if (intervals?.length !== 1) throw new Error("Missing exact Sjöparksbadet January 6 hours");
  return intervals;
}

export async function collectGallivareEpiphany(section, prior, today, stamp, fetchOfficial, trySource) {
  if (today < "2026-12-01" || today > epiphanyDate || !section.hours.some(group => group.kind === "swim" && group.label === "Bad")) return;
  const checked = await trySource(epiphanyPage, async () => gallivareEpiphanyHours(await fetchOfficial(epiphanyPage)));
  const previous = prior?.sources.status;
  const isExact = value => value.from === epiphanyDate && value.to === epiphanyDate && value.kind === "swim" && value.label === "Bad";
  const held = previous?.url === epiphanyPage && previous.checkedAt && prior.exceptions.find(isExact);
  if (!checked && !held) return;
  section.exceptions = [...section.exceptions.filter(value => !isExact(value)),
    checked ? { from: epiphanyDate, to: epiphanyDate, label: "Bad", kind: "swim", intervals: checked } : held];
  section.sources.status = checked ? { url: epiphanyPage, checkedAt: stamp } : previous;
}
