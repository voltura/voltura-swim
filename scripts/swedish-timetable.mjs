import { addDays } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";

export const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
export const weekdayStart = new RegExp("^(" + weekdays.join("|") + ")", "iu");
export const months = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
export const bookingHidden = "[hidden],[aria-hidden=true i],script,template,noscript,[style*='display:none' i],[style*='display: none' i]";

export function minutes(h, m = "0") {
  return Number(m) < 60 && Number(h) <= 24 ? Number(h) * 60 + Number(m) : NaN;
}

export function clockRanges(text) {
  const clean = text.replace(/\([^)]*\)/gu, "");
  const ranges = clean.matchAll(/(?<!\d)(\d{1,2})(?:[.:](\d{2}))?\s*[-–—]\s*(\d{1,2})(?:[.:](\d{2}))?(?![\d.:])/gu);
  const intervals = [];
  for (const [, startHour, startMinute, endHour, endMinute] of ranges) {
    if (!startMinute && !endMinute) continue;
    const start = minutes(startHour, startMinute);
    const end = minutes(endHour, endMinute);
    if (!Number.isFinite(start) || end > 1440 || !(start < end)) throw new Error("Invalid published hours: " + text);
    intervals.push({ start, end });
  }
  return intervals.length || /(?:stäng[dt]|closed|ej öppet)\b/iu.test(clean) ? intervals : null;
}

export function dateOf(text, today, year) {
  const number = text.match(/(?<!\d)(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/u);
  const name = text.match(/(?<!\d)(\d{1,2})\s+([\p{L}]+)\.?(?:\s+(20\d{2}))?/u);
  const day = Number(number?.[1] ?? name?.[1]);
  const month = number ? Number(number[2]) : months.indexOf(name?.[2].toLowerCase().slice(0, 3).replace("oct", "okt") ?? "") + 1;
  if (!day || !month || month > 12) return;
  const currentYear = Number(today.slice(0, 4));
  const explicitYear = Number(number?.[3] ?? name?.[3] ?? year);
  const candidates = (explicitYear ? [explicitYear] : [currentYear - 1, currentYear, currentYear + 1])
    .map(candidate => [candidate, month, day].map(value => String(value).padStart(2, "0")).join("-"))
    .filter(candidate => Number.isFinite(Date.parse(candidate)) && Number(new Date(candidate).toISOString().slice(8, 10)) === day)
    .sort((a, b) => Math.abs(Date.parse(a) - Date.parse(today)) - Math.abs(Date.parse(b) - Date.parse(today)));
  return candidates[0];
}

export function lines($, node) {
  return $(node).toArray().flatMap(element => {
    const copy = $(element).clone();
    copy.find("br").replaceWith("\n");
    copy.find("p,li,h2,h3").each((_, child) => { $(child).prepend("\n"); $(child).append("\n"); });
    return copy.text().split("\n").map(normal).filter(Boolean);
  });
}

export function heading($, pattern) {
  const match = new RegExp(pattern, "iu");
  const scope = $("main").length ? $("main") : $("body");
  return scope.find("h1,h2,h3,h4").filter((_, node) => match.test(normal($(node).text()))).first();
}

export function addOverride(exceptions, group, date, intervals) {
  if (date && intervals !== null) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, intervals });
}

export function combineSwimWindows(windows) {
  const combined = [];
  for (const window of [...windows].sort((a, b) => a.start - b.start)) {
    const previous = combined.at(-1);
    if (previous && previous.end >= window.start && previous.restricted === window.restricted) {
      previous.end = Math.max(previous.end, window.end);
    } else combined.push({ ...window });
  }
  return combined;
}

export function weeklyCell(text) {
  if (!text || /^[-–—]$/u.test(text)) return [];
  const windows = clockRanges(text);
  if (!windows || !/meröppet|motionssim från \d+ år/iu.test(text)) return windows;
  return windows.map((window, index) => {
    const matches = [...text.matchAll(/\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2}/gu)];
    const time = matches[index];
    const label = time ? text.slice(time.index + time[0].length, matches[index + 1]?.index) : "";
    return /meröppet|motionssim från \d+ år/iu.test(label) ? { ...window, restricted: true, note: normal(label) } : window;
  });
}

export const publicHolidays = ["nyårsdagen", "trettondagen", "långfredagen", "påskdagen", "annandag påsk", "första maj", "kristi himmelsfärd",
  "nationaldagen", "midsommardagen", "alla helgons dag", "juldagen", "annandag jul"];

export const emptyWeek = () => Array(7).fill(null);

export function makeGroup({ label, kind, poolKind, poolLength, poolName }, week, source) {
  return { label, kind, ...(poolKind ? { poolKind } : {}), ...(poolLength ? { poolLength } : {}),
    ...(poolName ? { poolName } : {}), week, source, notes: [] };
}

export function poolHoursWithin(windows, opening) {
  return windows.flatMap(window => opening.map(limit => ({
    ...window, start: Math.max(window.start, limit.start), end: Math.min(window.end, limit.end),
  }))).filter(window => window.start < window.end);
}

export const fullClock = text => text.replace(/(?<![\d.:])\b(\d{1,2})(?=\s*[–-]|$)/gu, "$1.00")
  .replace(/([–-]\s*\d{1,2})(?![\d.:])/gu, "$1.00");

export function isoWeekStart(year, week) {
  const fourth = year + "-01-04";
  return addDays(fourth, (week - 1) * 7 - (new Date(fourth).getUTCDay() + 6) % 7);
}

export function eslovClock(value) {
  return value.replace(/(?<![\d.:])(\d{1,2})(?![\d.:])/gu, "$1.00");
}
