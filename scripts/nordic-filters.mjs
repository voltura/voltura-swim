import { mariebadDocuments, verifyMariebadDocument } from "./aland-mariebad-documents.mjs";
import { fetchFinnishPage } from "./fi-browser-source.mjs";
import { validateMarketCatalogue } from "./market-catalogue.mjs";
import { spaFilterSources, applySpaFilters } from "./fi-spa-filters.mjs";
import { amenityPages, applyAmenityPage } from "./nordic-amenity-pages.mjs";
import { applyFunenVisitorFilters, funenVisitorFilterSource } from "./funen-visitor-facts.mjs";
import { applyCopenhagenPoolFilters, copenhagenPoolFilterSource } from "./copenhagen-pool-filters.mjs";
import { aarhusPoolFilterSource, applyAarhusPoolFilters } from "./aarhus-pool-filters.mjs";
import { applyFinnishPoolFilters, finnishPoolFilterSource, finnishPoolFilterSources } from "./finnish-pool-filters.mjs";
import { applyMunicipalPoolAccess, applyMunicipalPoolFilters, municipalPoolFilterSource } from "./danish-municipal-pool-filters.mjs";
import { applyDanishSpaFilters, danishSpaFilterSource } from "./danish-spa-filters.mjs";
import { fetchNordicSource, tryNordicSource } from "./nordic-source-resilience.mjs";

// Filter pages have independent evidence and may succeed even when a timetable fails.
export async function refreshNordicFilters({ candidate, facility, index, checkedAt, plan, canStartSource,
  sharedDownload, ordinaryDownload, requiredPage, fetchImpl, finnishFailures, danishFailures, norwegianFailures, icelandFailures, report, onDanishFilterSource }) {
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
  for (const page of finnishPoolFilterSources(market, facility, section)) {
    filterSources.push({ url: page.url, page, apply: applyFinnishPoolFilters, adapter: "finnishPoolFilters" });
  }
  if (municipalFilters?.access) filterSources.push({ url: municipalFilters.access.url, access: municipalFilters.access });
  for (const page of amenityPages(market,facility)) {
    filterSources.push({ url: page.url, page: market === "ax" ? { ...page, verifyProof: true } : page,
      apply: applyAmenityPage, adapter: "amenityPage" });
  }
  for (const document of mariebadDocuments(market, facility)) {
    filterSources.push({ url: document.url, document, adapter: "mariebadDocument" });
  }
  for (const page of spaFilterSources(market, facility)) {
    filterSources.push({url:page.url, page, apply:applySpaFilters, adapter:"finnishSpaFilters"});
  }
  const failures = {no:norwegianFailures,is:icelandFailures,fi:finnishFailures,dk:danishFailures}[market];
  for (const { url: factsUrl, access, page, apply, adapter, document } of filterSources) {
    if (plan) {
      const descriptor = finnishFilters || aarhusFilters;
      const keys = document ? [document.key] : access ? ["accessible"] : page?.keys ?? municipalFilters?.keys ??
        (descriptor && Object.keys({ ...descriptor.amenities, ...descriptor.absent }));
      plan(page?.sectionId ?? section.id, "filters", adapter ?? (finnishFilters ? "finnishPoolFilters" : "danishFilters"), factsUrl, keys);
      continue;
    }
    if (!canStartSource()) return false;
    if (document) {
      if (ordinaryDownload) {
        await tryNordicSource(facility.name + " · filters · " + factsUrl, async () => {
          await verifyMariebadDocument(document, fetchImpl);
          return true;
        }, failures, report);
      }
      continue;
    }
    const verified = await tryNordicSource(`${facility.name} · filters · ${factsUrl}`, async () => {
      const draft = structuredClone(facility);
      const html = await sharedDownload(factsUrl, (page || finnishFilters || municipalFilters || spaFilters) && ordinaryDownload
        ? url => (market === "fi" ? fetchFinnishPage : fetchNordicSource)(url, { fetchImpl, retries: 0 })
        : requiredPage);
      if (page) apply(page, draft.sections.find(s => s.id === page.sectionId), html, checkedAt);
      else if (access) applyMunicipalPoolAccess(access, draft.sections[0], html, checkedAt);
      else if (copenhagenFilters) applyCopenhagenPoolFilters(copenhagenFilters, draft.sections[0], html, checkedAt);
      else if (aarhusFilters) applyAarhusPoolFilters(aarhusFilters, draft.sections[0], html, checkedAt);
      else if (finnishFilters) applyFinnishPoolFilters(finnishFilters, draft.sections[0], html, checkedAt);
      else if (municipalFilters) applyMunicipalPoolFilters(municipalFilters, draft.sections[0], html, checkedAt);
      else if (spaFilters) applyDanishSpaFilters(spaFilters, draft.sections[0], html, checkedAt);
      else applyFunenVisitorFilters(draft, draft.sections[0], html, { url: factsUrl, checkedAt });
      validateMarketCatalogue(market, { ...candidate, cardThumbnails: undefined, facilities: [draft] });
      return draft;
    }, failures, report);
    if (market === "dk") onDanishFilterSource(section.id, { url: factsUrl, parsed: Boolean(verified) });
    if (verified) {
      verified.sections.forEach((updated,i) => Object.assign(facility.sections[i], structuredClone(updated)));
      if (verified.babysim) facility.babysim = verified.babysim;
      candidate.facilities[index] = verified;
      candidate.generatedAt = checkedAt;
    }
  }
  return true;
}
