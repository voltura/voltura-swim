import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { emptyWeek, makeGroup } from "./swedish-timetable.mjs";
import { bookVisitPacing, retryAfterMilliseconds } from "./source-response.mjs";
import { bookVisitProductRows, shownBookVisitNode } from "./swedish-day-pass-hours.mjs";

const origin = "https://booking.hjortviken.se";
const directory = origin + "/extras?category=POOL+CLUB+SESSION";
const product = (id, name) => ({ id, name, url: origin + "/extras/" + id + "?category=POOL+CLUB+SESSION",
  canonical: origin + "/sv/extras/" + id });
const regular = {
  2026: product("a0fc6c24-4f71-4486-92db-8fe43f955bc2", "DAYSESSION POOL CLUB 2026"),
  2027: product("70347fd4-ba53-464a-896e-9c0b1a8a4a8f", "DAYSESSION POOL CLUB 2027"),
};
const newYear = product("9a53de04-9e43-4a85-92e1-82cf24413b3c", "THE NEW YEARS POOL CLUB");
const channel = "3d8479aa-3d42-4ac1-9109-144d3954c26a";
const calendar = "https://restapi.bookvisit.com/addons/standalone-addon-calendar-v1";
const prices = "https://restapi.bookvisit.com/addons/standalone-addon-prices-v1";

function verifyProduct(html, offer) {
  const $ = load(html);
  const rows = bookVisitProductRows($, offer.canonical, offer.name).join(" ");
  const confirmed = offer === newYear
    ? rows.includes("Simma inomhus eller utomhus") && rows.includes("Nyårsafton") &&
      rows.includes("Begränsat antal platser, så boka i god tid.") && rows.includes("18år även med målsman.")
    : rows.includes("inomhus- och utomhuspooler") && rows.includes("Boka din session i förväg") &&
      rows.includes("OBS 16-årsgräns gäller i Pool Club");
  if (!confirmed) throw Error("Unverified Hjortviken public session: " + offer.url);
}

