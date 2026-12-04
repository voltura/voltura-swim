import { SourceWriteRedirect } from "./source-response.mjs";

const cityBooking = "https://etjanster.stockholm.se/Aktivitetsbokningen/";
export const cityClassesPage = cityBooking + "exercise";
const medleyClassesApi = "https://api-brp.medley.se/Products/ExtendedGroupActivities";
const zone = "Europe/Stockholm";
const stockholm = new Intl.DateTimeFormat("sv-SE", { timeZone: zone, year: "numeric", month: "2-digit",
  day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

const fold = name => name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/gu, "");

export function stockholmTime(timestamp) {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return undefined;
  const { year, month, day, hour, minute } = Object.fromEntries(stockholm.formatToParts(date).map(part => [part.type, part.value]));
  return { date: `${year}-${month}-${day}`, minute: Number(hour) * 60 + Number(minute) };
}

function cityTime(value) {
  const parsed = typeof value === "string" && value.match(/^(\d{4}-\d{2}-\d{2}) ([01]\d|2[0-3]):([0-5]\d):[0-5]\d$/u);
  return parsed ? { date: parsed[1], minute: Number(parsed[2]) * 60 + Number(parsed[3]) } : undefined;
}

function session(name, start, end, today) {
  if (typeof name !== "string" || !name.trim() || !start || start.date !== today || !end || end.date !== today || end.minute <= start.minute) {
    throw new Error("Unrecognized class title or Stockholm time");
  }
  return { name: name.trim(), start: start.minute, end: end.minute };
}

function snapshot(url, checkedAt, date, sessions) {
  const unique = [...new Map(sessions.map(item => [JSON.stringify(item), item])).values()];
  return { source: { url, checkedAt }, date, sessions: unique.sort((a, b) => a.start - b.start || a.name.localeCompare(b.name, "sv")) };
}

export async function importCityClasses(fetchOfficial, facilities, today, checkedAt) {
  try {
    return await readCityTimetable(fetchOfficial, facilities, today, checkedAt);
  } catch (error) {
    if (!(error instanceof SourceWriteRedirect) || ![cityBooking + "EService-Closed", cityBooking + "base/EService-Closed"].includes(error.destination)) throw error;
    console.info("Stockholm City group training: Aktivitetsbokningen is closed for maintenance. Reusing verified timetables for " + today + " where available.");
    return undefined;
  }
}

async function readCityTimetable(fetchOfficial, facilities, today, checkedAt) {
  const post = (path, body) => fetchOfficial(cityBooking + path, "json", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const metadata = await post("base/filters", { filterby: "group" });
  const venues = metadata.activeFilters?.find(item => item.filterId === 0)?.filters;
  if (!Array.isArray(venues) || !venues.length || venues.some(venue => typeof venue.text !== "string")) {
    throw new Error("Unrecognized Stockholm City group training locations");
  }
  const known = new Set(venues.map(venue => fold(venue.text)));
  const sessions = new Map([...known].map(venue => [venue, []]));
  let scanned = 0;
  for (let pageNumber = 0; pageNumber < 12; pageNumber++) {
    const data = await post("activities", { pageNumber, activeFilters: [], bookingPage: "group", clearFilters: false, filterOnAvailableSeats: false });
    if (!Array.isArray(data.DayActivities) || !Number.isInteger(data.Count)) throw new Error("Unrecognized Stockholm City class page");
    let finished = false;
    for (const day of data.DayActivities) {
      if (!/^\d{4}-\d{2}-\d{2}$/u.test(day.DateValue) || !Array.isArray(day.Activities)) throw new Error("Unrecognized Stockholm City class date");
      scanned += day.Activities.length;
      if (day.DateValue > today) finished = true;
      if (day.DateValue !== today) continue;
      for (const row of day.Activities) {
        const venue = typeof row.Place === "string" ? sessions.get(fold(row.Place)) : undefined;
        if (!venue || row.CancelReason !== null && typeof row.CancelReason !== "string") {
          throw new Error("Unrecognized Stockholm City class location or cancellation status");
        }
        if (!row.CancelReason) venue.push(session(row.Name, cityTime(row.StartTime), cityTime(row.EndTime), today));
      }
    }
    if (finished || scanned >= data.Count) {
      return new Map(facilities.filter(facility => facility.operator === "Stockholms stad" && known.has(fold(facility.name)))
        .map(facility => [facility.id, snapshot(cityClassesPage, checkedAt, today, sessions.get(fold(facility.name)))]));
    }
    if (!data.DayActivities.length) throw new Error("Incomplete Stockholm City class timetable");
  }
  throw new Error("Stockholm City class timetable exceeded pagination limit");
}

export function medleyClassSessions(body, unit, today) {
  if (!Array.isArray(body) || body.some(group => !Array.isArray(group))) throw new Error("Unrecognized Medley timetable");
  return body.flatMap(group => group.flatMap(product => {
    if (!Array.isArray(product.groupActivities)) throw new Error("Unrecognized Medley activity product");
    return product.groupActivities.flatMap(row => {
      if (String(row.businessUnit?.id) !== unit) throw new Error("Unexpected Medley timetable facility");
      if (typeof row.cancelled !== "boolean") throw new Error("Unrecognized Medley cancellation status");
      if (row.cancelled) return [];
      return [session(row.name, stockholmTime(row.duration?.start), stockholmTime(row.duration?.end), today)];
    });
  }));
}

export function medleyClassesLink(venue) {
  return venue.sections.flatMap(section => section.booking).find(item => /^https:\/\/www\.medley\.se\/[a-z0-9-]+\/boka-pass\/?$/u.test(item.url));
}

async function readMedleyClassPage(browser, official, unit, today) {
  const page = await browser.newPage({ locale: "sv-SE", timezoneId: zone });
  try {
    // Read the same timetable response that the public booking page displays to anonymous visitors.
    const [response, landing] = await Promise.all([
      page.waitForResponse(item => {
        const request = new URL(item.url());
        return request.origin + request.pathname === medleyClassesApi
          && request.searchParams.get("businessUnitIds") === unit
          && request.searchParams.get("periodStart")?.startsWith(today + "T");
      }, { timeout: 15_000 }),
      page.goto(official.href, { waitUntil: "domcontentloaded", timeout: 15_000 }),
    ]);
    if (!landing?.ok() || new URL(landing.url()).origin !== official.origin
      || new URL(landing.url()).pathname.replace(/\/$/u, "") !== official.pathname.replace(/\/$/u, "")) {
      throw new Error("Medley’s public timetable redirected to a different page");
    }
    if (!response.ok()) throw new Error(`Medley timetable HTTP ${response.status()}`);
    return medleyClassSessions(await response.json(), unit, today);
  } finally {
    await page.close();
  }
}

export async function importMedleyClasses(fetchOfficial, trySource, facilities, today, checkedAt) {
  const records = facilities.flatMap(venue => {
    const link = medleyClassesLink(venue);
    return link ? [{ id: venue.id, url: link.url }] : [];
  });
  if (!records.length) return new Map();
  const locations = await fetchOfficial("https://www.medley.se/api/facilities.json", "json");
  if (!Array.isArray(locations) || !locations.length) throw new Error("Unrecognized Medley timetable locations");
  const units = new Map(locations.filter(location => typeof location.slug === "string" && Number.isInteger(location.brp_key))
    .map(location => [location.slug, String(location.brp_key)]));
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ channel: process.env.SWIM_CLASS_BROWSER_CHANNEL || undefined });
  const results = new Map(records.map(({ id }) => [id, undefined]));
  try {
    for (let index = 0; index < records.length; index += 3) {
      await Promise.all(records.slice(index, index + 3).map(({ id, url }) => trySource(url, async () => {
        const official = new URL(url);
        const unit = units.get(official.pathname.split("/")[1]);
        if (!unit) throw new Error("Medley’s booking page is missing a published location ID");
        const read = () => readMedleyClassPage(browser, official, unit, today);
        const sessions = await read().catch(error => {
          if (error.name !== "TimeoutError") throw error;
          console.warn("Retrying the public Medley timetable after a timeout:", url);
          return read();
        });
        results.set(id, snapshot(url, checkedAt, today, sessions));
      })));
    }
  } finally {
    await browser.close();
  }
  return results;
}

export function applyClassTimetables(facilities, previousFacilities, today, cityClasses, medleyClasses) {
  const previousClasses = new Map(previousFacilities.flatMap(facility => facility.classes?.date === today ? [[facility.id, facility.classes]] : []));
  for (const facility of facilities) {
    const usesMedley = facility.operator === "Medley" || medleyClassesLink(facility);
    const provider = usesMedley ? medleyClasses : cityClasses;
    const failed = !provider || usesMedley && provider.has(facility.id) && !provider.get(facility.id);
    const classes = failed ? previousClasses.get(facility.id) : provider.get(facility.id);
    if (classes) facility.classes = classes;
    else delete facility.classes;
    // The city's group-training location list confirms the offer even after today's last pass.
    if (facility.operator !== "Stockholms stad" || classes?.source.url !== cityClassesPage) continue;
    const indoor = facility.sections.find(section => section.environment === "indoor");
    if (indoor && indoor.amenities.classes?.available == null) {
      indoor.amenities.classes = { available: true, source: classes.source };
    }
  }
}
