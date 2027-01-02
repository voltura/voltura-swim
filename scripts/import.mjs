import { monitorCandidate } from "./collection-history.mjs";
import { sourceRunTiming } from "./source-run-timing.mjs";
import { activeBookingPrefetchUrls, nextSourceDownloadIndex } from "./booking-download-prefetch.mjs";
import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { setDefaultResultOrder } from "node:dns";
import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { city, indoorDirectory, outdoorDirectory, indoorStatus, outdoorStatus, outdoorApi,
  indoorRoster, outdoorRoster, parseSection, parseOutdoorStatus, outdoorLandingClosure, applyOutdoorDirectoryClosure,
  parseIndoorStatus, indoorNotices, applyIndoorStatus,
  parseSummerWaterConfidence, summerWaterConfidence,
  applyEriksdalLaneInventory, refreshEriksdalAdventure, refreshStockholmFacilityAmenities, refreshStockholmOutdoorAccess,
  refreshStockholmRenovation, refreshStockholmSupportAdmission } from "./stockholm.mjs";
import { refreshHogdalenDiving } from "./stockholm-hogdalen-diving.mjs";
import { parseDivingPdf, parseLanePdf } from "./lanes.mjs";
import { assertOpeningHoursCoverage, isCatalogSnapshot, openingHoursChecked } from "./catalog-snapshot.mjs";
import { bookVisitHost, bookVisitPacing, fetchSourceResponse, readSourceResponse, retryAfterMilliseconds,
  sourceDiagnostic, sourceDownloadGroup, sourceDownloadError, SourceWriteRedirect } from "./source-response.mjs";
import { sollefteaBrowserSource } from "./solleftea-browser-source.mjs";
import { gnosjoBrowserSource, salaBrowserSource } from "./sala-browser-source.mjs";
import { karlskronaBrowserSource } from "./karlskrona-browser-source.mjs";
import { aminneBrowserSource } from "./aminne-browser-source.mjs";
import { recoverNest403, recoverSodraKajen403 } from "./sodra-kajen-source.mjs";
import { readSourceHandoff } from "../deploy/lenovo-refresh/source-handoff.mjs";
import { importMedley, medleyDirectory } from "./medley.mjs";
import geography from "../data/sweden-geography.json" with { type: "json" };
import coverage from "../data/coverage.json" with { type: "json" };
import babysim from "../data/babysim.json" with { type: "json" };
import { importRegistered } from "./registered.mjs";
import { applyReviewedPhotos } from "./reviewed-photos.mjs";
import { refreshSwedishAmenities } from "./swedish-amenity-article.mjs";
import {lillaTariffFormat,lillaTariffUrl,readLillaTariffVisible} from "./swedish-lilla-sauna-tariff-130.mjs";
import { refreshOrnskoldsvikProgrammes } from "./swedish-ornskoldsvik-programmes.mjs";
import { refreshSwimOrganisers } from "./swim-organisers.mjs";
import { applyTrampoolinSessions } from "./trampoolin-application.mjs";
import { collectTrampoolinSessions } from "./trampoolin-sessions.mjs";
import { refreshBabysim } from "./babysim.mjs";
import { normalizeHolidayRules } from "../src/availability.ts";
import { applyReviewedAbsences, applyReviewedSpas } from "../src/model.ts";
import { importCityClasses, importMedleyClasses, applyClassTimetables } from "./classes.mjs";
import { applyReviewedContacts } from "./reviewed-contacts.mjs";
import admissionSources from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "./admission.mjs";
import accessibilitySources from "../data/accessibility-sources.json" with { type: "json" };
import { refreshReviewedAccessibility } from "./reviewed-accessibility.mjs";
import { hotelSpaBrowserSource, kallanRelaxUrl, vidaSpaUrl, havsbadenSpaUrl } from "./hotel-spa-browser-source.mjs";

const checkedIn = new URL("../public/data/catalog.v1.json", import.meta.url);
const target = process.env.SWIM_DATA_DIR
  ? new URL("catalog.v1.json", pathToFileURL(process.env.SWIM_DATA_DIR + "/"))
  : checkedIn;
