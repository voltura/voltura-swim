import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";

export const jubileumsparkenSaunaUrl = "https://goteborg.se/wps/portal/enheter/jubileumsparken/aktiviteter-i-parken/basta";
const functionId = "666c08902d3fc40b32ec04b2";
const service = "https://microservices.goteborg.se/ua/sdw-service/";
const days = 32;
const validClock = /^(?:[01]\d|2[0-3]):[0-5]\d$/u;
const noticePrefix = "Särskilt drop-in-pass i bastun kl. ";
const exactNotice = notice => notice.url === jubileumsparkenSaunaUrl && notice.text.startsWith(noticePrefix);

export function jubileumsparkenSaunaCalendarUrl(today) {
  return service + "calendar?" + new URLSearchParams({ functionId, daysForward: String(days), date: today });
}

export function seasonalSaunaDropIns(json, today) {
  if (json?.entries?.length !== days) throw Error("Incomplete Jubileumsparken sauna calendar");
  const notices = [];
  for (const [index, day] of json.entries.entries()) {
    if (day.date !== addDays(today, index) || day.entries?.length !== 1) throw Error("Ambiguous Jubileumsparken calendar day");
    const [item] = day.entries;
    if (item.type !== "function" || item.name !== "Bastun i Jubileumsparken" ||
        typeof item.visit?.open !== "boolean" || !Array.isArray(item.visit.times)) throw Error("Unexpected Jubileumsparken sauna calendar");
    if (!item.visit.open || !item.deviatingPeriod) continue;
    const windows = item.visit.times.filter(time => normal(time.comment ?? "").toLowerCase() === "drop-in");
    if (!windows.length) continue;
    if (windows.some(time => !validClock.test(time.start) || !validClock.test(time.end) || time.end <= time.start)) {
      throw Error("Invalid Jubileumsparken drop-in sauna time");
    }
    const display = windows.map(time => time.start.replace(":", ".") + "–" + time.end.replace(":", ".")).join(", ");
    notices.push({ from: day.date, to: day.date, url: jubileumsparkenSaunaUrl, text: noticePrefix + display + "." });
  }
  return notices.slice(0, 4);
}

export async function collectJubileumsparkenSauna(section, previous, fetchOfficial, trySource, today) {
  if (section.id !== "hamnbadet-jubileumsparken") return;
  const url = jubileumsparkenSaunaCalendarUrl(today);
  const notices = await trySource(url, async () => {
    const $ = load(await fetchOfficial(jubileumsparkenSaunaUrl));
    const widgets = $("main .serviceguiden-kalender-frontend[data-settings]");
    if (widgets.length !== 1 || normal($("main h1").text()) !== "Basta") return null;
    const settings = JSON.parse(widgets.attr("data-settings"));
    if (settings?.id !== functionId || settings.isFunction !== true || settings.serviceUrl !== service) return null;
    return seasonalSaunaDropIns(await fetchOfficial(url, "json"), today);
  });
  const retained = notices === undefined ? previous?.notices?.filter(n => exactNotice(n) && n.from === n.to && n.from >= today) ?? [] : [];
  section.notices = [...section.notices.filter(n => !exactNotice(n)), ...((notices ?? retained).slice(0, 4))];
}
