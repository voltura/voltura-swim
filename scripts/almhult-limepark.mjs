import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { clockRanges } from "./swedish-timetable.mjs";

export async function almhultNextWeek(first, venue, url, today, fetchOfficial, prior) {
  const $ = load(first);
  const monday = addDays(today, -((new Date(today).getUTCDay() + 6) % 7));
  const dates = Array.from({ length: 7 }, (_, index) => addDays(monday, index + 7));
  const thursday = new Date(dates[3]), year = thursday.getUTCFullYear();
  const week = Math.ceil((thursday - Date.UTC(year, 0, 1) + 86_400_000) / (7 * 86_400_000)) + "-" + year;
  const scripts = $("script").toArray().map(node => $(node).text());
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
  if (prior?.sources.hours.url === url &&
    (prior.exceptions.some(item => item.to >= dates[0] && item.from <= dates[6]) ||
      prior.schedules?.some(item => item.url === url && item.to >= dates[0] && item.from <= dates[6]))) {
    throw new Error("Could not reverify the published Haganäsbadet week");
  }
  return [first];
}

