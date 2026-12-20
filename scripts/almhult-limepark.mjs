import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { clockRanges } from "./swedish-timetable.mjs";

const dailyId = "12.498bd3ca1841889c0a141b57";
const dailyParameter = "date" + dailyId.replace(".", "_");
const dailyProgrammes = new Map([
  ["eb24f250-9a24-11ec-8c76-3cecef0e24c0", "Leklandet"],
  ["eb5fd870-9a24-11ec-8c76-3cecef0e24c0", "Multibassängen (80 cm djup)"],
  ["eb88e440-9a24-11ec-8c76-3cecef0e24c0", "Multibassängen (Endast för vuxna, 130 cm djup)"],
  ["eb93e0c0-9a24-11ec-8c76-3cecef0e24c0", "Stora bassängen (Motionssim)"],
  ["3c394d90-a140-11ec-912d-3cecef5f2400", "Stora bassängen (Lunchsim endast 1 bana)"],
  ["ebaa27e0-9a24-11ec-8c76-3cecef0e24c0", "Stora bassängen (Allmänt bad)"],
]);
const stockholmDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit",
});
const stockholmClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function matchesDailyWidget(data, parameter = dailyParameter) {
  return data?.dateParameter === parameter && data.onlyShowOpen === null &&
    Array.isArray(data.scheduleIds) && data.scheduleIds.length === dailyProgrammes.size &&
    new Set(data.scheduleIds).size === dailyProgrammes.size &&
    data.scheduleIds.every(id => dailyProgrammes.has(id)) &&
    Array.isArray(data.schedules) && data.schedules.length === dailyProgrammes.size &&
    new Set(data.schedules.map(row => row?.dsid)).size === dailyProgrammes.size &&
    data.schedules.every(row => dailyProgrammes.has(row?.dsid) && dailyProgrammes.get(row.dsid) === row.name);
}

function onStockholmDate(value, date, exactMinute = true) {
  return typeof value === "string" && /^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(value) && (!exactMinute || value.endsWith(":00.000Z")) &&
    Number.isFinite(Date.parse(value)) && stockholmDate.format(new Date(value)) === date;
}

function dailyItem({ name, currentRule: rule }, date) {
  if (!onStockholmDate(rule?.date, date) || stockholmClock.format(new Date(rule.date)) !== "00:00" || rule.openType !== "time" || rule.opensFreeText !== "" ||
    typeof rule.isOpen !== "boolean" || rule.isClosed !== !rule.isOpen ||
    ![rule.opens, rule.closes, rule.openhours].every(Array.isArray) ||
    rule.opens.length !== rule.closes.length || rule.opens.length !== rule.openhours.length ||
    rule.isOpen !== (rule.opens.length > 0)) return;
  let previousEnd = "";
  for (const [index, hours] of rule.openhours.entries()) {
    const start = rule.opens[index], end = rule.closes[index];
    if (![start, end].every(clock => typeof clock === "string" && /^(?:[01]\d|2[0-3])\.[0-5]\d$/u.test(clock)) ||
      start >= end || start < previousEnd || !onStockholmDate(hours?.opens, date) || !onStockholmDate(hours?.closes, date) ||
      stockholmClock.format(new Date(hours.opens)) !== start.replace(".", ":") ||
      stockholmClock.format(new Date(hours.closes)) !== end.replace(".", ":")) return;
    previousEnd = end;
  }
  return { name, isToday: false, currentRule: { isOpen: rule.isOpen, opens: rule.opens, closes: rule.closes } };
}

