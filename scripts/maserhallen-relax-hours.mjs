import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { clockRanges, fullClock } from "./swedish-timetable.mjs";

const regular = "https://www.maserhallen.se/infor-besoket/oppettider";
export const maserhallenRelaxHolidayUrl = regular + "/oppettider-under-lov-i-borlange-och-pa-helgdagar";
const title = "Relax: jullov och helgdagar";
const dayNames = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const namedDays = new Map([["julafton","12-24"],["annandag jul","12-26"],["nyårsafton","12-31"],
  ["nårsaftonafton","12-31"],["trettondagsafton","01-05"],["trettondedag jul","01-06"],["juldagen","12-25"],["nyårsdagen","01-01"]]);

function identity(page, url) {
  const canonical = page("link[rel=canonical]").attr("href");
  return canonical && new URL(canonical, url).href === url;
}

export function parseMaserhallenRelaxHoliday(html, today) {
  const page = load(html), scope = page("main h2#h-Relax");
  if (!identity(page, maserhallenRelaxHolidayUrl) || scope.length !== 1 || normal(scope.text()) !== "Relax") {
    throw new Error("Missing exact Maserhallen Relax holiday section");
  }
  const lines = scope.nextUntil("h2", "p").toArray().map(node => normal(page(node).text()))
    .filter(line => line && !/^(?:Bowling|Öppettider Bowling)\b/iu.test(line));
  if (lines.length < 6 || lines.length > 31) throw new Error("Incomplete Maserhallen Relax holiday edition");
  const rows = new Map();
  for (const line of lines) {
    const row = /^(\d{1,2})\/(12|1)\s+([\p{L} ]+?)\s*:?\s+((?:\d{1,2}[.:]\d\d|stängt).*)$/iu.exec(line);
    // The shortened edition omits the weekday on the first closure only.
    // The remaining named weekdays still establish the year on both sides.
    if (!rows.size && line === "29/12 STÄNGT") {
      rows.set("12-29", { ordinary: -1, windows: [] });
      continue;
    }
    if (!row) throw new Error("Unreadable Maserhallen Relax holiday row");
    const [, day, month, raw, hours] = row;
    const label = raw.toLowerCase(), suffix = (month === "12" ? "12-" : "01-") + day.padStart(2, "0");
    const named = namedDays.get(label), ordinary = dayNames.indexOf(label);
    const windows = clockRanges(fullClock(hours));
    if (rows.has(suffix) || (ordinary < 0 && named !== suffix) || windows === null) {
      throw new Error("Ambiguous Maserhallen Relax holiday row");
    }
    rows.set(suffix, { ordinary, windows });
  }
  const weekdaysProved = [...rows].filter(([, item]) => item.ordinary >= 0);
  if (!weekdaysProved.some(([day]) => day.startsWith("12-")) || !weekdaysProved.some(([day]) => day.startsWith("01-")) ||
    weekdaysProved.length < 4) throw new Error("Missing weekday anchors for Maserhallen Relax");
  const baseYear = Number(today.slice(0, 4));
  const candidates = [baseYear - 1, baseYear, baseYear + 1].flatMap(year => {
    const days = [...rows].map(([suffix, info]) => ({ date: (year + (suffix.startsWith("01-") ? 1 : 0)) + "-" + suffix, ...info }))
      .sort((a,b) => a.date.localeCompare(b.date));
    if (days.at(-1).date < today || days[0].date < addDays(today, -30) || days[0].date > addDays(today, 45)) return [];
    return days.every(({date, ordinary}) => Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date &&
      (ordinary < 0 || weekday(date) === ordinary)) ? [days] : [];
  });
  if (candidates.length > 1) throw new Error("Ambiguous year for Maserhallen Relax");
  return candidates[0] ?? (today.slice(5) >= "11-20" || today.slice(5) <= "01-10" ? undefined : null);
}

export async function collectMaserhallenRelaxDetails(section, previous, today, stamp, fetchOfficial, trySource) {
  const linked = await trySource(regular, async () => {
    const page = load(await fetchOfficial(regular));
    if (!identity(page, regular) || page("main h2#h-Relax").length !== 1) throw new Error("Wrong Maserhallen regular page");
    return page("a[href]").toArray().some(node => {
      const href = page(node).attr("href");
      return URL.canParse(href, regular) && new URL(href, regular).href === maserhallenRelaxHolidayUrl;
    });
  });
  const result = linked === true ? await trySource(maserhallenRelaxHolidayUrl, async () =>
    parseMaserhallenRelaxHoliday(await fetchOfficial(maserhallenRelaxHolidayUrl), today)) : undefined;
  const previousSchedule = previous?.schedules?.find(item => item.title === title && item.url === maserhallenRelaxHolidayUrl && item.to >= today);
  section.schedules = section.schedules.filter(item => item.title !== title || item.url !== maserhallenRelaxHolidayUrl);
  if (linked === false) return;
  if (result === undefined) {
    if (previousSchedule) section.schedules.push(previousSchedule);
    return;
  }
  const windows = result?.filter(day => day.date >= today).flatMap(({date, windows}) => windows.map(({start,end}) => ({
    date, start, end, publicLanes: null, activities: ["Relaxavdelning, separat entré"],
  }))) ?? [];
  if (windows.length) section.schedules.push({ title, url: maserhallenRelaxHolidayUrl, checkedAt: stamp,
    from: windows[0].date, to: windows.at(-1).date, windows });
}
