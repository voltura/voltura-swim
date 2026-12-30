import { load } from "cheerio";
import { addDays, localClock, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { bookingHidden, emptyWeek, makeGroup } from "./swedish-timetable.mjs";

const operator = "https://www.hogbygard.se/spadag/boka";
const origin = "https://hogbygard.bokamera.se";
const path = "/book/services/badpaket-123418/availabletimes";
const calendar = origin + path;
const service = 123418;
const company = "e88abf60-5239-4159-9fb2-61c04f9ed6b1";
const api = "https://api.bookmore.com/services/123418/availabletimes";
const canonical = ($, url) => $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url;
const onPage = ($, selector, text) => $(selector).filter((_, node) =>
  !$(node).closest(bookingHidden).length && normal($(node).text()) === text).length === 1;

function verifiedProduct($) {
  if (!canonical($, origin + "/sv" + path) || $("title").first().text() !== "Boka Badpaket | Högby Spa och Konferens") return false;
  const data = $('script[type="application/ld+json"]').toArray().map(node => JSON.parse($(node).text()));
  const venues = data.filter(row => row?.["@type"] === "DaySpa");
  const services = data.filter(row => row?.["@type"] === "Service");
  const [business] = venues, [product] = services;
  return venues.length === 1 && services.length === 1 && business["@id"] === origin + "/#business" &&
    business.name === "Högby Spa och Konferens" && business.address?.streetAddress === "Högby Gård 312" &&
    business.address.addressLocality === "Borensberg" && business.sameAs?.includes("https://www.hogbygard.se") &&
    product["@id"] === origin + "/#service-" + service && product.url === origin + "/sv" + path &&
    product.name === "Badpaket" && product.provider?.["@id"] === business["@id"] &&
    product.description?.startsWith("Tillgång till vår fina spaavdelning.") &&
    product.description.endsWith("Åldersgräns 15 år.") && product.offers?.some(offer =>
      offer?.["@type"] === "Offer" && offer.url === product.url && offer.priceCurrency === "SEK" && Number(offer.price) > 0);
}

function period(url) {
  const target = new URL(url);
  const fields = target.searchParams;
  if (target.origin + target.pathname !== api || target.username || target.password || target.hash ||
      fields.size !== 4 || fields.get("CompanyId") !== company || fields.get("Duration") !== "210") return;
  const from = fields.get("From"), to = fields.get("To");
  if (![from, to].every(value => value && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value)) return;
  const start = localClock(new Date(from)), end = localClock(new Date(to));
  if (start.minute !== 0 || !from.endsWith(":00:00.000Z") || end.minute !== 1439 || !to.endsWith(":59:59.999Z") ||
      start.date > end.date || addDays(start.date, 27) < end.date || weekday(end.date) !== 6) return;
  return { from: start.date, to: end.date };
}

// BokaMera's HTML verifies the service, but its available times are loaded
// by the public date picker. Read the visible week and its single next-page
// response. Never select a time, request checkout, or replay browser headers.
async function readCalendar(url) {
  if (url !== calendar) throw Error("Unexpected Högby spa calendar");
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15_000 });
  try {
    const page = await browser.newPage({ locale: "sv-SE", timezoneId: "Europe/Stockholm", serviceWorkers: "block" });
    const timetable = request => ["fetch", "xhr"].includes(request.resourceType()) && period(request.url());
    await page.route("**/*", route => {
      const request = route.request(), target = new URL(request.url());
      if (request.method() !== "GET" || target.protocol !== "https:" || target.username || target.password ||
          request.redirectedFrom()) return route.abort();
      if (request.isNavigationRequest()) {
        return request.frame() === page.mainFrame() && target.href === calendar ? route.continue() : route.abort();
      }
      const asset = target.origin === origin && target.pathname.startsWith("/_next/static/") &&
        ["script", "stylesheet"].includes(request.resourceType());
      return asset || timetable(request) ? route.continue() : route.abort();
    });
    const read = async action => {
      const [response] = await Promise.all([
        page.waitForResponse(item => Boolean(timetable(item.request())), { timeout: 16_000 }), action(),
      ]);
      if (page.url() !== calendar || response.status() !== 200 || !/^application\/json\b/iu.test(response.headers()["content-type"] ?? "")) {
        throw Error("Unexpected Högby spa booking response");
      }
      const bytes = await response.body();
      if (bytes.length > 262_144) throw Error("Unexpected Högby timetable size");
      return { data: JSON.parse(bytes.toString("utf8")), status: response.status(), url: response.url() };
    };
    const first = await read(async () => {
      const result = await page.goto(calendar, { timeout: 16_000, waitUntil: "domcontentloaded" });
      if (result?.status() !== 200 || result.url() !== calendar || !/^text\/html\b/iu.test(result.headers()["content-type"] ?? "")) {
        throw Error("Unexpected Högby booking page");
      }
      await page.getByText("Välj datum", { exact: true }).first().waitFor({ timeout: 6_000 });
    });
    const next = await read(() => page.getByRole("button", { name: "Nästa vecka", exact: true }).click({ timeout: 5_000 }));
    return [first, next];
  } finally {
    await browser.close();
  }
}