const stamp = new Date().toISOString();
const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short" }).format(new Date(stamp));
const eriksPools = city + "/trana-gymma-simma/eriksdalsbadet/bassanger/";
const scandicKarlskronaPages = new Set([
  "https://www.scandichotels.com/sv/hotels/scandic-karlskrona/wellness",
  "https://www.scandichotels.com/sv/hotell/scandic-karlskrona",
]);
// Cross-region runners can take longer to connect. Try IPv4 first and keep IPv6 available.
setDefaultResultOrder("ipv4first");
setDefaultAutoSelectFamilyAttemptTimeout(1500);
const priorLocal = () => readFile(target, "utf8").then(JSON.parse).catch(() => undefined);
async function priorPublished() {
  if (!process.env.SWIM_PREVIOUS_CATALOG) return undefined;
  try {
    const data = await fetchOfficial(process.env.SWIM_PREVIOUS_CATALOG, "json");
    if (!isCatalogSnapshot(data)) {
      throw new Error("Published catalogue has an invalid structure");
    }
    return data;
  } catch (error) { console.warn("Previous published catalogue unavailable:", error.message); }
}
const lenovoSources = await readSourceHandoff(process.env.GITHUB_EVENT_PATH);
if (lenovoSources.size) console.log("Received", lenovoSources.size, "public fallback pages collected by the Lenovo");
const usedLenovoSources = new Set();
const requests = new Map();
const sourceTiming = sourceRunTiming();
const hostDownloads = new Map();
const pendingDownloads = [];
const pendingByCacheKey = new Map();
const prefetched = new Map();
let prefetchedConsumed = 0, prefetchedSettled = 0;
let activeDownloads = 0;
const bookingPace = bookVisitPacing();
const maxSourceRetryDelay = 15_000;
const sourceFailures = new Map();
const localInput = await priorLocal();
const local = isCatalogSnapshot(localInput) ? localInput : undefined;
if (localInput !== undefined && !local) console.warn("Ignoring an invalid previous local catalogue");
const baseline = process.env.SWIM_BASELINE_CATALOG
  ? JSON.parse(await readFile(process.env.SWIM_BASELINE_CATALOG, "utf8")) : undefined;
if (baseline && !isCatalogSnapshot(baseline)) throw new Error("Invalid opening-hours baseline");
const preferPublished = process.env.SWIM_PREFER_PUBLISHED === "1";
const previous = (preferPublished
  ? await priorPublished() ?? local
  : local ?? await priorPublished()) ?? baseline;
const previousSections = new Map(previous?.facilities.flatMap(facility =>
  facility.sections.map(section => [section.id, section])) ?? []);
const medleyImport = trySource("Medley catalogue", () => importMedley(fetchOfficial, trySource, previous, stamp, today))
  .then(result => result ?? {
    venues: previous?.facilities.filter(facility => facility.operator === "Medley") ?? [],
    source: previous?.directories.find(item => item.url === medleyDirectory),
  });
// The published section takes precedence when present. New reviewed entries
// also have a checked-in snapshot, with its original source timestamps.
const registeredPrevious = preferPublished && previous !== local
  ? { facilities: [...local?.facilities ?? [], ...previous?.facilities ?? []] }
  : previous;
