import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";
import { bookingHidden, clockRanges, emptyWeek, makeGroup } from "./swedish-timetable.mjs";

export const ostersundTickets = "https://www.tickster.com/se/sv/events/at/zrrx48at59bec5m/clarion-hotel-grand-ostersund";
const path = /^\/se\/sv\/events\/([a-z0-9]{15})\/(20\d\d-\d\d-\d\d)\/breakfast-and-relax$/u;
const offer = "Breakfast & Relax";
const hotel = "Clarion Hotel Grand Östersund";
const spec = { kind: "swim", label: offer, poolKind: "leisure" };

function one($, selector, text) {
  const match = $(selector);
  return match.length === 1 && normal(match.text()) === text;
}

export function ostersundTicketLinks(html, today) {
  const $ = load(html);
  if ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== ostersundTickets ||
      $("h1").length !== 1 || !new RegExp("^Vi hittade \\d+ evenemang på " + hotel + "$", "u").test(normal($("h1").text()))) {
    throw new Error("Unrecognized Östersund ticket index");
  }
  const last = addDays(today, 60);
  const links = new Map();
  for (const element of $("a[href]").toArray()) {
    const link = $(element);
    if (link.closest(bookingHidden).length || normal(link.text()) !== offer) continue;
    const href = link.attr("href");
    const [, id, date] = href.match(path) ?? [];
    if (!date || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
      throw new Error("Unrecognized Östersund Breakfast & Relax date link");
    }
    if (date < today || last < date) continue;
    if (links.has(date) && links.get(date).id !== id) throw new Error("Conflicting Östersund tickets for " + date);
    links.set(date, { id, date, url: new URL(href, ostersundTickets).href });
  }
  if (links.size > 18) throw new Error("Unrecognized size of Östersund ticket listing");
  return [...links.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function parseOstersundTicket(html, ticket, checkedAt) {
  const $ = load(html);
  const { url, id, date } = ticket;
  const start = $("[itemprop=startDate]");
  const localStart = start.attr("content")?.match(new RegExp("^" + date + "T([0-2]\\d):([0-5]\\d):00$", "u"));
  const buy = $("a[href]").filter((_, x) => normal($(x).text()) === "Köp biljett" &&
    !$(x).closest(bookingHidden).length && $(x).attr("href") === "https://secure.tickster.com/sv/" + id);
  const description = $("#event-description");
  const paragraphs = description.children("p").filter((_, x) => !$(x).closest(bookingHidden).length)
    .map((_, x) => normal($(x).text())).get();
  const clocks = paragraphs.flatMap(p => [...p.matchAll(/\*\*Tillgång till relax gäller:\s*\*\*\s*(\d{2}:\d{2}\s*[-–]\s*\d{2}:\d{2})\s+Frukosttider:/gu)]);
  if ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url ||
      !one($, "h1", offer) || description.length !== 1 || start.length !== 1 || !localStart ||
      !paragraphs.some(p => p === "Breakfast & Relax på Clarion Hotel® Grand Östersund") ||
      !paragraphs.some(p => /relaxavdelning med pool, bastu och gym/u.test(p))) {
    throw new Error("Unverified exact Östersund booked pool event");
  }
  const status = $("[itemprop=eventStatus]");
  // Only an explicit structured cancellation on this exact dated event
  // supersedes last-good bookability. A removed button alone is ambiguous.
  if (status.length === 1 && [status.attr("href"), status.attr("content")].includes("https://schema.org/EventCancelled")) return null;
  if (!buy.length || clocks.length !== 1) throw new Error("Unverified exact Östersund booked pool event");
  const range = clockRanges(clocks[0][1])?.[0];
  const eventStart = Number(localStart[1]) * 60 + Number(localStart[2]);
  if (!range || eventStart >= range.end) throw new Error("Conflicting start and relax hours in Östersund");
  const week = emptyWeek();
  week[weekday(date)] = [{ start: Math.max(eventStart, range.start), end: range.end, restricted: true, publicBookable: true }];
  return { ...makeGroup(spec, week, { url, checkedAt }), validFrom: date, validTo: date };
}

export async function collectOstersundTickets(section, prior, today, stamp, fetchOfficial, trySource) {
  const recent = (prior?.hours ?? []).filter(h => h.label === offer && h.validFrom >= today && h.validFrom === h.validTo &&
    h.source.url.startsWith("https://www.tickster.com/se/sv/events/"));
  const tickets = await trySource(ostersundTickets, async () => ostersundTicketLinks(await fetchOfficial(ostersundTickets), today));
  const hours = [], cancelled = new Set();
  if (tickets === undefined || !tickets.length && recent.length) hours.push(...recent);
  else {
    // Limit parallel downloads and retain the original date and stamp if that
    // individual event fails extraction. Never extend a past edition.
    for (let i = 0; i < tickets.length; i += 4) {
      const blocks = await Promise.all(tickets.slice(i, i + 4).map(async ticket => {
        const rule = await trySource(ticket.url, async () => parseOstersundTicket(await fetchOfficial(ticket.url), ticket, stamp));
        if (rule === null) cancelled.add(ticket.url);
        return rule === undefined ? recent.find(h => h.source.url === ticket.url && h.validFrom === ticket.date) : rule;
      }));
      hours.push(...blocks.filter(Boolean));
    }
  }
  if (!hours.length) {
    const expired = h => h.label === offer && h.source.url.startsWith("https://www.tickster.com/se/sv/events/") &&
      (h.validTo < today || cancelled.has(h.source.url));
    if (!section.hours.some(expired)) return section;
    return { ...section, hours: section.hours.filter(h => !expired(h)),
      sources: { ...section.sources, hours: { url: ostersundTickets, checkedAt: "" } } };
  }
  const newest = hours.map(h => h.source.checkedAt).sort().at(-1);
  return { ...section, hours, sources: { ...section.sources, hours: { url: ostersundTickets, checkedAt: newest } } };
}

export const alvstrandenPage = "https://www.hagabadet.se/hagabadets-oaser/hagabadet-alvstranden/";

export function alvstrandenNewYearClosure($, venue, source, today) {
  if (today > "2027-01-01") return {};
  const name = "Hagabadet Älvstranden";
  const rows = $("main div.flex.justify-between").toArray().filter(x => !$(x).closest(bookingHidden).length);
  const labels = element => $(element).children("span").map((_, x) => normal($(x).text())).get();
  const newYear = rows.filter(x => /^Nyårsdagen 1\/1\b/u.test(labels(x)[0] ?? ""));
  const room = newYear.length === 1 ? $(newYear[0]).parent().children(".flex.justify-between").toArray() : [];
  const week = room.filter(x => !$(x).closest(bookingHidden).length).map(labels);
  if (venue.id !== "hagabadet-alvstranden" || source.url !== alvstrandenPage ||
    $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== alvstrandenPage ||
    !one($, "main h1", "Välkommen till " + name) || newYear.length !== 1 ||
    !week.some(x => x[0] === "Måndag 21/12:") || !week.some(x => x[0] === "Onsdag 6/1:") ||
    !/^Nyårsdagen 1\/1\s*[–-]\s*STÄNGT:$/u.test(labels(newYear[0])[0]) ||
    !/^[–-]$/u.test(labels(newYear[0])[1] ?? "")) throw new Error("Unrecognized Älvstranden New Year closure");
  return { closure: { from: "2027-01-01", to: "2027-01-01", text: "Stängt på nyårsdagen", url: source.url } };
}
