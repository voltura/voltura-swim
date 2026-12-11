// Audit published scope and freshness, optionally running the real Danish
// collector in memory to check which sections it can verify.
import { readFile } from "node:fs/promises";
import { availability, fresh, hoursInPeriod, publicHoursFor } from "../src/availability.ts";
import { amenityKeys } from "../src/model.ts";
import { markets } from "../src/markets.ts";
import { validateMarketCatalogue } from "./market-catalogue.mjs";

const nordicMarkets = ["ax", "dk", "fi", "is", "no"];
const argumentsList = process.argv.slice(2);
const marketArgument = argumentsList.find(arg => arg.startsWith("--market="));
const codes = marketArgument ? [marketArgument.slice("--market=".length)] : nordicMarkets;
const live = process.argv.includes("--live");
const checkDanishSources = argumentsList.includes("--check-danish-sources");
const checkDanishFilters = argumentsList.includes("--check-danish-filters");
if (argumentsList.some(arg => !["--live", "--check-danish-sources", "--check-danish-filters", marketArgument].includes(arg)) ||
    codes.some(market => !nordicMarkets.includes(market)) || (checkDanishSources || checkDanishFilters) && codes.join() !== "dk") {
  throw new Error("Usage: node scripts/audit-nordic-hours.mjs [--live] [--market=dk [--check-danish-sources] [--check-danish-filters]]");
}
const now = new Date();
const readJson = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.json();
};
for (const market of codes) {
  try {
    let release, catalogue;
    if (live) {
      const base = `https://voltura.se/swim/data/${market}/`;
      const pointer = await readJson(base + "current.v1.json");
      if (!/^\d{8}T\d{9}Z$/u.test(pointer.release)) throw new Error("Invalid release pointer");
      release = pointer.release;
      catalogue = await readJson(base + "releases/" + release + "/catalog.v1.json");
      if (catalogue.generatedAt !== pointer.generatedAt) throw new Error("Catalogue does not match the pointer");
    } else {
      catalogue = JSON.parse(await readFile(new URL(`../public/pilots/${market}/catalog.v1.json`,import.meta.url),"utf8"));
    }
    validateMarketCatalogue(market,catalogue,true);
    if (checkDanishSources) {
      const { refreshNordicCatalogue } = await import("./prepare-nordic-catalogue.mjs");
      const checkedAt = now.toISOString();
      const sources = new Map(), diagnostics = [];
      const filterSources = new Map();
      const refreshed = await refreshNordicCatalogue(catalogue, {
        now, report: line => diagnostics.push(line),
        onDanishTimetableSource: (id, url) => sources.set(id, url),
        onDanishFilterSource: (id, attempt) => {
          if (!filterSources.has(id)) filterSources.set(id, []);
          filterSources.get(id).push(attempt);
        },
      });
      const counts = { refreshed: 0, sourceWithoutFreshSectionEvidence: 0, noRefreshSource: 0 };
      const sections = refreshed.facilities.flatMap(facility => facility.sections.map(section => {
        const attemptedSource = sources.get(section.id) ?? sources.get(facility.id);
        const result = section.sources.hours.checkedAt === checkedAt ||
          section.sources.status?.checkedAt === checkedAt ? "refreshed"
          : attemptedSource ? "sourceWithoutFreshSectionEvidence" : "noRefreshSource";
        counts[result]++;
        return { facility: facility.name, id: section.id, result, attemptedSource,
          lastHoursSource: section.sources.hours, website: section.website,
          bookingOnly: Boolean(section.reservationOnly), environment: section.environment,
          ...(section.closure && { closure: section.closure }) };
      }));
      const filterAudit = checkDanishFilters ?
        (await import("./danish-filter-audit.mjs")).auditDanishFilters(refreshed, now, checkedAt, filterSources) : undefined;
      console.log(JSON.stringify({ market, release, checkedAt, ...counts, sections, diagnostics, filterAudit }, null, 2));
      continue;
    }
    if (checkDanishFilters) {
      const { auditDanishFilters } = await import("./danish-filter-audit.mjs");
      console.log(JSON.stringify({ market, release, checkedAt: now.toISOString(), ...auditDanishFilters(catalogue, now) }, null, 2));
      continue;
    }
    const zone = markets[market].zone;
    const date = new Intl.DateTimeFormat("en-CA",{timeZone:zone}).format(now);
    const parts = new Intl.DateTimeFormat("en-GB",{timeZone:zone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);
    const minute = Number(parts.find(p=>p.type==="hour").value)*60 + Number(parts.find(p=>p.type==="minute").value);
    const counts = { total:0, freshRegularProgramme:0, staleRegularProgramme:0, noPublicProgramme:0, datedOnlyOrOutOfPeriod:0, closureNow:0, appUnconfirmed:0 };
    const metadata = { spa:0, poolLength:0, statedPoolCount:0, identifiedBasins:0, temperature:0, reservationOnly:0,
      bookingLink:0, memberSwimming:0, indoor:0, outdoor:0, mixed:0, facilitiesWithPhoto:0, facilitiesWithMultiplePhotos:0 };
    const amenityEvidence = Object.fromEntries(amenityKeys.map(key=>[key,{ yes:0, no:0, unknown:0 }]));
    const bySource = new Map();
    for (const venue of catalogue.facilities) {
      counts.total++;
      const any = criterion => venue.sections.some(criterion);
      if (any(s=>Boolean(s.spaSource))) metadata.spa++;
      if (any(s=>s.pools.some(p=>(p.swimLength ?? p.length)>0))) metadata.poolLength++;
      if (any(s=>s.poolCount>0)) metadata.statedPoolCount++;
      if (any(s=>s.pools.length>0)) metadata.identifiedBasins++;
      if (any(s=>s.pools.some(p=>p.temperatureSource || p.temperatureMinimumSource))) metadata.temperature++;
      if (any(s=>s.reservationOnly)) metadata.reservationOnly++;
      if (any(s=>s.booking.length>0)) metadata.bookingLink++;
      if (any(s=>s.memberSwimming)) metadata.memberSwimming++;
      const photoUrls = new Set(venue.sections.flatMap(s=>(s.photos ?? []).map(photo=>photo.url)));
      if (photoUrls.size > 0) metadata.facilitiesWithPhoto++;
      if (photoUrls.size > 1) metadata.facilitiesWithMultiplePhotos++;
      const indoor = any(s=>s.environment!=="outdoor"), outdoor = any(s=>s.environment!=="indoor");
      metadata[indoor && outdoor ? "mixed" : indoor ? "indoor" : "outdoor"]++;
      for (const key of amenityKeys) {
        const evidence = venue.sections.map(s=>s.amenities[key]);
        if (evidence.some(a=>a?.source?.checkedAt && a.available===true)) amenityEvidence[key].yes++;
        else if (evidence.every(a=>a?.source?.checkedAt && a.available===false)) amenityEvidence[key].no++;
        else amenityEvidence[key].unknown++;
      }
      const status = availability(venue,now,true,venue.sections,{date,minute,localToday:date});
      if (status.kind === "unconfirmed") counts.appUnconfirmed++;
      const regular = venue.sections.flatMap(section => section.reservationOnly ? [] :
        section.hours.filter(g => g.kind === "swim" && g.week.some(d => d?.some(w=>!w.restricted))).map(g=>({section,g})));
      const inPeriod = regular.filter(({g})=>hoursInPeriod(g,date));
      const closure = venue.sections.length && venue.sections.every(s => s.closure &&
        (!s.closure.from || s.closure.from <= date) && (!s.closure.to || s.closure.to >= date) &&
        ["hours","status","directory","details"].some(k=>s.sources[k]?.url===s.closure.url && fresh(s.sources[k],now)));
      if (closure) counts.closureNow++;
      else if (inPeriod.some(({section,g})=>fresh(section.sources.hours,now) && fresh(g.source,now))) counts.freshRegularProgramme++;
      else if (inPeriod.length) counts.staleRegularProgramme++;
      else {
        const dated = venue.sections.some(s=>s.exceptions.some(e=>(!e.kind||e.kind==="swim") && e.to>=date)
          || s.hours.some(g=>g.kind==="swim" && publicHoursFor(s,g,date)!==null));
        if (regular.length || dated) counts.datedOnlyOrOutOfPeriod++;
        else counts.noPublicProgramme++;
        const host = new URL(venue.sections[0].sources.hours.url).hostname.replace(/^www\./u,"");
        const group = bySource.get(host) ?? [];
        group.push(venue.id);
        bySource.set(host,group);
      }
    }
    const nextSourceBatches = [...bySource].sort((a,b)=>b[1].length-a[1].length || a[0].localeCompare(b[0])).slice(0,8)
      .map(([host,ids])=>({host,count:ids.length,examples:ids.slice(0,3)}));
    console.log(JSON.stringify({market,release,checkedAt:now.toISOString(),...counts,metadata,amenityEvidence,nextSourceBatches}));
  } catch (error) {
    console.error(`${market}: ${error.message}`);
    process.exitCode = 1;
  }
}
