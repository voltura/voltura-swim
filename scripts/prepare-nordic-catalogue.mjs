import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateMarketCatalogue } from "./market-catalogue.mjs";
import { godby, godbyExceptions, parseGodby } from "./godby-pool.mjs";
import { mariebad, mariebadExceptions, parseMariebad } from "./mariebad.mjs";
import { parseOsloPool } from "./oslo-pool.mjs";
import { kaiHoursUrl, kaiPoolId, kaiStatusUrl, parseCopenhagenPool, parseKaiPool } from "./copenhagen-pool.mjs";
import { parseOdensePool } from "./odense-pool.mjs";
import { aarhusHoursUrl, bergenHoursUrl, isBergenPool, parseAarhusPool, parseBergenPool,
  parseStavangerPool, stavangerHoursUrl } from "./nordic-public-hours.mjs";
import { finnishCityPoolUrl, hafnarfjordurPoolUrl, isReykjavikPool, kopavogurHoursUrl, ouluDirectoryUrl, ouluPoolUrl,
  parseFinnishCityPool, parseHafnarfjordurPool, parseKopavogurPool, parseOuluPool, parseReykjavikPool,
  reykjavikHoursUrl } from "./finnish-icelandic-pool-hours.mjs";
import { fetchSourceResponse, readSourceResponse, sourceDiagnostic } from "./source-response.mjs";
import { applyReviewedPhotos } from "./reviewed-photos.mjs";
import { norwegianPools } from "./norwegian-municipal-pool-hours.mjs";
import { isBrowserFallbackError, norwegianBrowserSource } from "./norwegian-browser-source.mjs";
import { icelandPools } from "./iceland-pool-hours-registry.mjs";
import { danishPools } from "./danish-pool-hours-registry.mjs";
import { finnishPools } from "./finnish-pool-hours-registry.mjs";
import { assertNordicCoverage, fetchNordicSource, tryNordicSource } from "./nordic-source-resilience.mjs";

async function sourceHtml(url) {
  const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(15000), headers: { accept: "text/html" } });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  return readSourceResponse(response, "html");
}

// KAI has pool-specific exceptions. Ørestad and the outdoor pools have separate formats.
const copenhagenPools = new Set([
  "dk-bellahoej-svoemmestadion", "dk-emdrup-bad", "dk-frankrigsgade", "dk-hilleroedgade",
  "dk-sundby-bad", "dk-valby", "dk-vesterbro", "dk-oebro-hallen", "dk-tingbjerg",
]);

const newerSource = (review, active) => {
  const reviewedAt = Date.parse(review?.checkedAt ?? "");
  const activeAt = Date.parse(active?.checkedAt ?? "");
  return Number.isFinite(reviewedAt) && (!Number.isFinite(activeAt) || activeAt < reviewedAt);
};

function addReviewedVenues(candidate, seed) {
  const active = new Map(candidate.facilities.map(facility => [facility.id, facility]));
  const additions = seed.facilities.filter(facility => !active.has(facility.id));
  if (!additions.length) return false;
  const reviewedExisting = seed.facilities.filter(facility => active.has(facility.id));
  if (reviewedExisting.length !== active.size || reviewedExisting.some(reviewed => {
    const facility = active.get(reviewed.id);
    return reviewed.municipalityCode !== facility.municipalityCode ||
      reviewed.sections.length !== facility.sections.length ||
      facility.sections.some(section => !reviewed.sections.some(entry => entry.id === section.id));
  })) throw new Error("Changes to existing Nordic venue identities or sections require a reseed");
  validateMarketCatalogue(candidate.market, seed, true);
  candidate.facilities.push(...additions);
  candidate.coverage = seed.coverage;
  return true;
}

function applyReviewedSections(candidate, seed) {
  const sections = new Map(seed.facilities.flatMap(facility => facility.sections.map(section => [section.id, section])));
  let changed = false;
  for (const facility of candidate.facilities) for (const section of facility.sections) {
    const reviewed = sections.get(section.id);
    if (reviewed?.hours?.length && newerSource(reviewed.sources?.hours, section.sources?.hours)) {
      Object.assign(section, {
        website: reviewed.website,
        hours: reviewed.hours,
        holidays: reviewed.holidays,
        exceptions: reviewed.exceptions,
        visit: reviewed.visit ?? section.visit,
        sources: { ...section.sources, hours: reviewed.sources.hours },
      });
      changed = true;
    }
    if (reviewed && newerSource(reviewed.sources?.poolMeasurements, section.sources?.poolMeasurements)) {
      section.pools = reviewed.pools;
      section.sources = { ...section.sources, poolMeasurements: reviewed.sources.poolMeasurements };
      changed = true;
    }
    for (const [key, amenity] of Object.entries(reviewed?.amenities ?? {})) {
      if (!newerSource(amenity.source, section.amenities?.[key]?.source)) continue;
      section.amenities = { ...section.amenities, [key]: amenity };
      changed = true;
    }
  }
  return changed;
}