const registeredImport = importRegistered(fetchOfficial, trySource, registeredPrevious, stamp, today, baseline, {
  bookVisitPace: bookingPace,
});
const trampoolinImport = trySource("Trampoolin public family swimming", () => collectTrampoolinSessions(fetchOfficial, stamp));
const previousBabysim = new Map(previous?.facilities.map(facility => [facility.id, facility.babysim]));
const babysimImport = Promise.all(Object.entries(babysim).map(async ([id, source]) => [
  id, await refreshBabysim(id, source, previousBabysim.get(id), fetchOfficial, trySource, stamp, today),
]));
// Enqueue independently known plain booking reads early with queued ordinary
// work taking precedence in the same transport/cache. Consumers still parse and
// attach the same current response at the ordinary admission stage.
for (const url of activeBookingPrefetchUrls(previousSections, admissionSources, today)) {
  void fetchOfficial(url, "text", {}, true).catch(() => {});
}
function startPendingDownloads() {
  while (activeDownloads < 32) {
    const index = nextSourceDownloadIndex(pendingDownloads, hostDownloads);
    if (index < 0) return;
    const [{ host, run, cacheKey }] = pendingDownloads.splice(index, 1);
    if (cacheKey) pendingByCacheKey.delete(cacheKey);
    activeDownloads++;
    hostDownloads.set(host, (hostDownloads.get(host) ?? 0) + 1);
    void run().finally(() => {
      activeDownloads--;
      hostDownloads.set(host, hostDownloads.get(host) - 1);
      startPendingDownloads();
    });
  }
}

function fetchOfficial(url, format = "text", init = {}, background = false) {
  const source = new URL(url);
  source.hash = "";
  const cacheable = Object.keys(init).length === 0;
  const fallback = cacheable && format === "text" ? lenovoSources.get(source.href) : undefined;
  const key = format + " " + source.href;
  if (cacheable && requests.has(key)) {
    sourceTiming.cacheHit();
    // A real consumer arriving before a speculative read starts promotes
    // the existing job rather than issuing another download.
    const queued = pendingByCacheKey.get(key);
    const prefetch = prefetched.get(key);
    if (!background && prefetch && !prefetch.consumed) {
      prefetch.consumed = true;
      prefetchedConsumed++;
      if (prefetch.complete) prefetchedSettled++;
    }
    if (!background && queued?.background) {
      queued.background = false;
      startPendingDownloads();
    }
    return requests.get(key);
  }
  const host = sourceDownloadGroup(source);
  const timing = sourceTiming.queue(host);
  const promise = new Promise((resolve, reject) => {
    const job = {
      host, background, cacheKey: cacheable ? key : undefined,
      run: () => {
        const finish = timing.start();
        return downloadOfficial(source.href, format, init, host).then(value => {
          finish(true);
          resolve(value);
        }, error => {
          finish(false);
          if (fallback === undefined) {
            reject(error);
            return;
          }
          usedLenovoSources.add(source.href);
          console.log("Lenovo fallback:", source.href, "after", sourceDiagnostic(error.message), error.cause?.code ?? "");
          resolve(fallback);
        });
      },
    };
    pendingDownloads.push(job);
    if (cacheable) pendingByCacheKey.set(key, job);
  });
  // Each download handles its own transient retries. Share its final result for this run.
  if (cacheable) requests.set(key, promise);
  if (background && cacheable) {
    const prefetch = {consumed:false, complete:false};
    prefetched.set(key, prefetch);
    void promise.then(() => { prefetch.complete = true; }, () => { prefetch.complete = true; });
  }
  startPendingDownloads();
  return promise;
}