async function dailyCalendarState(page, widget, dates, venue, today, fetchOfficial) {
  const parameter = "date" + widget.replace(".", "_");
  const days = new Map();
  for (const date of dates) {
    const endpoint = new URL(page);
    endpoint.searchParams.set("sv.target", widget);
    endpoint.searchParams.set("sv." + widget + ".route", "/");
    endpoint.searchParams.set(parameter, date);
    endpoint.searchParams.set("svAjaxReqParam", "ajax");
    const data = await fetchOfficial(endpoint.href, "json", { headers: { "X-Requested-With": "XMLHttpRequest" } });
    if (!matchesDailyWidget(data, parameter)) return;
    const items = data.schedules.map(row => dailyItem(row, date));
    if (items.some(item => !item)) return;
    for (const item of items) item.isToday = date === today;
    days.set(date, items);
  }
  return venue.groups.map(spec => {
    const daysMap = Object.fromEntries([...days].map(([date, items]) =>
      [date, { items: [items.find(item => item.name === spec.calendar)] }]));
    // Reuse the weekly parser and its exact group and restriction rules.
    return "<script>AppRegistry.registerInitialState('" + spec.calendarId + "'," +
      JSON.stringify({ daysMap }).replaceAll("<", "\\u003c") + ");</script>";
  }).join("");
}

function hasHaganasProgrammes(venue) {
  return venue.id === "haganasbadet" && venue.url === "https://www.almhult.se/haganasbadet.3357.html" &&
    venue.groups.length === dailyProgrammes.size && new Set(venue.groups.map(spec => spec.calendar)).size === dailyProgrammes.size &&
    venue.groups.every(spec => [...dailyProgrammes.values()].includes(spec.calendar) && /^12\.[0-9a-f]+$/u.test(spec.calendarId));
}

async function almhultDailyWeek(venue, dates, today, fetchOfficial) {
  if (!hasHaganasProgrammes(venue)) return;
  const prefix = "AppRegistry.registerInitialState('" + dailyId + "',";
  try {
    const $ = load(await fetchOfficial(venue.url));
    const scripts = $("script").toArray().map(node => $(node).text()).filter(script => script.startsWith(prefix));
    if (scripts.length !== 1) return;
    const inline = JSON.parse(scripts[0].slice(scripts[0].indexOf("{"), scripts[0].lastIndexOf("}") + 1));
    if (inline.route !== "/" || inline.useNavigation !== true || inline.disableNext !== false ||
      !matchesDailyWidget(inline) || !inline.schedules.every(row => onStockholmDate(row.currentRule?.date, today, false))) return;
    // The fallback supplies only the seven individually verified following-week dates.
    return await dailyCalendarState(venue.url, dailyId, dates, venue, today, fetchOfficial);
  } catch { return; }
}

const primaryDailyId = "12.72983aaa19bfbeb147016b50";
const primaryDailyPage = "https://www.almhult.se/haganasbadet/oppettiderochvarabassanger.2985.html";

async function primaryDailyCalendar($, scripts, venue, url, today, lastDay, fetchOfficial) {
  const prefix = "AppRegistry.registerInitialState('" + primaryDailyId + "',";
  const widgets = scripts.filter(text => text.startsWith(prefix));
  if (!widgets.length || !hasHaganasProgrammes(venue) || url !== primaryDailyPage) return;
  if (widgets.length !== 1 || $("link[rel=canonical]").attr("href") !== url ||
      $("main h1").text().trim() !== "Öppettider och våra bassänger") {
    throw Error("Unrecognized Haganäsbadet daily timetable page");
  }
  const inline = JSON.parse(widgets[0].slice(widgets[0].indexOf("{"), widgets[0].lastIndexOf("}") + 1));
  if (!matchesDailyWidget(inline, "date" + primaryDailyId.replace(".", "_")) ||
      inline.route !== "/" || inline.useNavigation !== true || inline.disableNext !== false ||
      inline.navigation?.next?.date !== addDays(today, 1) ||
      !inline.schedules.every(row => onStockholmDate(row.currentRule?.date, today, false))) {
    throw Error("The Haganäsbadet daily timetable no longer proves today's edition");
  }
  const dates = [];
  for (let date = today; date <= lastDay; date = addDays(date, 1)) dates.push(date);
  // Same horizon as before: the remainder of this week and the following week.
  // Never publish a partial replacement if a date or one programme is missing.
  if (!dates.length || dates.length > 14) throw Error("Invalid Haganäsbadet daily timetable range");
  const daily = await dailyCalendarState(url, primaryDailyId, dates, venue, today, fetchOfficial);
  if (!daily) throw Error("Incomplete Haganäsbadet daily timetable");
  return daily;
}

