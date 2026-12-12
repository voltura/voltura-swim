import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { bookingHidden, clockRanges, emptyWeek, makeGroup } from "./swedish-timetable.mjs";

const origin = "https://www.naturism.se";
const path = "/event/almunge-simhall/";
const series = origin + "/serie/almunge-simhall/";
const label = "Klädfritt bad med Nakenkultur";
const sectionId = "almunge-simhall";
const eventUrl = date => origin + path + date + "/";
const local = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm", dateStyle: "short", timeStyle: "short", hourCycle: "h23",
});
const fullDate = /^\d{4}-\d{2}-\d{2}$/u;

function isDate(date) {
  return fullDate.test(date ?? "") && Number.isFinite(Date.parse(date)) && addDays(date, 0) === date;
}

function canonical($, url) {
  const urls = $("link[rel=canonical]").toArray().map(node => $(node).attr("href"));
  return urls.length > 0 && urls.every(candidate => candidate === url);
}

function visible($, selector) {
  return $(selector).toArray().filter(node => !$(node).closest(bookingHidden).length);
}

export function almungeEventIndex(html, today) {
  const $ = load(html);
  if (!canonical($, series) || visible($, "h2.textheading2").filter(node => normal($(node).text()) === "Almunge Simhall").length !== 1) {
    throw new Error("Unrecognized Almunge swimming event series");
  }
  const links = visible($, ".tribe-events-pro-summary__event-title-link");
  if (links.length < 1 || links.length > 12 || $('link[rel=next], .tribe-events-pro-summary__nav').length) {
    throw new Error("Missing or incomplete Almunge event list");
  }
  const rows = new Map();
  for (const link of links) {
    const entry = $(link), times = entry.closest("article").find("time.tribe-events-pro-summary__event-datetime");
    const date = times.attr("datetime"), text = normal(times.text());
    if (times.length !== 1 || !isDate(date) || normal(entry.text()) !== "Almunge Simhall" ||
        entry.attr("href") !== eventUrl(date) || !/^\d\d:\d\d\s*[-–]\s*\d\d:\d\d$/u.test(text) || rows.has(date)) {
      throw new Error("Ambiguous Almunge event listing");
    }
    const intervals = clockRanges(text);
    if (intervals?.length !== 1) throw new Error("Missing Almunge event time");
    rows.set(date, { date, url: eventUrl(date), interval: intervals[0] });
  }
  return [...rows.values()].filter(row => row.date >= today && row.date <= addDays(today, 180))
    .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
}

function localTime(value, date, minute) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d\d:\d\d:00\+0[12]:00$/u.test(value) || !Number.isFinite(Date.parse(value))) return false;
  const [day, time] = local.format(new Date(value)).split(" ");
  const [hour, min] = time.split(":").map(Number);
  return value.startsWith(day + "T" + time) && day === date && hour * 60 + min === minute;
}

export function almungeEvent(html, row, stamp) {
  const $ = load(html);
  if (row.url !== eventUrl(row.date) || !canonical($, row.url) ||
      visible($, "h1.tribe-events-single-event-title").filter(node => normal($(node).text()) === "Almunge Simhall").length !== 1) {
    throw new Error("Unrecognized Almunge event details");
  }
  const events = $('script[type="application/ld+json"]').toArray().flatMap(node => {
    const data = JSON.parse($(node).text());
    return [data["@graph"] ?? data].flat().filter(item => item["@type"] === "Event");
  }).filter(event => event.url === row.url);
  const event = events[0], place = event?.location, org = event?.organizer;
  if (events.length !== 1 || event.name !== "Almunge Simhall" || org?.name !== "NF Nakenkultur" ||
      place?.name !== "Almunge Simhall" || place.address?.streetAddress !== "Almungeberg 10" ||
      place.address?.addressLocality !== "Almunge" || place.address?.postalCode !== "741 97") {
    throw new Error("Missing exact organizer or venue identity for Almunge");
  }
  if (["EventCancelled", "EventPostponed", "EventMovedOnline", "EventRescheduled"].some(status =>
    event.eventStatus === "https://schema.org/" + status)) return null;
  const text = visible($, ".tribe-events-single-event-description p").map(node => normal($(node).text()));
  if (event.eventStatus !== "https://schema.org/EventScheduled" ||
      event.eventAttendanceMode !== "https://schema.org/OfflineEventAttendanceMode" ||
      !localTime(event.startDate, row.date, row.interval.start) || !localTime(event.endDate, row.date, row.interval.end) ||
      !text.some(line => /Men i bassängen badar vi gemensamt och klädfritt[.]$/u.test(line)) ||
      !text.some(line => /^Alla är välkomna att bada med oss, inget medlemskap krävs[.]/u.test(line)) ||
      !text.some(line => line.startsWith("Man behöver inte anmäla sig,"))) {
    throw new Error("Missing scheduled public clothes-free Almunge admission proof");
  }
  const week = emptyWeek();
  week[weekday(row.date)] = [row.interval];
  const hours = { ...makeGroup({ label, kind: "swim" }, week, { url: row.url, checkedAt: stamp }),
    validFrom: row.date, validTo: row.date, facilityOnly: true };
  const price = text.some(line => /Pris 100 kr per person Barn och ungdom 0[-–]20 ingen avgift[.]/u.test(line));
  const notice = { from: row.date, to: row.date, url: row.url,
    text: "Klädfritt bad med Nakenkultur. Inget medlemskap eller föranmälan krävs." +
      (price ? " Entré 100 kr. Avgiftsfritt för barn och unga 0–20 år." : "") };
  return { hours, notice };
}

const ownedHours = item => item.label === label && item.validFrom === item.validTo &&
  isDate(item.validFrom) && item.source?.url === eventUrl(item.validFrom);
const ownedNotice = item => item.from === item.to && isDate(item.from) && item.url === eventUrl(item.from);

export async function collectAlmungeEvents(section, prior, today, stamp, fetchOfficial, trySource, indexHtml) {
  if (section.id !== sectionId) return section;
  const retained = new Map((prior?.hours ?? []).filter(item => ownedHours(item) && item.validFrom >= today)
    .map(hours => [hours.validFrom, { hours, notice: prior.notices.find(item => ownedNotice(item) && item.from === hours.validFrom) }]));
  const rows = indexHtml === null ? undefined : await trySource(series, async () =>
    almungeEventIndex(indexHtml ?? await fetchOfficial(series), today));
  const found = rows === undefined ? [...retained.values()] : (await Promise.all(rows.map(async row => {
    const result = await trySource(row.url, async () => almungeEvent(await fetchOfficial(row.url), row, stamp));
    return result === undefined ? retained.get(row.date) : result;
  }))).filter(Boolean);
  const hours = [...section.hours.filter(item => !ownedHours(item)), ...found.map(item => item.hours)];
  const notices = [...section.notices.filter(item => !ownedNotice(item)), ...found.flatMap(item => item.notice ?? [])];
  const { reservationOnly: _old, ...base } = section;
  const sectionSource = section.sources.hours;
  return { ...base, hours, notices, ...(found.length ? {} : { reservationOnly: true }),
    sources: { ...section.sources, hours: found.length ? { url: series, checkedAt: found.map(item => item.hours.source.checkedAt).sort().at(-1) } :
      sectionSource.url === series ? { url: section.website, checkedAt: "" } : sectionSource } };
}