// The operator's static article and the options actually offered for the
// selected day can differ. The standalone data service rejects ordinary
// requests. Use only the hotel's own public date selector and visible cards.
// Reuse the already downloaded product and never touch quantities or baskets.
export async function readHjortvikenDate(offer, html, today, pace = bookVisitPacing()) {
  if (![...Object.values(regular), newYear].includes(offer)) throw Error("Unknown Hjortviken product");
  verifyProduct(html, offer);
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15_000 });
  try {
    const page = await browser.newPage({ locale: "sv-SE", timezoneId: "Europe/Stockholm", serviceWorkers: "block" });
    let selected, months = 0, checks = 0, failed = false;
    page.on("response", response => {
      if (![calendar, prices].includes(response.url()) || response.request().method() !== "POST") return;
      if ([429, 503].includes(response.status())) pace.throttle(retryAfterMilliseconds(response.headers()["retry-after"]));
      if (response.status() !== 200) failed = true;
    });
    await page.route("**/*", async route => {
      const request = route.request(), url = new URL(request.url());
      if (url.protocol !== "https:" || url.username || url.password || request.redirectedFrom()) return route.abort();
      if (request.method() === "GET") {
        if (request.isNavigationRequest() && request.frame() === page.mainFrame() && url.href === offer.url) {
          return route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: html });
        }
        if (url.origin === origin && url.pathname.startsWith("/_next/static/") &&
            ["script", "stylesheet"].includes(request.resourceType())) return route.continue();
      }
      if (!failed && request.method() === "POST" && [calendar, prices].includes(url.href) &&
          ["fetch", "xhr"].includes(request.resourceType())) {
        try {
          const query = request.postDataJSON();
          const expected = url.href === calendar
            ? ++months <= 2 && query.addOnPackageIds?.length === 1 && query.addOnPackageIds[0] === offer.id &&
              query.addonIds?.length === 0 && query.requiredAvailabilityNumber === 1 && query.firstDayOfWeek === "Monday"
            : ++checks === 1 && Boolean(selected) && query.searchStartDate === selected && query.searchEndDate === selected;
          if (!expected || query.channelId !== channel) throw Error("Unexpected operator request");
          await pace.beforeRequest(url.href);
          if (!failed) return route.continue();
        } catch { failed = true; }
      }
      return route.abort();
    });
    await page.goto(offer.url, { timeout: 16_000, waitUntil: "domcontentloaded" });
    const grid = '[role="gridcell"][data-testid="calendar_day_available"][aria-disabled=false]';
    await page.locator('[role="gridcell"][data-testid^="calendar_day_"] time[datetime]').first().waitFor({
      state: "attached", timeout: 32_000,
    });
    await page.waitForLoadState("networkidle", { timeout: 32_000 });
    if (failed || !months || page.url() !== offer.url || await page.locator("h1").innerText() !== offer.name) {
      throw Error("Missing Hjortviken calendar");
    }
    const dates = await page.locator(grid + " time[datetime]").evaluateAll(nodes => nodes.map(n => n.getAttribute("datetime")));
    selected = dates.sort().find(d => d >= today && d <= addDays(today, 7) && (offer === newYear
      ? d === "2026-12-31" : d !== "2026-12-31" && d?.startsWith(today.slice(0, 4))));
    if (!selected) return;
    if (!/^20\d\d-\d\d-\d\d$/u.test(selected)) throw Error("Unrecognized Hjortviken date");
    const cell = page.locator(grid).filter({ has: page.locator('time[datetime="' + selected + '"]') });
    const [response] = await Promise.all([
      page.waitForResponse(item => item.url() === prices && item.request().method() === "POST", { timeout: 22_000 }),
      cell.first().click({ timeout: 5_000 }),
    ]);
    const area = page.getByTestId("standalone-details-amount-picker-section");
    await area.getByRole("heading", { name: "Deltagare", exact: true }).waitFor({ timeout: 8_000 });
    if (failed || response.status() !== 200 || page.url() !== offer.url ||
        await cell.first().getAttribute("aria-selected") !== "true") throw Error("Unverified Hjortviken date selection");
    const cards = area.getByTestId("dynamic_addon_picker_card");
    const rows = [];
    if (!await cards.count() || await cards.count() > 8) throw Error("Unexpected Hjortviken session list");
    for (const card of await cards.all()) {
      if (!await card.isVisible() || await card.getAttribute("role") !== "button" || !await card.isEnabled()) continue;
      const name = normal(await card.locator("p").first().innerText());
      const amount = normal(await card.locator("p").nth(1).innerText());
      if (!/^[1-9]\d{1,3} SEK$/u.test(amount)) throw Error("Missing Hjortviken day price");
      rows.push(name);
    }
    return { date: selected, url: offer.url, rows };
  } finally {
    await browser.close();
  }
}

// Called once per import. Both the indoor and outdoor sections use the
// same day pass. No second browser or extra provider requests for siblings.
export async function collectHjortvikenDates(venue, opening, today, fetchOfficial, read = readHjortvikenDate, pace) {
  const ordinary = regular[today.slice(0, 4)];
  if (!ordinary || !opening || venue.hoursUrl !== directory) return;
  const items = [];
  if (today !== "2026-12-31") {
    verifyProduct(opening, ordinary);
    const item = await read(ordinary, opening, today, pace);
    if (item) items.push(item);
  }
  if (today === "2026-12-30" || today === "2026-12-31") {
    const $ = load(await fetchOfficial(directory));
    const links = $("a[href]").filter((_, node) => normal($(node).find("h2").text()) === newYear.name);
    if (links.length === 1 && new URL(links.attr("href"), directory).href === newYear.url &&
        shownBookVisitNode($, links, true)) {
      const html = await fetchOfficial(newYear.url);
      verifyProduct(html, newYear);
      const item = await read(newYear, html, today, pace);
      if (item) items.push(item);
    }
  }
  return items;
}