async function downloadOfficial(url, format, init, host) {
  const bookVisit = host === bookVisitHost;
  if(format===lillaTariffFormat){
    if(url!==lillaTariffUrl||Object.keys(init).length)throw Error("Unexpected Lilla Sauna rendered source");
    return readLillaTariffVisible(url);
  }
  // These two public Scandic pages time out on Lenovo with the collector's default user agent.
  const userAgent = scandicKarlskronaPages.has(url) && (!init.method || init.method === "GET")
    ? "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36"
    : "VolturaSwim/1.0 (+https://swim.voltura.se)";
  const options = { ...init, headers: { "User-Agent": userAgent, ...init.headers } };
  const temporary = new Set(["EAI_AGAIN", "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET"]);
  const request = async (attempt = 0) => {
    try {
      if (bookVisit) await bookingPace.beforeRequest(url);
      sourceTiming.attempt(host);
      const response = await fetchSourceResponse(url, { ...options, signal: AbortSignal.timeout(16_000) });
      const recovery = await recoverSodraKajen403(url, response, format, options)
        ?? await recoverNest403(url, response, format, options);
      if (recovery !== undefined) return recovery;
      if (!response.ok) {
        await response.body?.cancel();
        const retryAfter = retryAfterMilliseconds(response.headers.get("retry-after"));
        const rateLimited = response.status === 429;
        const backoff = retryAfter ?? (rateLimited ? 2_000 : 500) * (attempt + 1);
        if (bookVisit && (rateLimited || response.status === 503 && retryAfter !== undefined)) {
          bookingPace.throttle(retryAfter);
          if (attempt < 2) return request(attempt + 1);
        } else if (attempt < 2 && [408, 429, 500, 502, 503, 504].includes(response.status) && backoff <= maxSourceRetryDelay) {
          await delay(backoff);
          return request(attempt + 1);
        }
        const error = new Error(`HTTP ${response.status} for ${url}`);
        error.status = response.status;
        throw error;
      }
      return await readSourceResponse(response, format);
    } catch (error) {
      if (attempt >= 2 || !temporary.has(error.cause?.code) && error.name !== "TimeoutError") throw error;
      await delay(500 * (attempt + 1));
      return request(attempt + 1);
    }
  };
  try {
    const value = await request();
    // Share Cloud Spa’s existing bounded public renderer across admission, slots and pool facts.
    if ((![kallanRelaxUrl, vidaSpaUrl, havsbadenSpaUrl, "https://www.hotellostersund.se/spa"].includes(url)) || format !== "text" || options.method && options.method !== "GET") return value;
    return await (hotelSpaBrowserSource(url, value) ?? value);
  } catch (error) {
    if (error instanceof SourceWriteRedirect) throw error;
    const browserSource = salaBrowserSource(url, format, options.method, error)
      ?? gnosjoBrowserSource(url, format, options.method, error)
      ?? sollefteaBrowserSource(url, format, options.method, error)
      ?? karlskronaBrowserSource(url, format, options.method, error.status)
      ?? aminneBrowserSource(url, format, options.method, error);
    if (browserSource) return await browserSource;
    const reason = error.message.includes(url) ? error.message : error.message + " for " + url;
    throw sourceDownloadError(error, reason);
  }
}

async function trySource(name, run) {
  try { return await run(); }
  catch (error) {
    const cause = error?.cause?.code || error?.cause?.name;
    const reason = sourceDiagnostic((error?.message ?? String(error)) + (cause ? " (" + cause + ")" : ""));
    const source = sourceDiagnostic(name);
    sourceFailures.set(source, reason);
    console.warn("Source refresh: " + source + ": " + reason);
    return undefined;
  }
}

const [indoor, outdoor, status, detail, outdoorLanding, statusIndoor, waterConfidence] = await Promise.all([
  trySource(indoorDirectory, async () => indoorRoster(await fetchOfficial(indoorDirectory))),
  trySource(outdoorApi, async () => outdoorRoster(await fetchOfficial(outdoorApi, "json"))),
  trySource(outdoorStatus, async () => parseOutdoorStatus(await fetchOfficial(outdoorStatus))),
  trySource(eriksPools, () => fetchOfficial(eriksPools)),
  trySource(outdoorDirectory, () => fetchOfficial(outdoorDirectory)),
  trySource(indoorStatus, async () => parseIndoorStatus(await fetchOfficial(indoorStatus))),
  trySource(summerWaterConfidence, async () => parseSummerWaterConfidence(await fetchOfficial(summerWaterConfidence), today, stamp)),
]);
if ((!indoor || !outdoor) && !previous) throw new Error("Both official directories are required for the initial import");