export async function refreshNordicCatalogue(snapshot, { download = sourceHtml, now = new Date(), report = console.warn,
  reviewedSeed, fetchImpl = globalThis.fetch,
  norwegianBrowser = norwegianBrowserSource } = {}) {
  validateMarketCatalogue(snapshot.market, snapshot);
  const candidate = structuredClone(snapshot);
  const checkedAt = now.toISOString();
  if (reviewedSeed) {
    validateMarketCatalogue(snapshot.market, reviewedSeed);
    const added = addReviewedVenues(candidate, reviewedSeed);
    if (applyReviewedSections(candidate, reviewedSeed) || added) candidate.generatedAt = checkedAt;
  }
  // Norwegian wired venues (norwegianPools): refreshed vs failed counts for
  // the 75% coverage guard below. Baseline is the wired venues present in
  // this run; 0 outside Norway, so the guard is a no-op for other markets.
  const norwegianBaseline = snapshot.market === "no"
    ? candidate.facilities.filter(facility => norwegianPools.some(entry => entry.id === facility.id)).length : 0;
  let norwegianRefreshed = 0;
  let norwegianFailed = 0;
  const norwegianFailures = new Map();
  // Icelandic wired venues (icelandPools): same 75% coverage guard as
  // Norway. Baseline is the wired venues present in this run; 0 outside
  // Iceland, so the guard is a no-op for other markets. The 3
  // Hafnarfjörður venues in the registry refresh via the pre-existing
  // hafnarfjordur handler (see the Iceland branch), so they count in
  // the baseline but not in the refreshed/failed tallies below — the
  // guard is slightly conservative for Iceland, never looser.
  const icelandBaseline = snapshot.market === "is"
    ? candidate.facilities.filter(facility => icelandPools.some(entry => entry.id === facility.id)).length : 0;
  let icelandRefreshed = 0;
  let icelandFailed = 0;
  const icelandFailures = new Map();
  // Danish wired venues (danishPools): same 75% coverage guard as
  // Norway/Iceland. Baseline is the wired venues present in this run; 0
  // outside Denmark, so the guard is a no-op for other markets.
  const danishBaseline = snapshot.market === "dk"
    ? candidate.facilities.filter(facility => danishPools.some(entry => entry.id === facility.id)).length : 0;
  let danishRefreshed = 0;
  let danishFailed = 0;
  const danishFailures = new Map();
  // Finnish wired venues (finnishPools): same 75% coverage guard as
  // Norway/Iceland/Denmark. Baseline is the wired venues present in this
  // run; 0 outside Finland, so the guard is a no-op for other markets.
  // The pre-existing Finnish-city and Oulu branches run first for their
  // venues and are not in the registry, so no venue is refreshed twice.
  const finnishBaseline = snapshot.market === "fi"
    ? candidate.facilities.filter(facility => finnishPools.some(entry => entry.id === facility.id)).length : 0;
  let finnishRefreshed = 0;
  let finnishFailed = 0;
  const finnishFailures = new Map();
  let bergenPage;
  const sharedPages = new Map();
  const sharedDownload = url => {
    if (!sharedPages.has(url)) sharedPages.set(url, download(url));
    return sharedPages.get(url);
  };
  for (const facility of candidate.facilities) {
    const section = facility.sections[0];
    const finnishCity = snapshot.market === "fi" && finnishCityPoolUrl(facility.id);
    const oulu = snapshot.market === "fi" && ouluPoolUrl(facility.id);
    const reykjavik = snapshot.market === "is" && isReykjavikPool(facility.id);
    const kopavogur = snapshot.market === "is" && kopavogurHoursUrl(facility.id);
    const hafnarfjordur = snapshot.market === "is" && hafnarfjordurPoolUrl(facility.id);
    const bergen = snapshot.market === "no" && isBergenPool(facility.id) && section.website === bergenHoursUrl;
    const stavanger = snapshot.market === "no" && stavangerHoursUrl(facility.id);
    const aarhus = snapshot.market === "dk" && aarhusHoursUrl(facility.id);
    const oslo = snapshot.market === "no" && /^https:\/\/www\.oslo\.kommune\.no\/natur-kultur-og-fritid\/svommehaller-i-oslo\/[a-z0-9-]+\/$/u.test(section.website);
    const kai = snapshot.market === "dk" && facility.id === kaiPoolId;
    const copenhagen = snapshot.market === "dk" && copenhagenPools.has(facility.id)
      && /^https:\/\/svoemkbh\.kk\.dk\/(?:swimming-facilities\/swimming-centres|svoemmeanlaeg\/svoemmehaller)\/[a-z-]+$/u.test(section.website);
    const odense = snapshot.market === "dk" && facility.municipalityCode === "461"
      && /^https:\/\/odense-idraetspark\.dk\/aabningstider-og-info\/svoemmehallen-(?:bolbro|hoejme|klosterbakken|universitetet)$/u.test(section.website);
    const mariehamn = facility.id === "ax-mariebad" && section.website === mariebad;
    const finstrom = facility.id === "ax-alands-idrottscenter" && section.website === godby;
    const norwegian = snapshot.market === "no" ? norwegianPools.find(entry => entry.id === facility.id) : undefined;
    const iceland = snapshot.market === "is" ? icelandPools.find(entry => entry.id === facility.id) : undefined;
    const danish = snapshot.market === "dk" ? danishPools.find(entry => entry.id === facility.id) : undefined;
    const finnish = snapshot.market === "fi" ? finnishPools.find(entry => entry.id === facility.id) : undefined;
    const shared = reykjavik ? reykjavikHoursUrl : "";
    if (!shared && !finnishCity && !oulu && !kopavogur && !hafnarfjordur && !bergen && !stavanger && !aarhus && !oslo && !kai && !copenhagen && !odense && !mariehamn && !finstrom && !norwegian && !iceland && !danish && !finnish) continue;
    const url = norwegian ? norwegian.url(facility.id) : iceland ? iceland.url : danish ? danish.url : finnish ? finnish.url : kai ? kaiHoursUrl : shared || finnishCity || oulu || kopavogur || hafnarfjordur || aarhus || stavanger || section.website;
    const supplementaryUrl = kai ? kaiStatusUrl : oulu ? ouluDirectoryUrl(facility.id) : mariehamn ? mariebadExceptions : finstrom ? godbyExceptions : undefined;
    const source = { url, checkedAt };
    let norwegianRefreshFailed = false;
    let icelandRefreshFailed = false;
    let danishRefreshFailed = false;
    let finnishRefreshFailed = false;
    try {
      if (kai) {
        const [regular, status] = await Promise.all([download(url), download(supplementaryUrl)]);
        for (const { section: pool, hours, exceptions } of parseKaiPool(regular, status, source, facility.sections)) {
          Object.assign(pool, { hours, exceptions, sources: { ...pool.sources, hours: source } });
        }
      } else if (oulu) {
        const [html, directory] = await Promise.all([download(url), download(supplementaryUrl)]);
        const { hours, exceptions } = parseOuluPool(html, source, directory);
        Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source } });
      } else if (shared || finnishCity || kopavogur || hafnarfjordur) {
        const html = await (shared ? sharedDownload(url) : download(url));
        const parse = reykjavik ? parseReykjavikPool : finnishCity ? parseFinnishCityPool
          : hafnarfjordur ? parseHafnarfjordurPool : parseKopavogurPool;
        const { hours, exceptions } = parse(html, source, facility.id);
        Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source } });
      } else if (bergen || stavanger || aarhus) {
        const html = await (bergen ? bergenPage ??= download(url) : download(url));
        const { hours, exceptions } = bergen ? parseBergenPool(html, source, facility.id)
          : aarhus ? parseAarhusPool(html, source, facility.id)
          : { hours: parseStavangerPool(html, source, facility.id), exceptions: [] };
        Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source } });
      } else if (norwegian) {
        // Wired Norwegian municipal pools: resilient fetch (16 s timeout,
        // retries honouring Retry-After) with per-venue isolation. A failed
        // fetch or a throwing parser logs, counts as failed, and keeps the
        // prior section verbatim — it never stops the batch or wipes
        // last-good hours. Exceptions-only parsers (Kippermoen, Risenga,
        // Holmen: hours []) keep the venue's ordinary hours and publish
        // only their dated exceptions.
        //
        // Browser-flagged venues (the 5 JavaScript-only pools,
        // `browser: true` in the registry) publish their hours only
        // after JavaScript runs, so a plain fetch returns a shell with
        // no timetable and the parse above throws. On such a failure
        // the page is rendered once in headless Chromium and the same
        // strict parser runs on the rendered DOM — changed hours throw
        // there too, so the venue still fails closed. Edition-expiry
        // errors never fall back: the next edition needs a review, not
        // a re-render. A browser failure throws into the same
        // per-venue isolation as any other failure.
        const parsed = await tryNordicSource(`${facility.name} · ${url}`, async () => {
          try {
            const html = await fetchNordicSource(url, { fetchImpl });
            return norwegian.parse(html, source, facility.id);
          } catch (error) {
            if (!norwegian.browser || !isBrowserFallbackError(error)) throw error;
            const rendered = await norwegianBrowser(url, "text", "GET");
            if (rendered === undefined) throw error;
            return norwegian.parse(rendered, source, facility.id);
          }
        }, norwegianFailures, report);
        if (parsed === undefined) {
          norwegianFailed += 1;
          norwegianRefreshFailed = true;
        } else if (parsed.hours.length === 0) {
          Object.assign(section, { exceptions: parsed.exceptions ?? [], sources: { ...section.sources, hours: source } });
          norwegianRefreshed += 1;
        } else {
          Object.assign(section, { hours: parsed.hours, exceptions: parsed.exceptions ?? [], sources: { ...section.sources, hours: source } });
          norwegianRefreshed += 1;
        }
      } else if (iceland) {
        // Wired Icelandic pools: resilient fetch (16 s timeout, retries
        // honouring Retry-After) with per-venue isolation. A failed fetch
        // or a throwing parser logs, counts as failed, and keeps the prior
        // section verbatim — it never stops the batch or wipes last-good
        // hours. Entries with extraUrl (Garðabær hub, Laugaskarð xlsx)
        // fetch it inside the SAME per-venue try/catch and pass it as the
        // 4th parse argument; either fetch failing fails the venue.
        // Exceptions-only results (hours []) keep the venue's ordinary
        // hours and publish only their dated exceptions, as in Norway.
        // The 3 Hafnarfjörður venues never reach this branch: the
        // pre-existing hafnarfjordur handler above runs first for them.
        const parsed = await tryNordicSource(`${facility.name} · ${url}`, async () => {
          const html = await fetchNordicSource(url, { fetchImpl });
          const extraHtml = iceland.extraUrl ? await fetchNordicSource(iceland.extraUrl, { fetchImpl }) : undefined;
          return iceland.parse(html, source, facility.id, extraHtml);
        }, icelandFailures, report);
        if (parsed === undefined) {
          icelandFailed += 1;
          icelandRefreshFailed = true;
        } else if (parsed.hours.length === 0) {
          Object.assign(section, { exceptions: parsed.exceptions ?? [], sources: { ...section.sources, hours: source } });
          icelandRefreshed += 1;
        } else {
          Object.assign(section, { hours: parsed.hours, exceptions: parsed.exceptions ?? [], sources: { ...section.sources, hours: source } });
          icelandRefreshed += 1;
        }
      } else if (danish) {
        // Wired Danish pools: resilient fetch (16 s timeout, retries
        // honouring Retry-After) with per-venue isolation. A failed fetch
        // or a throwing parser logs, counts as failed, and keeps the prior
        // section verbatim — it never stops the batch or wipes last-good
        // hours. Exceptions-only results (hours []) keep the venue's
        // ordinary hours and publish only their dated exceptions, as in
        // Norway/Iceland. Sønderborg returns two windows (Wednesday
        // gains morning swim 1 Jan 2027); they are assigned wholesale.
        // The pre-existing Aarhus / Copenhagen / Odense branches above
        // run first for their venues, so no venue is refreshed twice.
        const parsed = await tryNordicSource(`${facility.name} · ${url}`, async () => {
          const html = await fetchNordicSource(url, { fetchImpl });
          return danish.parse(html, source, facility.id);
        }, danishFailures, report);
        if (parsed === undefined) {
          danishFailed += 1;
          danishRefreshFailed = true;
        } else if (parsed.hours.length === 0) {
          Object.assign(section, { exceptions: parsed.exceptions ?? [], sources: { ...section.sources, hours: source } });
          danishRefreshed += 1;
        } else {
          Object.assign(section, { hours: parsed.hours, exceptions: parsed.exceptions ?? [], sources: { ...section.sources, hours: source } });
          danishRefreshed += 1;
        }
      } else if (finnish) {
        // Wired Finnish pools: resilient fetch (16 s timeout, retries
        // honouring Retry-After) with per-venue isolation. A failed fetch
        // or a throwing parser logs, counts as failed, and keeps the prior
        // section verbatim — it never stops the batch or wipes last-good
        // hours. Entries with extraUrl (the three Kouvola halls share
        // the exceptions table; the two Äänekoski halls share the news
        // page) fetch it inside the SAME per-venue try/catch and pass it
        // as the 4th parse argument; either fetch failing fails the venue.
        // Exceptions-only results (hours []) keep the venue's ordinary
        // hours and publish only their dated exceptions, as in
        // Norway/Iceland/Denmark. The pre-existing Finnish-city and Oulu
        // branches above run first for their venues, so no venue is
        // refreshed twice.
        const parsed = await tryNordicSource(`${facility.name} · ${url}`, async () => {
          const html = await fetchNordicSource(url, { fetchImpl });
          const extraHtml = finnish.extraUrl ? await fetchNordicSource(finnish.extraUrl, { fetchImpl }) : undefined;
          return finnish.parse(html, source, facility.id, extraHtml);
        }, finnishFailures, report);
        if (parsed === undefined) {
          finnishFailed += 1;
          finnishRefreshFailed = true;
        } else if (parsed.hours.length === 0) {
          Object.assign(section, { exceptions: parsed.exceptions ?? [], sources: { ...section.sources, hours: source } });
          finnishRefreshed += 1;
        } else {
          Object.assign(section, { hours: parsed.hours, exceptions: parsed.exceptions ?? [], sources: { ...section.sources, hours: source } });
          finnishRefreshed += 1;
        }
      } else if (mariehamn) {
        const [regular, holidays] = await Promise.all([download(mariebad), download(mariebadExceptions)]);
        const { hours, exceptions, notices } = parseMariebad(regular, holidays, checkedAt);
        Object.assign(section, { hours, exceptions, notices, sources: { ...section.sources, hours: source, status: source } });
      } else if (finstrom) {
        const [regular, holidays] = await Promise.all([download(godby), download(godbyExceptions)]);
        const { sources, ...schedule } = parseGodby(regular, holidays, checkedAt);
        Object.assign(section, schedule, { sources: { ...section.sources, ...sources } });
      } else if (copenhagen || odense) {
        const hours = (copenhagen ? parseCopenhagenPool : parseOdensePool)(await download(url), source);
        Object.assign(section, { hours, sources: { ...section.sources, hours: source } });
      } else {
        const hours = parseOsloPool(await download(url), source);
        const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" }).format(now);
        if (!hours.some(window => window.validFrom <= today && today <= window.validTo)) throw new Error("No Oslo timetable covers today");
        Object.assign(section, { hours, sources: { ...section.sources, hours: source } });
      }
      // A failed Norwegian, Icelandic, Danish or Finnish refresh must not stamp
      // the candidate as changed: the venue kept its prior section verbatim.
      if (!norwegianRefreshFailed && !icelandRefreshFailed && !danishRefreshFailed && !finnishRefreshFailed) candidate.generatedAt = checkedAt;
    } catch (error) {
      report(`${facility.name} · ${url}${supplementaryUrl ? " · " + supplementaryUrl : ""} · ${sourceDiagnostic(error.message)}`);
    }
  }
  // Sweden-compatible coverage guard for the wired Norwegian, Icelandic,
  // Danish and Finnish venues: if any failed and fewer than 75% refreshed,
  // refuse to publish — the last deployed catalogue stays live instead of
  // a mostly-stale one.
  assertNordicCoverage(norwegianRefreshed, norwegianFailed, norwegianBaseline);
  assertNordicCoverage(icelandRefreshed, icelandFailed, icelandBaseline);
  assertNordicCoverage(danishRefreshed, danishFailed, danishBaseline);
  assertNordicCoverage(finnishRefreshed, finnishFailed, finnishBaseline);
  if (applyReviewedPhotos(candidate.facilities)) candidate.generatedAt = checkedAt;
  validateMarketCatalogue(candidate.market, candidate);
  return candidate;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) throw new Error("Usage: node scripts/prepare-nordic-catalogue.mjs <catalogue.json> <new-candidate-directory>");
  const snapshot = JSON.parse(await readFile(input, "utf8"));
  validateMarketCatalogue(snapshot.market, snapshot);
  const reviewedSeed = JSON.parse(await readFile(new URL(`../public/pilots/${snapshot.market}/catalog.v1.json`, import.meta.url), "utf8"));
  const candidate = await refreshNordicCatalogue(snapshot, { reviewedSeed });
  const index = { version: 1, generatedAt: candidate.generatedAt, ids: candidate.facilities.map(({ id }) => id).sort() };
  const directory = resolve(output);
  await mkdir(directory);
  await Promise.all([
    writeFile(resolve(directory, "catalog.v1.json"), JSON.stringify(candidate) + "\n", { flag: "wx" }),
    writeFile(resolve(directory, "facility-ids.v1.json"), JSON.stringify(index) + "\n", { flag: "wx" }),
  ]);
}
