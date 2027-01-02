import { fetchHustadvikaExact, hustadvikaSources } from "./norwegian-hustadvika-pool-hours.mjs";
import { vordingborgTicketPage, applyVordingborgTicket } from "./danish-vordingborg-ticket.mjs";
import { slagelsePricePage, applySlagelsePrice } from "./danish-slagelse-source.mjs";
import { createUunisaunaReader } from "./fi-uunisauna-tickets.mjs";
import { puikkariFilterReader } from "./puikkari-source.mjs";
import { fetchNorwegianArticle } from "./nordic-html-source.mjs";
import { fetchIcelandicArticle } from "./blue-lagoon-articles.mjs";
import { oppkokTicketPages, applyOppkokTicket } from "./oppkok-tickets.mjs";
import { danishAdmissionPage, applyDanishAdmissionPage } from "./danish-admission-pages.mjs";
import { danishTicketPoster, applyDanishTicketPoster } from "./danish-ticket-poster.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "./fi-ticket-documents.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "./fi-ticket-pages.mjs";
import { finnishAdmissionAttemptKey } from "./fi-admission-recovery.mjs";
import { mariebadTariffPage, applyMariebadTariff, mariebadRelaxTariffPage, applyMariebadRelaxTariff } from "./aland-mariebad-tariff.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "./fi-visitor-pages.mjs";
import { lipasPage, applyLipasPage } from "./lipas-filters.mjs";
import { applyNordicReviewedArticle, nordicReviewedArticles } from "./nordic-reviewed-articles.mjs";
import { mariebadDocuments, verifyMariebadDocument } from "./aland-mariebad-documents.mjs";
import { fetchFinnishAdmissionRecoveryPage, fetchFinnishPage } from "./fi-browser-source.mjs";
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
export async function refreshNordicFilters({ independentOnly = false, candidate, facility, index, checkedAt, plan, canStartSource,
  sharedDownload, ordinaryDownload, requiredPage, fetchImpl, finnishFailures, danishFailures, norwegianFailures, icelandFailures, report, onDanishFilterSource,
  recoveryPages, recoveryAttempted, finnishPageReader=fetchFinnishPage }) {
  const { market } = candidate;
  let articleReader = recoveryPages ? fetchFinnishAdmissionRecoveryPage : ({ fi: finnishPageReader, is: fetchIcelandicArticle, no: fetchNorwegianArticle }[market] ?? fetchNordicSource);
  const section = facility.sections[0];
  const copenhagenFilters = copenhagenPoolFilterSource(market, facility, section);
  const aarhusFilters = aarhusPoolFilterSource(market, facility, section);
  const finnishFilters = finnishPoolFilterSource(market, facility, section);
  const municipalFilters = municipalPoolFilterSource(market, facility, section);
  const spaFilters = danishSpaFilterSource(market, facility, section);
  const filterUrl = copenhagenFilters?.url ?? aarhusFilters?.url ?? finnishFilters?.url ?? municipalFilters?.url ?? spaFilters?.url ??
    funenVisitorFilterSource(market, facility, section);
  // Recovery uses only the exact selected ticket pages. The normal
  // venue pass below still owns all hours and independent filter work.
  const filterSources = recoveryPages ? recoveryPages.map(({ adapter, page }) => ({
    url: page.url, page, adapter, independent: true,
    apply: adapter === "finnishTicketDocument" ? applyFinnishTicketDocument : applyFinnishTicketPage,
  })) : filterUrl ? [{ url: filterUrl }] : [];
  if (!recoveryPages) {
    for (const page of finnishPoolFilterSources(market, facility, section)) {
      filterSources.push({ url: page.url, page, apply: applyFinnishPoolFilters, adapter: "finnishPoolFilters" });
    }
    if (municipalFilters?.access) filterSources.push({ url: municipalFilters.access.url, access: municipalFilters.access });
    for (const page of amenityPages(market, facility, checkedAt)) {
      if (page.from && !(Date.parse(page.from) <= Date.parse(checkedAt))) continue;
      filterSources.push({ url: page.url, page: market === "ax" ? { ...page, verifyProof: true } : page,
        apply: applyAmenityPage, adapter: "amenityPage" });
    }
    const mariebadTariff = mariebadTariffPage(market, facility, checkedAt, Boolean(plan));
    if (mariebadTariff) filterSources.push({ url: mariebadTariff.url, page: mariebadTariff,
      apply: applyMariebadTariff, adapter: "mariebadTariff" });
    const relaxTariff = mariebadRelaxTariffPage(market,facility,checkedAt,Boolean(plan));
    if(relaxTariff) {
      const shared=plan&&filterSources.find(source=>source.url===relaxTariff.url&&source.page?.sectionId===relaxTariff.sectionId);
      if(shared)shared.page.keys=[...new Set([...shared.page.keys,...relaxTariff.keys])];
      else filterSources.push({url:relaxTariff.url,page:relaxTariff,apply:applyMariebadRelaxTariff,adapter:"mariebadRelaxTariff"});
    }
    for (const document of mariebadDocuments(market, facility)) {
      filterSources.push({ url: document.url, document, adapter: "mariebadDocument" });
    }
    for (const page of spaFilterSources(market, facility)) {
      filterSources.push({url:page.url, page, apply:applySpaFilters, adapter:"finnishSpaFilters"});
    }
    const lipas = lipasPage(market, facility, plan ? undefined : checkedAt);
    if (lipas) filterSources.push({ url: lipas.url, page: lipas, apply: applyLipasPage, independent: true, adapter: "lipasFacilities" });
    for (const page of finnishVisitorPages(market, facility, checkedAt, Boolean(plan))) {
      filterSources.push({ url: page.url, page, apply: applyFinnishVisitorPage, adapter: "finnishVisitorArticle", independent: true });
    }
    for (const page of nordicReviewedArticles(market, facility, checkedAt, Boolean(plan))) {
      filterSources.push({ url: page.url, page, apply: applyNordicReviewedArticle, independent: true, adapter: "nordicReviewedArticle" });
    }
    for (const page of oppkokTicketPages(market, facility, checkedAt, Boolean(plan), canStartSource)) {
      filterSources.push({ url: page.url, page, apply: applyOppkokTicket, adapter: "oppkokTicket", independent: true });
    }
    const slagelsePrice = slagelsePricePage(market, facility, checkedAt, Boolean(plan));
    if (slagelsePrice) filterSources.push({ url: slagelsePrice.url, page: slagelsePrice, apply: applySlagelsePrice,
      adapter: "slagelsePrice", independent: true });
    const admission = danishAdmissionPage(market, facility, checkedAt, Boolean(plan), canStartSource);
    if (admission) filterSources.push({ url: admission.url, page: admission, apply: applyDanishAdmissionPage,
      adapter: "danishAdmission", independent: true });
    const vordingborg = vordingborgTicketPage(market, facility, checkedAt, Boolean(plan), canStartSource);
    if (vordingborg) filterSources.push({ url: vordingborg.url, page: vordingborg, apply: applyVordingborgTicket,
      adapter: "vordingborgTicket", independent: true });
    const poster = danishTicketPoster(market, facility, checkedAt, Boolean(plan), canStartSource);
    if (poster) filterSources.push({ url: poster.url, page: poster, apply: applyDanishTicketPoster,
      adapter: "danishTicketPoster", independent: true });
    for (const page of finnishTicketDocuments(market, facility, checkedAt, Boolean(plan))) {
      filterSources.push({ url: page.url, page, apply: applyFinnishTicketDocument, adapter: "finnishTicketDocument", independent: true });
    }
    for (const page of finnishTicketPages(market, facility, checkedAt, Boolean(plan))) {
      // Åland reuses several pool pages for both amenities and prices. Keep
      // one planned download but validate each field independently at runtime.
      const shared = plan && market === "ax" && filterSources.find(source =>
        source.url === page.url && source.page?.sectionId === page.sectionId);
      if (shared) shared.page.keys = [...new Set([...shared.page.keys, ...page.keys])];
      else filterSources.push({ url: page.url, page, apply: applyFinnishTicketPage, adapter: "finnishTicket", independent: true });
    }
  }
  if (ordinaryDownload && market === "fi" && facility.id === "fi-uunisauna-karkkila") {
    const ordinary = articleReader;
    const reader = createUunisaunaReader({ fetchImpl, canStartSource,
      ticketDue: filterSources.some(source => source.adapter === "finnishTicket" &&
        source.url === "https://uunisauna.fi/collections/varaa-yleinen-saunavuoro") });
    articleReader = (url, options) => reader.handles(url) ? reader.read(url) : ordinary(url, options);
  }
  if (ordinaryDownload && market === "fi" && facility.id === "fi-virkistysuimala-puikkari") {
    articleReader = puikkariFilterReader(filterSources, { fetchImpl, canStartSource }, articleReader);
  }
  const failures = {no:norwegianFailures,is:icelandFailures,fi:finnishFailures,dk:danishFailures}[market];
  for (const { url: factsUrl, access, page, apply, adapter, document, independent } of filterSources) {
    if (independentOnly && !independent) continue;
    if (plan) {
      const descriptor = finnishFilters || aarhusFilters;
      const keys = document ? [document.key] : access ? ["accessible"] : page?.keys ?? municipalFilters?.keys ??
        (descriptor && Object.keys({ ...descriptor.amenities, ...descriptor.absent }));
      plan(page?.sectionId ?? section.id, "filters", adapter ?? (finnishFilters ? "finnishPoolFilters" : "danishFilters"), factsUrl, keys);
      continue;
    }
    const ticket = page && (adapter === "finnishTicket" || adapter === "finnishTicketDocument");
    const attemptKey = ticket ? finnishAdmissionAttemptKey(adapter,page) : undefined;
    if (!recoveryPages && attemptKey && recoveryAttempted?.has(attemptKey)) continue;
    if (!canStartSource()) return false;
    if (recoveryPages && attemptKey) recoveryAttempted?.add(attemptKey);
    if (document) {
      if (ordinaryDownload) {
        await tryNordicSource(facility.name + " · filters · " + factsUrl, async () => {
          await verifyMariebadDocument(document, fetchImpl);
          return true;
        }, failures, report);
      }
      continue;
    }
    if (page?.readDocument && !ordinaryDownload && fetchImpl === globalThis.fetch) continue;
    const verified = await tryNordicSource(`${facility.name} · filters · ${factsUrl}`, async () => {
      const draft = structuredClone(facility);
      const readPage = url => sharedDownload(url, [hustadvikaSources.e,hustadvikaSources.i].includes(url)
        ? address => fetchHustadvikaExact(address,fetchImpl)
        : (page || finnishFilters || municipalFilters || spaFilters) && ordinaryDownload
        ? address => articleReader(address, { fetchImpl, retries: 0 })
        : requiredPage);
      let html = page?.readDocument
        ? await sharedDownload(factsUrl, url => page.readDocument(url, fetchImpl, page.shareParent ? sharedDownload : undefined))
        : await readPage(factsUrl);
      // A booking widget or second, linked venue page can supply the missing
      // evidence. Keep that result separate from the shared original HTML.
      if (apply === applyFinnishTicketPage && page.item.read) {
        html = await page.item.read({ url: factsUrl, html, checkedAt, canStartSource, fetchImpl, ordinaryDownload, readPage });
        if (recoveryPages && !canStartSource()) throw Error("Finnish recovery deadline reached");
      }
      if (page) {
        const applied = apply(page, draft.sections.find(s => s.id === page.sectionId), html, checkedAt);
        // Recovery never advances catalogue generation time for a no-op.
        if (recoveryPages && !applied) return;
      }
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