const inputs = [...(indoor ?? []), ...(outdoor ?? [])];
const seasonalClosure = outdoorLanding ? outdoorLandingClosure(outdoorLanding) : undefined;
const listedSections = new Set(inputs.map(item => item.id));
const sections = [];
for (let index = 0; index < inputs.length; index += 5) {
  sections.push(...await Promise.all(inputs.slice(index, index + 5).map(async item => {
    const prior = previousSections.get(item.id);
    let updated = await trySource(item.url, async () => {
      const html = await fetchOfficial(item.url);
      return parseSection(html, item, stamp, item.id === "eriksdalsbadet"
        ? { poolsHtml: detail, poolsUrl: eriksPools, priorPoolNotes: prior?.sources.details?.url === eriksPools ? prior.visit?.notes : undefined }
        : {});
    });
    if (!updated) {
      if (prior) return { item, section: prior };
      return { item, section: {
        id: item.id, name: item.name, environment: item.environment, address: item.address, district: item.district,
        location: item.location, hours: [], holidays: [], exceptions: [], notices: [], pools: [],
        amenities: Object.fromEntries(["sauna", "hotTub", "gym", "classes"].map(key => [key, { available: null }])),
        schedules: [], booking: [], sources: {
          hours: { url: item.url, checkedAt: "" }, facts: { url: item.url, checkedAt: "" },
        },
      } };
    }
    if (item.id !== "nalstabadet") updated.location ??= prior?.location;
    updated.address ||= prior?.address;
    if (item.id === "eriksdalsbadet") {
      if (!detail && prior?.sources.details) {
        updated.pools = prior.pools;
        updated.amenities.hotTub = prior.amenities.hotTub;
        updated.sources.details = prior.sources.details;
        updated.photos = [...updated.photos, ...(prior.photos ?? []).filter(photo => photo.source === eriksPools)];
      }
      await refreshEriksdalAdventure(updated, prior, fetchOfficial, trySource, stamp);
      for (const schedule of updated.schedules) {
        const lap = [25, 50].includes(schedule.length);
        const diving = /^Schema simhoppsbassäng(?:,|\s)/iu.test(schedule.title);
        if (!(lap || diving) || !schedule.to || schedule.to < today
          || !schedule.url.startsWith(city + "/siteassets/") || !schedule.url.endsWith(".pdf")) continue;
        const parse = diving ? parseDivingPdf : parseLanePdf;
        const windows = await trySource(schedule.url, async () => parse(await fetchOfficial(schedule.url, "bytes"), schedule));
        const old = prior?.schedules.find(entry => entry.url === schedule.url && entry.from === schedule.from && entry.to === schedule.to);
        if (windows) Object.assign(schedule, { windows, checkedAt: stamp });
        else if (old?.windows) Object.assign(schedule, { windows: old.windows, checkedAt: old.checkedAt });
      }
    }
    if (item.directory === indoorDirectory) {
      const entries = indoorNotices(statusIndoor, item, Number(today.slice(0, 4)));
      applyIndoorStatus(updated, entries, stamp, prior);
    } else {
      if (outdoorLanding) updated.sources.directory = { url: outdoorDirectory, checkedAt: stamp };
      else if (prior?.sources.directory) updated.sources.directory = prior.sources.directory;
      const record = status?.get(item.id === "nalstabadet-outdoor-directory" ? "nalstabadet" : item.id);
      if (record) {
        updated.sources.status = { url: outdoorStatus, checkedAt: stamp };
        if (!/inga rapporterade drift(?:stör|strö)ningar/iu.test(record)) {
          updated.notices.push({ text: record, url: outdoorStatus, ongoing: true });
        }
        if (/^(?:anläggningen|badet|utomhusbadet) (?:är|har) stäng[td]\b/iu.test(record)) {
          updated.closure ??= { text: record, url: outdoorStatus };
        }
      } else if (prior?.sources.status) {
        updated.sources.status = prior.sources.status;
        updated.notices.push(...prior.notices.filter(notice => notice.url === outdoorStatus));
        if (prior.closure?.url === outdoorStatus) updated.closure ??= prior.closure;
      }
    }
    await refreshStockholmFacilityAmenities(updated, prior, fetchOfficial, trySource, stamp);
    await refreshHogdalenDiving(updated, prior, fetchOfficial, trySource, today);
    await refreshStockholmRenovation(updated, prior, fetchOfficial, trySource, stamp);
    if (item.directory === outdoorDirectory) {
      const previousSeasonalClosure = !outdoorLanding && prior?.closure?.url === outdoorDirectory ? prior.closure.text : undefined;
      applyOutdoorDirectoryClosure(updated, seasonalClosure ?? previousSeasonalClosure, today);
    }
    await refreshStockholmOutdoorAccess(updated, prior, fetchOfficial, trySource);
    return { item, section: updated };
  })));
}

