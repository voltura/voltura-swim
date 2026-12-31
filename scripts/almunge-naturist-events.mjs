import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { bookingHidden, clockRanges, emptyWeek, makeGroup } from "./swedish-timetable.mjs";

const origin = "https://www.naturism.se";
const path = "/event/almunge-simhall/";
const series = origin + "/serie/almunge-simhall/";
const club = "https://www.nakenkultur.se/arrangemang";
const clubMonths = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"];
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

export function almungeClubAdmission(html) {
  const $ = load(html);
  const urls = $("meta[property='og:url']");
  if (urls.length !== 1 || urls.attr("content") !== club || normal($("title").text()) !== "Nakenkultur - Arrangemang") return null;
  const scopes = visible($, "p:has(> span:contains('Nakenbad i Almunge simhall')):has(> span:contains('Badavgiften är'))");
  if (scopes.length !== 1) return null;
  if ($(scopes[0]).find(bookingHidden).length) return null;
  const spans = $(scopes[0]).children("span").toArray().map(node => $(node).text());
  const lines = spans.map(normal).filter(Boolean);
  const season = lines[0]?.match(/^Nakenbad i Almunge simhall (20\d{2})\/(20\d{2})$/u);
  // The organizer formats individual digits as adjacent inline spans. Preserve the raw
  // whitespace while reconstructing only the bounded date sentence.
  const start = spans.findIndex(line => /^söndagarna(?:\s|$)/u.test(normal(line)));
  const dateLine = start < 0 ? undefined : Array.from({ length: 5 }, (_, i) =>
    normal(spans.slice(start, start + i + 1).join(""))).find(line => /^söndagarna .+, kl\s+\d{1,2}\s*[-–]\s*\d{1,2}[.]$/u.test(line));
  const time = dateLine?.match(/, kl\s+(\d{1,2})\s*[-–]\s*(\d{1,2})[.]$/u);
  const rate = lines.filter(line => /^Badavgiften är \d{2,4} kr för vuxna, gratis för barn och ungdomar upp till 20 års ålder[.]$/u.test(line));
  if (!season || +season[2] !== +season[1] + 1 || !lines.includes("Almunge simhall") || !time ||
      !dateLine.startsWith("söndagarna ") || !dateLine.includes(season[2]) ||
      rate.length !== 1 || +time[1] >= +time[2] || +time[2] > 23) return null;
  const hits = [...dateLine.slice(0, time.index).matchAll(/(\d{1,2}) (\p{L}+)(?: (20\d{2}))?/gu)];
  const dates = hits.map(([, day, month, year]) => {
    const m = clubMonths.indexOf(month) + 1;
    return m ? (year ?? season[m >= 7 ? 1 : 2]) + "-" + String(m).padStart(2, "0") + "-" + day.padStart(2, "0") : "";
  });
  if (!dateLine.includes(season[1]) && dates.some(date => !date.startsWith(season[2] + "-"))) return null;
  if (!dates.length || dates.length > 12 || !dates.every(date => isDate(date) && weekday(date) === 6 &&
      (date.startsWith(season[1] + "-") || date.startsWith(season[2] + "-"))) ||
      new Set(dates).size !== dates.length) return null;
  return { dates, price: Number(rate[0].match(/\d+/u)[0]), start: +time[1] * 60, end: +time[2] * 60 };
}

const visitorTerms = "Klädfritt bad med Nakenkultur. Inget medlemskap eller föranmälan krävs.";
const minorTerms = " Avgiftsfritt för barn och unga 0–20 år.";

function withAlmungeRates(event, row, clubRate, retained) {
  const federation = event.price;
  const comparison = clubRate?.dates.includes(row.date) && clubRate.start === row.interval.start && clubRate.end === row.interval.end;
  if (!comparison && clubRate === undefined && federation && retained?.notice?.text.includes(
    "evenemangssidan anger " + federation + " kr")) return { ...event, notice: { ...event.notice, text: retained.notice.text } };
  if (!comparison) return event;
  const fee = federation && federation !== clubRate.price
    ? " Föreningen anger " + clubRate.price + " kr för vuxna; evenemangssidan anger " + federation + " kr. Kontrollera priset med föreningen."
    : " Föreningens publicerade vuxenpris är " + clubRate.price + " kr.";
  return { ...event, notice: { ...event.notice, text: visitorTerms + fee + minorTerms } };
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
  const rates = text.flatMap(line => [...line.matchAll(/Pris (\d{2,4}) kr per person Barn och ungdom 0[-–]20 ingen avgift[.]/gu)]);
  const price = rates.length === 1 ? Number(rates[0][1]) : null;
  const notice = { from: row.date, to: row.date, url: row.url,
    text: visitorTerms + (price ? " Evenemangssidan anger " + price + " kr." + minorTerms : "") };
  return { hours, notice, price };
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
  const clubRate = rows?.length ? await trySource(club, async () => almungeClubAdmission(await fetchOfficial(club))) : undefined;
  const found = rows === undefined ? [...retained.values()] : (await Promise.all(rows.map(async row => {
    const result = await trySource(row.url, async () => almungeEvent(await fetchOfficial(row.url), row, stamp));
    return result === undefined ? retained.get(row.date) : result && withAlmungeRates(result, row, clubRate, retained.get(row.date));
  }))).filter(Boolean);
  const hours = [...section.hours.filter(item => !ownedHours(item)), ...found.map(item => item.hours)];
  const notices = [...section.notices.filter(item => !ownedNotice(item)), ...found.flatMap(item => item.notice ?? [])];
  const { reservationOnly: _old, ...base } = section;
  const hasClubEvidence = found.some(item => item.notice?.text.includes("Föreningens publicerade vuxenpris") ||
    item.notice?.text.includes("Föreningen anger"));
  const links = (base.visit?.links ?? []).filter(link => link.url !== club);
  if (hasClubEvidence) links.push({ title: "Nakenkulturs pris och aktuella badtillfällen", url: club });
  if (base.visit || hasClubEvidence) base.visit = { notes: base.visit?.notes ?? [], links };
  const sectionSource = section.sources.hours;
  return { ...base, hours, notices, ...(found.length ? {} : { reservationOnly: true }),
    sources: { ...section.sources, hours: found.length ? { url: series, checkedAt: found.map(item => item.hours.source.checkedAt).sort().at(-1) } :
      sectionSource.url === series ? { url: section.website, checkedAt: "" } : sectionSource } };
}
