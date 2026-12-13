import { load } from "cheerio";
import { addDays, localClock, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";

const site = "https://www.hagastrand.se/spa/dagspa";
const calendar = "https://spa.hagastrand.se/courses/category/";
const headline = "Dagspa i Stockholm vid Brunnsviken";
const tag = "Entry 3h DG";
const label = "Spa";
const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const validDate = s => typeof s === "string" && /^\d{4}-\d\d-\d\d$/u.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const selectedTime = row => row.is(".is-in-past, .is-disabled, .fully-booked, [hidden], [disabled], [aria-disabled='true']");

export function hagastrandCalendarUrl(date) {
  if (!validDate(date)) throw Error("Invalid Hagastrand calendar date");
  const [year, month, day] = date.split("-");
  const query = new URLSearchParams({ reloadLeft: "true", articles: "true", offset: "0",
    "date[year]": year, "date[month]": String(Number(month) - 1), "date[day]": String(Number(day)) });
  return calendar + "?" + query;
}

export function parseHagastrandWeek(payload, monday) {
  if (!validDate(monday) || weekday(monday) !== 0 || !payload || typeof payload.articles !== "string" ||
      payload.articles.length > 700_000) throw Error("Missing Hagastrand calendar fragment");
  const $ = load(payload.articles), table = $("table.courses-calendar__calendar");
  const headers = table.find("thead > tr"), days = headers.last().children("th");
  if (table.length !== 1 || headers.length !== 2 || headers.toArray().some(row => $(row).attr("data-date") !== monday) ||
      headers.first().children("th[colspan='7']").length !== 1 || days.length !== 7) throw Error("Wrong Hagastrand week");
  const dates = names.map((name, i) => {
    const date = addDays(monday, i), head = days.eq(i);
    const ddmm = date.slice(8) + "." + date.slice(5, 7) + ".";
    if (normal(head.find(".font-headline").text()) !== name ||
        normal(head.find(".courses-calendar__calendar__row__date").text()) !== ddmm) throw Error("Wrong Hagastrand calendar day");
    return date;
  });
  const result = new Map(dates.map(date => [date, []]));
  const rows = table.find("tbody > tr");
  if (rows.length === 0 || rows.length > 25) throw Error("Unrecognized Hagastrand product inventory");
  const ids = new Set(), windows = new Set();
  for (const tr of rows.toArray()) {
    const cells = $(tr).children("td");
    if (cells.length !== 7) throw Error("Incomplete Hagastrand calendar row");
    for (const [i, node] of cells.toArray().entries()) {
      const cell = $(node);
      for (const a of cell.children("a[href]").toArray()) {
        const link = $(a);
        const course = link.children(".courses-calendar__calendar__row__cell__course");
        const note = normal(course.find(".courses-calendar__calendar__row__cell__course__note").text());
        const raw = link.attr("href"), href = URL.parse(raw, calendar);
        const ownedTemplate = /^\/courses\/template\/(?:644|645)\/$/u.test(href?.pathname ?? "");
        if (!ownedTemplate && note !== tag) continue;
        if (href?.origin !== new URL(calendar).origin || !ownedTemplate || note !== tag || course.length !== 1 ||
            !raw.startsWith("/courses/template/") || !cell.hasClass("courses-calendar__calendar__row__cell")) {
          // A special offer is not an ordinary three-hour day-spa slot.
          if (!ownedTemplate && href?.origin === new URL(calendar).origin && /^\/courses\/template\/\d+\/$/u.test(href.pathname)) continue;
          throw Error("Mismatched Hagastrand day-spa product");
        }
        const clock = /^(\d\d):00\s*[-–]\s*(\d\d):00$/u.exec(normal(course.children("div").first().text()));
        const start = Number(clock?.[1]), end = Number(clock?.[2]), day = dates[i];
        const id = href.searchParams.get("class"), cycle = href.searchParams.get("end");
        if (![10, 13, 16, 19].includes(start) || end !== start + 3 || !/^[1-9]\d{0,8}$/u.test(id ?? "") ||
            !validDate(cycle) || cycle < day || href.searchParams.get("persons") !== "1" ||
            ["date", "end", "persons", "class"].some(key => href.searchParams.getAll(key).length !== 1) ||
            href.searchParams.get("date") !== day + "T" + clock[1] + ":00:00.000Z") {
          throw Error("Mismatched Hagastrand slot date, clock or inventory link");
        }
        // The link repeats the displayed local date/hour with a Z suffix.
        // It is a witness, not a UTC conversion (13 on screen means 13 local).
        const key = day + ":" + start;
        if (ids.has(id) || windows.has(key)) throw Error("Duplicate Hagastrand booking row");
        ids.add(id);
        windows.add(key);
        if (!selectedTime(cell) && !selectedTime(link)) result.get(day).push({
          start: start * 60, end: end * 60, restricted: true, publicBookable: true,
        });
      }
    }
  }
  if (!windows.size) throw Error("No recognized Hagastrand day-spa rows");
  return result;
}

const owned = group => group?.label === label && group.kind === "swim" && group.facilityOnly === true &&
  group.bookingSlots === true && validDate(group.validFrom) && group.validFrom === group.validTo &&
  group.source?.url === calendar && Number.isFinite(Date.parse(group.source.checkedAt));
const sameVenue = section => section?.id === "hagastrand-spa" && section.address === "Frösundaviks allé 15" &&
  section.website === site && section.reservationOnly === true && section.booking?.some(link => link.url === calendar);

export async function collectHagastrandBookings(section, prior, fetchOfficial, trySource, stamp) {
  if (!sameVenue(section) || section.hours.some(group => !owned(group) &&
      (group.label !== label || group.kind !== "swim" || group.source?.url !== site || group.bookingSlots || group.facilityOnly))) return;
  const now = localClock(new Date(stamp));
  const until = addDays(now.date, 7);
  const first = addDays(now.date, -weekday(now.date));
  const prev = sameVenue(prior) ? prior.hours.filter(owned) : [];
  const witness = await trySource(site, async () => {
    const $ = load(await fetchOfficial(site));
    const h1 = $("h1").toArray().filter(node => normal($(node).text()) === headline);
    if (h1.length !== 1 || !$("p").toArray().some(node =>
      /Dagspat är öppet för alla, utan hotellbokning[.]/iu.test(normal($(node).text()))) ||
      !$("a[href]").toArray().some(node => $(node).attr("href") === calendar)) throw Error("Missing official Hagastrand public booking link");
    return true;
  });
  const checked = new Map();
  if (witness) {
    for (const monday of [first, addDays(first, 7)]) {
      const url = hagastrandCalendarUrl(monday);
      const week = await trySource(calendar, async () => {
        const value = await fetchOfficial(url, "json");
        return parseHagastrandWeek(value, monday);
      });
      if (week) for (const [day, slots] of week) checked.set(day, slots);
      // Avoid repeatedly requesting the same origin when the first week failed.
      else if (monday === first) break;
    }
  }
  if (!checked.size && !prev.length) return;
  const hours = [];
  for (let day = now.date; day <= until; day = addDays(day, 1)) {
    const before = prev.find(group => group.validTo === day);
    const source = checked.has(day) ? { url: calendar, checkedAt: stamp } : before?.source;
    const windows = checked.get(day) ?? before?.week[weekday(day)] ?? [];
    const remaining = windows.filter(slot => day !== now.date || slot.start > now.minute)
      .sort((a,b) => a.start - b.start);
    if (!source || !remaining.length) continue;
    const week = Array(7).fill(null);
    week[weekday(day)] = remaining;
    hours.push({ label, kind: "swim", facilityOnly: true, bookingSlots: true,
      validFrom: day, validTo: day, week, notes: [], source });
  }
  section.hours = hours;
  const freshest = hours.map(group => group.source).sort((a,b) => Date.parse(b.checkedAt) - Date.parse(a.checkedAt))[0];
  section.sources.hours = checked.size ? { url: calendar, checkedAt: stamp } : freshest ?? { url: calendar, checkedAt: "" };
}