await refreshStockholmSupportAdmission(sections, previousSections, fetchOfficial, trySource);
const byFacility = new Map();
for (const prior of previous?.facilities ?? []) {
  // A municipal operator can also have entries owned by the registered importer.
  if (prior.operator !== "Stockholms stad" || ![indoorDirectory, outdoorDirectory].includes(prior.directory)) continue;
  const retained = prior.sections.filter(section => {
    return !listedSections.has(section.id);
  });
  if (retained.length) byFacility.set(prior.id, { ...prior, sections: retained });
}
for (const { item, section } of sections) {
  const facility = byFacility.get(item.facilityId) ?? {
    id: item.facilityId, name: item.name, municipality: "Stockholm", operator: "Stockholms stad",
    directory: item.directory, sections: [],
    ...(item.id === "vallingby-simhall" ? { alternative: "nalstabadet" } : {}),
  };
  if (item.id === "nalstabadet-outdoor-directory" && facility.sections.some(entry => entry.id === "nalstabadet")) {
    // Both listings describe the same pool. The simhall page has the year-round operating hours.
    const primary = facility.sections.find(entry => entry.id === "nalstabadet");
    primary.location = section.location ?? primary.location;
    if (section.sources.status) primary.sources.status ??= section.sources.status;
    primary.notices = [...new Map([...primary.notices, ...section.notices].map(notice => [notice.text, notice])).values()];
    primary.photos = [...(primary.photos ?? []), ...(section.photos ?? [])];
    primary.sources.directory = { url: item.url, checkedAt: section.sources.facts.checkedAt };
  } else {
    if (item.facilityId === item.id) {
      facility.name = item.name;
      facility.directory = item.directory;
      facility.sections.unshift(section);
    } else facility.sections.push(section);
  }
  byFacility.set(facility.id, facility);
}
for (const facility of byFacility.values()) {
  for (const section of facility.sections) {
    applyEriksdalLaneInventory(section);
    const activity = waterConfidence?.get(section.id) ?? (waterConfidence === undefined
      ? previousSections.get(section.id)?.schedules.find(schedule =>
        schedule.url === summerWaterConfidence && schedule.from && schedule.to >= today)
      : undefined);
    section.schedules = section.schedules.filter(schedule => schedule.url !== summerWaterConfidence);
    if (activity) section.schedules.push(activity);
  }
}