export async function collectHogbyBokamera(venue, opening, fetchOfficial, read = readCalendar) {
  const $ = load(opening);
  if (venue.hoursUrl !== operator || venue.hoursCalendarUrl !== calendar ||
      !canonical($, operator) || !onPage($, "main h1", "Boka spadag") || !onPage($, "main p",
        "Välj spadag eller behandling och se lediga tider och priser. Vid bokning samma dag - ring eller mejla.")) {
    throw Error("Missing Högby public day booking");
  }
  const offer = await fetchOfficial(calendar);
  if (!verifiedProduct(load(offer))) throw Error("Missing Högby public Badpaket service");
  return read(calendar);
}

function minute(value) {
  if (typeof value !== "string" || !/^20\d\d-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:00$/u.test(value) ||
      !Number.isFinite(Date.parse(value + "Z")) || new Date(value + "Z").toISOString().slice(0, 19) !== value) {
    throw Error("Invalid Högby session time");
  }
  return Number(value.slice(11, 13)) * 60 + Number(value.slice(14, 16));
}

export function parseHogbyBokamera(_$, venue, source, today, pages) {
  if (venue.hoursCalendarUrl !== calendar || source.url !== operator || !Array.isArray(pages) || pages.length !== 2) {
    throw Error("Missing Högby calendar pages");
  }
  const checked = localClock(new Date(source.checkedAt));
  let expected = today;
  const arrivals = new Map(), seen = new Set();
  for (const [i, { data, status, url }] of pages.entries()) {
    const range = period(url);
    if (status !== 200 || checked.date !== today || !range || range.from !== expected ||
        range.to !== addDays(expected, i === 0 ? 6 - weekday(expected) : 27) ||
        data?.CompanyId !== company || data.ServiceId !== service || data.TimesFreeTextSingle !== "plats kvar" ||
        data.TimesFreeTextMultiple !== "platser kvar" || !Array.isArray(data.Times) || data.Times.length > 240) {
      throw Error("Invalid Högby calendar identity or dates");
    }
    expected = addDays(range.to, 1);
    for (const slot of data.Times) {
      const start = minute(slot.From), end = minute(slot.To), date = slot.From.slice(0, 10);
      if (date < range.from || date > range.to || slot.To.slice(0, 10) !== date || end - start !== 210 ||
          seen.has(slot.From) || !Number.isSafeInteger(slot.Free) || slot.Free < 0 || slot.Free !== slot.FreeSpots ||
          !Array.isArray(slot.ExceptionTexts)) throw Error("Invalid Högby spa time or capacity");
      seen.add(slot.From);
      if (!slot.Free || slot.ExceptionTexts.length || date === today && start <= checked.minute) continue;
      if (!arrivals.has(date)) arrivals.set(date, []);
      arrivals.get(date).push({ start, end, restricted: true, publicBookable: true,
        ...(date === today && { note: "Boka samma dag via telefon eller mejl." }) });
    }
  }
  if (!seen.size) throw Error("Empty Högby calendar");
  const hoursSource = { url: calendar, checkedAt: source.checkedAt };
  const hours = [...arrivals].sort(([a], [b]) => a.localeCompare(b)).map(([date, slots]) => {
    const week = emptyWeek();
    week[weekday(date)] = slots.sort((a, b) => a.start - b.start);
    return { ...makeGroup({ label: "Badpaket", kind: "swim" }, week, hoursSource),
      notes: ["Från 15 år. Förboka vald tid."], validFrom: date, validTo: date, bookingSlots: true, facilityOnly: true };
  });
  return { hours, hoursSource, bookingSource: source };
}