export async function almhultNextWeek(first, venue, url, today, fetchOfficial, prior) {
  const $ = load(first);
  const monday = addDays(today, -((new Date(today).getUTCDay() + 6) % 7));
  const dates = Array.from({ length: 7 }, (_, index) => addDays(monday, index + 7));
  const thursday = new Date(dates[3]), year = thursday.getUTCFullYear();
  const week = Math.ceil((thursday - Date.UTC(year, 0, 1) + 86_400_000) / (7 * 86_400_000)) + "-" + year;
  const scripts = $("script").toArray().map(node => $(node).text());
  if (!venue.groups.some(spec => scripts.some(text => text.startsWith("AppRegistry.registerInitialState('" + spec.calendarId + "',")))) {
    const direct = await primaryDailyCalendar($, scripts, venue, url, today, dates[6], fetchOfficial);
    if (direct) return [first, direct];
  }
  const modules = await Promise.all(venue.groups.map(async spec => {
    try {
      const id = spec.calendarId;
      if (!/^12\.[0-9a-f]+$/u.test(id)) return;
      const prefix = "AppRegistry.registerInitialState('" + id + "',";
      const script = scripts.find(text => text.startsWith(prefix));
      if (!script) return;
      const inline = JSON.parse(script.slice(script.indexOf("{"), script.lastIndexOf("}") + 1));
      const parameter = "date" + id.replace(".", "_");
      if (inline.route !== "/" || inline.dateParameter !== parameter || inline.useNavigation !== true || inline.disableNext !== false ||
        inline.navigation?.next?.date !== week || inline.daysInCurrentWeek?.length !== 7 ||
        !inline.daysInCurrentWeek.every((day, index) => day === addDays(monday, index))) return;
      const page = new URL(url);
      page.searchParams.set("sv.target", id);
      page.searchParams.set("sv." + id + ".route", "/");
      page.searchParams.set(parameter, week);
      page.searchParams.set("svAjaxReqParam", "ajax");
      const data = await fetchOfficial(page.href, "json", { headers: { "X-Requested-With": "XMLHttpRequest" } });
      if (data?.dateParameter !== parameter || data.daysInCurrentWeek?.length !== 7 ||
        !data.daysInCurrentWeek.every((day, index) => day === dates[index]) || Object.keys(data.daysMap ?? {}).length !== 7) return;
      for (const day of dates) {
        const items = data.daysMap[day]?.items;
        if (!Array.isArray(items) || items.length !== 1 || items[0].name !== spec.calendar) return;
        const rule = items[0].currentRule;
        if (typeof rule?.isOpen !== "boolean" || !Array.isArray(rule.opens) || !Array.isArray(rule.closes) ||
          rule.opens.length !== rule.closes.length || ![...rule.opens, ...rule.closes].every(v => typeof v === "string")) return;
        if (rule.isOpen !== (rule.opens.length > 0) || !rule.opens.every((value, i) =>
          clockRanges(value + "-" + rule.closes[i])?.length ||
            [...value.matchAll(/\(([^)]+)\)/gu)].some(([, window]) => clockRanges(window)?.length))) return;
      }
      // DOM fixture for the existing parser, without executing the source script.
      return "<script>" + prefix + JSON.stringify(data).replaceAll("<", "\\u003c") + ");</script>";
    } catch { return; }
  }));
  if (modules.every(Boolean)) return [first, modules.join("")];
  // Do not mix or override individually validated weekly programme responses.
  if (!modules.some(Boolean)) {
    const daily = await almhultDailyWeek(venue, dates, today, fetchOfficial);
    if (daily) return [first, daily];
  }
  if (prior?.sources.hours.url === url &&
    (prior.exceptions.some(item => item.to >= dates[0] && item.from <= dates[6]) ||
      prior.schedules?.some(item => item.url === url && item.to >= dates[0] && item.from <= dates[6]))) {
    throw new Error("Could not reverify the published Haganäsbadet week");
  }
  return [first];
}