const [medley, registered, verifiedBabysim, trampoolinSessions] = await Promise.all([medleyImport, registeredImport, babysimImport, trampoolinImport]);
sourceTiming.phase("directoryAndRegisteredImports");
const municipalityCodes = new Map(geography.municipalities.map(([code, name]) => [name, code]));
const babysimById = new Map(verifiedBabysim);
const facilities = [...byFacility.values(), ...medley.venues, ...registered].sort((a, b) => a.name.localeCompare(b.name, "sv"));
const facilityIds = new Set();
const duplicates = new Set();
for (const facility of facilities) {
  if (facilityIds.has(facility.id)) duplicates.add(facility.id);
  facilityIds.add(facility.id);
  if (facility.id === "medley-norskogsbadet") facility.municipality = "Täby";
  facility.municipalityCode ??= municipalityCodes.get(facility.municipality);
  for (const section of facility.sections) section.holidays = normalizeHolidayRules(section.holidays);
  const offered = babysimById.get(facility.id);
  if (offered) facility.babysim = offered;
  else delete facility.babysim;
}
if (duplicates.size) throw new Error("Duplicate facility IDs: " + [...duplicates].join(", "));
if (facilities.length < 19) throw new Error("Catalogue is unexpectedly incomplete");
applyReviewedContacts(facilities);
applyReviewedSpas(facilities);
applyReviewedAbsences(facilities);
applyReviewedPhotos(facilities);
const [cityClasses, medleyClasses] = await Promise.all([
  trySource("Stockholm City group training", () => importCityClasses(fetchOfficial, facilities, today, stamp)),
  trySource("Medley group training", () => importMedleyClasses(fetchOfficial, trySource, facilities, today, stamp)),
  refreshAdmission(facilities, admissionSources, previousSections, fetchOfficial, trySource, stamp, today, {bookVisitPace:bookingPace}),
  refreshReviewedAccessibility(facilities, accessibilitySources, previousSections, fetchOfficial, trySource, stamp),
]);
sourceTiming.phase("classAdmissionAccessibility");
applyClassTimetables(facilities, previous?.facilities ?? [], today, cityClasses, medleyClasses);
applyTrampoolinSessions(facilities, previous?.facilities ?? [], trampoolinSessions, stamp);
await refreshSwimOrganisers(facilities, previousSections, fetchOfficial, trySource, stamp, today);
sourceTiming.phase("swimOrganisers");
await refreshSwedishAmenities(facilities, previousSections, fetchOfficial, trySource, stamp, today);
sourceTiming.phase("amenities");
await refreshOrnskoldsvikProgrammes(facilities, previousSections, stamp, today, trySource);
sourceTiming.phase("finalProgrammes");
const directories = [[indoorDirectory, indoor], [outdoorDirectory, outdoor], [indoorStatus, statusIndoor], [outdoorStatus, status]].flatMap(([url, success]) =>
  success ? [{ url, checkedAt: stamp }] : previous?.directories.filter(source => source.url === url) ?? []);
if (medley.source) directories.push(medley.source);
const freshHours = openingHoursChecked(facilities, stamp);
if (usedLenovoSources.size) console.log("Used", usedLenovoSources.size, "Lenovo fallback pages after GitHub source failures");
assertOpeningHoursCoverage(freshHours, sourceFailures.size, baseline, local, previous);
await mkdir(new URL(".", target), { recursive: true });
const temp = new URL("catalog.v1.tmp", target);
const catalogue = { version: 1, generatedAt: stamp, directories, facilities, coverage };
if (!isCatalogSnapshot(catalogue)) throw new Error("The refreshed catalogue is invalid.");
await writeFile(temp, JSON.stringify(catalogue));
await rename(temp, target);
await monitorCandidate(catalogue, previous, new Date(stamp),
  [...sourceFailures].map(([source, reason]) => source + ": " + reason));
sourceTiming.phase("validationWriteMonitor");
console.log("Swim source timing " + JSON.stringify({...sourceTiming.summary(), bookingPrefetch: {queued:prefetched.size, consumed:prefetchedConsumed, settledAtFirstUse:prefetchedSettled}}));
console.log("Published " + facilities.length + " facilities, " + freshHours + " with opening-hours sources checked this run, "
  + registered.length + " registered venues, " + sourceFailures.size + " source failures and "
  + facilities.filter(facility => facility.classes).length + " class timetables");

if (process.env.GITHUB_STEP_SUMMARY) {
  const summary = [
    "### Swimming pool catalogue refresh",
    "",
    `- Facilities published: ${facilities.length}`,
    `- Facilities with opening-hours sources checked: ${freshHours}`,
    `- Sources that could not be refreshed: ${sourceFailures.size}`,
    "",
  ];
  if (sourceFailures.size) {
    console.log(`::warning title=Partial catalogue refresh::Some sources could not be refreshed. See the run summary for details.`);
    const escape = value => sourceDiagnostic(value)
      .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("`", "&#96;");
    summary.push("The refresh continued and reused previously verified data where available.", "",
      "<details><summary>Sources that could not be refreshed</summary>", "");
    for (const [source, reason] of sourceFailures) {
      summary.push(`- <code>${escape(source)}</code> <code>${escape(reason)}</code>`);
    }
    summary.push("", "</details>", "");
  }
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join("\n") + "\n")
    .catch(error => console.warn("Could not write the refresh summary:", error.message));
}
