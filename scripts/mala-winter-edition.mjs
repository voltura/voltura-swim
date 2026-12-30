import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { addOverride, clockRanges, dateOf, lines, weekdays } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

export const malaWinterUrl = "https://www.mala.se/nyheter/oppettider-mala-simhall-jullov/";
const first = "2026-12-21", last = "2027-01-08";
const titles = new Map([
  ["Öppettider för allmänheten enligt nedan,", "public"],
  ["Bokningsbara tider enligt nedan,", "private"],
  ["Motionssim", "lap"],
]);
const endMarker = "Övriga dagar/tider som ej nämnts ovan är simhallen stängd.";
const datedLine = /^(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag) (\d{1,2})\/(12|1) kl\. (\d{1,2}:\d{2}[-–]\d{1,2}:\d{2})$/iu;
const additionalSlot = /^kl\. (\d{1,2}:\d{2}[-–]\d{1,2}:\d{2})$/u;

export const malaWinterStatusRequired = today => today >= first && today <= last;

export function malaWinterEdition(venue, html, today, hours) {
  if (today > last) return { exceptions: [], notices: [] };
  const $ = load(html);
  const title = $("article.article h1");
  const paragraphs = $("article.article p");
  const edition = $("main").text().match(/Senast uppdaterad den (?:1[56]|22) december 2026\b/u);
  if (venue.id !== "mala-simhall" || venue.exceptionsUrl !== malaWinterUrl ||
      $("link[rel=canonical]").attr("href") !== malaWinterUrl || title.length !== 1 ||
      normal(title.text()) !== "ÖPPETTIDER MALÅ SIMHALL JULLOV" || !edition) {
    throw new Error("Unrecognized Malå Christmas timetable");
  }
  const ordinary = hours.find(group => group.label === "Allmänt bad" && group.kind === "swim");
  const lap = hours.find(group => group.label === "Motionssim" && group.kind === "swim");
  if (!ordinary || !lap) throw new Error("Missing Malå swimming groups");
  const rows = new Map(Array.from(titles.values(), key => [key, new Map()]));
  const order = Array.from(titles.values());
  let current, activeDate, finished = false;
  for (const paragraph of paragraphs) for (const line of lines($, $(paragraph))) {
    if (titles.has(line)) {
      if (finished || titles.get(line) !== order[0]) throw new Error("Unexpected Malå Christmas schedule order");
      current = order.shift();
      activeDate = undefined;
      continue;
    }
    if (!current) continue;
    if (line === endMarker && current === "lap" && !finished) {
      finished = true;
      continue;
    }
    if (finished) throw new Error("Unexpected text after Malå Christmas timetable");
    const day = line.match(datedLine);
    const extra = line.match(additionalSlot);
    if (!day && (!extra || current !== "lap" || !activeDate)) throw new Error("Unrecognized Malå holiday row");
    const dates = rows.get(current);
    if (day) {
      activeDate = dateOf(day[2] + "/" + day[3], today, day[3] === "12" ? 2026 : 2027);
      if (!activeDate || activeDate < first || activeDate > last || weekdays[weekday(activeDate)] !== day[1].toLowerCase() ||
          dates.has(activeDate)) throw new Error("Invalid Malå holiday date");
      dates.set(activeDate, []);
    }
    const [window] = clockRanges(day?.[4] ?? extra[1]) ?? [];
    const currentWindows = dates.get(activeDate);
    if (!window || currentWindows.at(-1)?.end > window.start || currentWindows.length >= (current === "lap" ? 2 : 1)) {
      throw new Error("Invalid Malå holiday hours");
    }
    currentWindows.push(window);
  }
  if (!finished || order.length || rows.get("public").size !== 11 || rows.get("private").size !== 6 || rows.get("lap").size !== 4 ||
      [...rows.get("lap").values()].some(windows => windows.length !== 2) ||
      [...rows.get("private").keys()].some(date => rows.get("public").has(date) || rows.get("lap").has(date))) {
    throw new Error("Incomplete or overlapping Malå Christmas timetable");
  }
  const exceptions = [], notices = [];
  for (let date = first; date <= last; date = addDays(date, 1)) {
    if (date < today) continue;
    addOverride(exceptions, ordinary, date, rows.get("public").get(date) ?? []);
    const lapTimes = rows.get("lap").get(date) ?? [];
    addOverride(exceptions, lap, date, lapTimes.map(window => ({ ...window, restricted: true, note: "Motionssim. Kontrollera bokningsvillkoren." })));
    const privateWindows = rows.get("private").get(date) ?? [];
    const clock = minute => [Math.floor(minute / 60), minute % 60].map(value => String(value).padStart(2, "0")).join(":");
    for (const { start, end } of privateWindows) notices.push({ from: date, to: date, url: malaWinterUrl,
      text: "Endast bokningsbart bad kl. " + clock(start) + "–" + clock(end) + ". Inget drop-in-bad." });
  }
  return { exceptions, notices };
}