export function hjortvikenDates(venue, source, today, items) {
  const ordinary = regular[today.slice(0, 4)];
  if (source.url !== directory || !ordinary || !["hjortviken-pool-club", "hjortviken-pool-club-utomhus"].includes(venue.id) ||
      !Array.isArray(items) || items.length > 2) throw Error("Unexpected Hjortviken day passes");
  const booking = [], hours = [];
  for (const { date, url, rows } of items) {
    const party = url === newYear.url;
    if (party ? date !== "2026-12-31" : url !== ordinary.url || !date?.startsWith(today.slice(0, 4)) || date === "2026-12-31") {
      throw Error("Wrong Hjortviken day product");
    }
    if (date < today || date > addDays(today, 7) || !/^20\d\d-\d\d-\d\d$/u.test(date) ||
        new Date(date).toISOString().slice(0, 10) !== date || booking.some(link => link.url === url) ||
        !Array.isArray(rows) || !rows.length || rows.length > 5 || new Set(rows).size !== rows.length) {
      throw Error("Invalid Hjortviken calendar");
    }
    const byTime = new Map();
    for (const row of rows) {
      const span = party
        ? /^NYE (?:Breakfast Session Dayspa|Morningsession & Lunch Dayspa|Dayspa & Lunch|Eveningsession with bubbles) \((\d\d):(\d\d)-(\d\d):(\d\d)\)$/u.exec(row)
        : /^Pool Club (?:Morning|Day|Evening)(?: Early| Late)? (\d\d):(\d\d) ?- ?(\d\d):(\d\d)$/u.exec(row);
      if (!span) throw Error("Unreviewed Hjortviken booking option");
      const [, h, m, eh, em] = span.map(Number);
      const start = h * 60 + m, end = eh * 60 + em;
      const overnight = party && row === "NYE Eveningsession with bubbles (19:00-00:30)";
      if (h > 23 || eh > 23 || m > 59 || em > 59 || !overnight && (end <= start || end - start > 300)) {
        throw Error("Invalid Hjortviken session span");
      }
      const key = start + "-" + end;
      if (byTime.has(key) && (!party || key !== "540-690")) throw Error("Duplicate Hjortviken booking session");
      byTime.set(key, { start, end: overnight ? 1440 : end, restricted: true, publicBookable: true,
        note: overnight ? "Från 18 år. Fortsätter till kl. 00.30 på nyårsdagen." : party ? "Från 18 år." : "Från 16 år." });
    }
    const groups = [];
    for (const item of [...byTime.values()].sort((a, b) => a.start - b.start)) {
      let day = groups.find(slots => slots.at(-1).end <= item.start);
      if (!day) { day = []; groups.push(day); }
      day.push(item);
    }
    const evidence = { url, checkedAt: source.checkedAt };
    for (const [i, slots] of groups.entries()) {
      if (i > 1) throw Error("Conflicting Hjortviken options");
      const week = emptyWeek();
      week[weekday(date)] = slots;
      const label = party ? "Nyårspass" : i ? "Alternativa starttider" : "Dagpass";
      hours.push({ ...makeGroup({ label, kind: "swim" }, week, evidence), validFrom: date, validTo: date,
        bookingSlots: true, facilityOnly: true });
    }
    booking.push({ title: party ? "Boka nyårspass" : "Se lediga tider och boka dagpass", url });
  }
  const notes = [...venue.visit?.notes ?? [], "Förboka vald tid. Kontrollera lediga platser och pris i bokningen."];
  return { hours, reservationOnly: true, booking: booking.length ? booking : [{ title: "Se lediga tider och boka dagpass", url: directory }],
    ...(hours.length && { hoursSource: hours[0].source, bookingSource: source }), visit: { notes, links: venue.visit?.links ?? [] } };
}
