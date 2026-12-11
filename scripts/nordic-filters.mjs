import { validateMarketCatalogue } from "./market-catalogue.mjs";
import { applyFunenVisitorFilters, funenVisitorFilterSource } from "./funen-visitor-facts.mjs";
import { applyCopenhagenPoolFilters, copenhagenPoolFilterSource } from "./copenhagen-pool-filters.mjs";
import { aarhusPoolFilterSource, applyAarhusPoolFilters } from "./aarhus-pool-filters.mjs";
import { applyFinnishPoolFilters, finnishPoolFilterSource } from "./finnish-pool-filters.mjs";
import { applyMunicipalPoolAccess, applyMunicipalPoolFilters, municipalPoolFilterSource } from "./danish-municipal-pool-filters.mjs";
import { applyDanishSpaFilters, danishSpaFilterSource } from "./danish-spa-filters.mjs";
import { fetchNordicSource, tryNordicSource } from "./nordic-source-resilience.mjs";

// Filter pages have independent evidence and may succeed even when a timetable fails.
export async function refreshNordicFilters({ candidate, facility, index, checkedAt, plan, canStartSource,
  sharedDownload, ordinaryDownload, requiredPage, fetchImpl, finnishFailures, danishFailures, report, onDanishFilterSource }) {
  const { market } = candidate;
  const section = facility.sections[0];
  const copenhagenFilters = copenhagenPoolFilterSource(market, facility, section);
  const aarhusFilters = aarhusPoolFilterSource(market, facility, section);
  const finnishFilters = finnishPoolFilterSource(market, facility, section);
  const municipalFilters = municipalPoolFilterSource(market, facility, section);
  const spaFilters = danishSpaFilterSource(market, facility, section);
  const filterUrl = copenhagenFilters?.url ?? aarhusFilters?.url ?? finnishFilters?.url ?? municipalFilters?.url ?? spaFilters?.url ??
    funenVisitorFilterSource(market, facility, section);
  const filterSources = filterUrl ? [{ url: filterUrl }] : [];
  if (municipalFilters?.access) filterSources.push({ url: municipalFilters.access.url, access: municipalFilters.access });
  for (const { url: factsUrl, access } of filterSources) {
    if (plan) {
      const descriptor = finnishFilters || aarhusFilters;
      const keys = access ? ["accessible"] : descriptor && Object.keys({ ...descriptor.amenities, ...descriptor.absent });
      plan(section.id, "filters", finnishFilters ? "finnishPoolFilters" : "danishFilters", factsUrl, keys);
      continue;
    }
    if (!canStartSource()) return false;
    const verified = await tryNordicSource(`${facility.name} · filters · ${factsUrl}`, async () => {
      const draft = structuredClone(facility);
      const html = await sharedDownload(factsUrl, (municipalFilters || spaFilters) && ordinaryDownload
        ? url => fetchNordicSource(url, { fetchImpl, retries: 0 })
        : requiredPage);
      if (access) applyMunicipalPoolAccess(access, draft.sections[0], html, checkedAt);
      else if (copenhagenFilters) applyCopenhagenPoolFilters(copenhagenFilters, draft.sections[0], html, checkedAt);
      else if (aarhusFilters) applyAarhusPoolFilters(aarhusFilters, draft.sections[0], html, checkedAt);
      else if (finnishFilters) applyFinnishPoolFilters(finnishFilters, draft.sections[0], html, checkedAt);
      else if (municipalFilters) applyMunicipalPoolFilters(municipalFilters, draft.sections[0], html, checkedAt);
      else if (spaFilters) applyDanishSpaFilters(spaFilters, draft.sections[0], html, checkedAt);
      else applyFunenVisitorFilters(draft, draft.sections[0], html, { url: factsUrl, checkedAt });
      validateMarketCatalogue(market, { ...candidate, cardThumbnails: undefined, facilities: [draft] });
      return draft;
    }, finnishFilters ? finnishFailures : danishFailures, report);
    if (!finnishFilters) onDanishFilterSource(section.id, { url: factsUrl, parsed: Boolean(verified) });
    if (verified) {
      Object.assign(section, structuredClone(verified.sections[0]));
      if (verified.babysim) facility.babysim = verified.babysim;
      candidate.facilities[index] = verified;
      candidate.generatedAt = checkedAt;
    }
  }
  return true;
}
