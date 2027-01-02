import {ankerskogen162Route,refreshAnkerskogen162,applyAnkerskogen162Receipt} from "./norwegian-ankerskogen-hours162.mjs";
import {applyFarris161Receipt} from "./norwegian-farris-tariff161.mjs";
import {applyVestkant160Receipt} from "./norwegian-vestkant160.mjs";
import {applyOutdoor160Receipt} from "./norwegian-outdoor160.mjs";
import {applySagene160Receipt} from "./norwegian-sagene160.mjs";
import {applyBritannia160Receipt} from "./norwegian-britannia160.mjs";
import {applyMunicipal159Receipt} from "./norwegian-municipal159.mjs";
import {applyPeriode159Receipt} from "./norwegian-periode159.mjs";
import {applyFlake159Receipt} from "./norwegian-flake-slots159.mjs";
import {applyOppkokShared158Receipt} from "./oppkok-shared-slots158.mjs";
import {planSkuretHours158,refreshSkuretHours158,applySkuretHours158Receipt} from "./norwegian-skuret-hours158.mjs";
import {applyKleppTickets158Receipt} from "./norwegian-klepp-tickets158.mjs";
import {applyBookvisit158Receipt} from "./norwegian-bookvisit-slots158.mjs";
import {applyDaySpa157Receipt} from "./norwegian-day-spa157.mjs";
import {applyReviewedGrimseyProgramme} from "./iceland-grimsey-current-hours.mjs";
import {applyOlosaunaJanuaryHours} from "./fi-olosauna-january-hours.mjs";
import {applyLahtiFebruaryClosure} from "./fi-lahti-february-closure.mjs";
import {applyHollolaSpringProgramme} from "./fi-hollola-spring-programme.mjs";
import {applyRoiskeVisitorProgramme} from "./fi-roiske-visitor-programme.mjs";
import {applyHelsinkiTourismHolidayHours} from "./fi-helsinki-tourism-holiday-hours.mjs";
import {applyViiluHolidayProgramme} from "./fi-viilu-holiday-hours.mjs";
import {applyPeurunkaHolidayProgramme} from "./fi-peurunka-holiday-hours.mjs";
import {applyReviewedOrimattilaProgramme} from "./fi-orimattila-2027-hours.mjs";
import { migrateNautholsvikAddress, needsNautholsvikAddressCorrection } from "./iceland-nautholsvik-address.mjs";
import {migrateHiltonSpaOperator,matchesFormerHilton,hiltonId,hiltonTransitionAt} from "./iceland-hilton-transition.mjs";
import {parseAdlonGuestHours,ownsAdlonGuestHours,adlonTicket} from "./aland-adlon-guest-hours.mjs";
import {retireSolabadetTariff145} from "./norwegian-solabadet-panels129.mjs";
import {recordNordicTicket, retireExpiredNorwegianYearTickets, retirePublishedBomloPriceNote, retirePublishedRakkestadPriceNote, retirePublishedSaudaPriceNote, retirePublishedKongsbergPriceNote} from "./nordic-reviewed-tickets.mjs";
import { reviewedVantaaCurrentCalendar, applyVantaaCurrentDetails } from "./fi-vantaa-current-calendar.mjs";
import { reviewedEspooCurrentCalendar } from "./fi-espoo-current-calendar.mjs";
import { refreshNorefjellBoseter, refreshNorefjellSpa, applyNorefjellBooking157Receipt } from "./norwegian-norefjell-boseter.mjs";
import { parseKaringsundSeason } from "./aland-karingsund-season.mjs";
import { applyReviewedFinnishTicketDocuments } from "./fi-ticket-documents.mjs";
import { retireMisidentifiedPanoramaPhotos } from "./fi-panorama-photos134.mjs";
import { retirePanoramaSavottaProgramme, restorePanoramaLabel } from "./fi-panorama-identity134.mjs";
import { applyReviewedFinnishTickets } from "./fi-ticket-pages.mjs";
import { refreshSuomiLocations } from "./suomi-service-locations.mjs";
import { refreshNordicSwimOrganisers } from "./swim-organisers.mjs";
import { applyNordicVisitorCopy } from "./nordic-visitor-copy.mjs";
import { applyLipasReviews } from "./lipas-filters.mjs";
import { applyDecemberReview } from "./fi-december-review.mjs";
import { refreshRisengaEvidence, risengaEvidenceId } from "./norwegian-risenga-visitor-evidence.mjs";
import { confirmHavsviddenHours, confirmHavsvidden2027 } from "./aland-havsvidden.mjs";
import { applyVerifiedNorwegianTariff, norwegianTariffRoute, verifyNorwegianTariff } from "./norwegian-reviewed-admission.mjs";
import { applyIcelandTariff, icelandTariff } from "./iceland-reviewed-admission.mjs";
import {retireIcelandAnnualAdmission} from "./iceland-annual-tariff-expiry.mjs";
import { poolStatistics } from "../src/model.ts";
import { monitorCandidate } from "./collection-history.mjs";
import { nordicRunTiming } from "./nordic-run-timing.mjs";
import { withSlagelseFallback } from "./danish-slagelse-source.mjs";
import { withStrandparkFallback } from "./danish-strandpark.mjs";
import { collectLillestrom, lillestromInEdition, lillestromVenue } from "./norwegian-lillestrom-folkebad.mjs";
import { applySelPools, selPoolsThrough, selPoolsUrl, selPoolsVenue } from "./norwegian-sel-pool-hours.mjs";
import { applyHammerfest, fetchHammerfestPage, hammerfestInEdition, hammerfestSources, hammerfestVenue } from "./norwegian-hammerfest-pair.mjs";
import { applyKarmoyBryneFacts, applyKarmoyBryneHours, fetchBryneSchoolDigest, karmoyBryneSources, karmoyBryneThrough, karmoyBryneVenue } from "./norwegian-karmoy-bryne.mjs";
import { applyRandabergTysvaerFacts, applyRandabergTysvaerHours, randabergTysvaerParts, randabergTysvaerSources, randabergTysvaerVenue } from "./norwegian-randaberg-tysvaer.mjs";
import { applyOvreEikerFacts, applyOvreEikerHours, fetchOvreEikerSchoolDigest, ovreEikerSources, ovreEikerThrough, ovreEikerVenue } from "./norwegian-ovre-eiker.mjs";
import { collectTelemark, telemarkReader, telemarkSources, telemarkVenue, telemarkThrough, telemarkSchoolUrl, telemarkInEdition } from "./norwegian-telemark-pool-hours.mjs";
import {northernSchoolVenue,northernSchoolDue,northernSchoolReviewSources,applyNorthernSchoolReceipts,northernSchoolIds} from "./norwegian-northern-school-pools127.mjs";
import {askoyVenue,askoyDue,askoyReviewSources,applyAskoyPrices} from "./norwegian-askoy-inventory127.mjs";
import {lavikOrdinaryUrl,lavikOrdinaryDue130,applyLavikOrdinary130} from "./norwegian-lavik-ordinary130.mjs";
import {lavikVenue,lavikDue,lavikSources,applyLavikReceipt} from "./norwegian-lavik-inventory127.mjs";
import {heimVenue,heimDue,heimReviewSources,applyHeimHours} from "./norwegian-heim-inventory125.mjs";
import { sandvikenVenue, sandvikenSources, sandvikenDue, applySandvikenReceipt, skuretId } from "./norwegian-sandviken-sjobad124.mjs";
import {applyUllensvang,ullensvangVenue,ullensvangInEdition,ullensvangUrl,ullensvangSchoolUrl,ullensvangAdopted144} from "./norwegian-ullensvang-public-pools.mjs";
import {readFramsiktTariff} from "./norwegian-framsikt-tariff-source.mjs";
import { applyNaeroysund, naeroysundSources, naeroysundInEdition, naeroysundVenue, naeroysundClosureUrl, naeroysundClosureRequired } from "./norwegian-naeroysund-pair.mjs";
import { applyHustadvika, fetchHustadvikaExact, hustadvikaSources, hustadvikaVenue } from "./norwegian-hustadvika-pool-hours.mjs";
import { applyLyngenEdition, collectLyngenEvidence, identifyLyngenVenue } from "./lyngen-pool-hours.mjs";
import { applyTrondelagFacts, applyTrondelagHours, trondelagParts, trondelagSources, trondelagVenue } from "./norwegian-trondelag-visit.mjs";
import { applyRyfylkeFacts, applyRyfylkeHours, fetchSaudaPoster, ryfylkeParts, ryfylkeSources, ryfylkeVenue } from "./norwegian-ryfylke-holiday.mjs";
import { applyDragFacts, checkDragFacts, dragUrl, isDragVenue } from "./norwegian-drag-facts.mjs";
import { applyPolarHoliday, isPolarHolidayVenue, polarHolidayTo, polarId, polarUrl } from "./norwegian-polarbadet-holiday.mjs";
import { applyPolarCurrent, fetchPolarPublicContent, polarCurrentInEdition, polarHoursUrl } from "./norwegian-polarbadet-current.mjs";
import { readCursor, releaseOf, proposeCursor } from "./refresh-cursor.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateMarketCatalogue } from "./market-catalogue.mjs";
import { godby, godbyExceptions, parseGodby } from "./godby-pool.mjs";
import { mariebad, mariebadExceptions, parseMariebad, updateMariebadLinks } from "./mariebad.mjs";
import { parseOsloPool } from "./oslo-pool.mjs";
import { kaiPoolId, kaiStatusUrl, kaiWellnessBookingVerified, oebroSpaUrl, oerestadConfirmedWeekExceptions, parseCopenhagenPool, parseKaiPool, parseOebroSpa } from "./copenhagen-pool.mjs";
import { parseOdensePool } from "./odense-pool.mjs";
import { applyCopenhagenOperatingNotice, readCopenhagenOperatingNotice } from "./copenhagen-operating-notices.mjs";
import { frederiksbergHoursUrl, frederiksbergHolidayUrl, frederiksbergThrough, parseFrederiksbergBadene } from "./frederiksberg-badene-hours.mjs";
import { parseAarhusPool, parseBergenPool, parseStavangerPool } from "./nordic-public-hours.mjs";
import { parseFinnishCityPool, parseHafnarfjordurPool, parseKopavogurPool, parseOuluPool, parseReykjavikPool } from "./finnish-icelandic-pool-hours.mjs";
import { fetchSourceResponse, readSourceResponse, sourceDiagnostic, withFinnishHolidayClubCooldown } from "./source-response.mjs";
import { applyReviewedPhotos } from "./reviewed-photos.mjs";
import { applyGladsaxeVisitorFacts } from "./gladsaxe-visitor-facts.mjs";
import { collectGladsaxeOutdoorEvidence, gladsaxeOutdoorUrl } from "./gladsaxe-indoor-hours.mjs";
import { applyFunenVisitorFacts } from "./funen-visitor-facts.mjs";
import { applyMariagerfjordVisitorFacts } from "./mariagerfjord-visitor-facts.mjs";
import { fetchDrammenProgramme } from "./norwegian-drammen-hours.mjs";
import { applyBakkenteigenVisitorFacts } from "./norwegian-bakkenteigen-access.mjs";
import { parseFauskebadetHours } from "./norwegian-fauskebadet-hours.mjs";
import { applyFauskebadetFacts, parseFauskebadetFacts } from "./norwegian-fauskebadet-facts.mjs";
import { isBrowserFallbackError, norwegianBrowserSource } from "./norwegian-browser-source.mjs";
import { fetchIcelandOfficialClosure } from "./iceland-official-closure-status.mjs";
import { fetchLaugardalslaugAmenityNotice, laugardalslaugId, replaceLaugardalslaugAmenityNotice } from "./reykjavik-amenity-notice.mjs";
import { icelandPools } from "./iceland-pool-hours-registry.mjs";
import { assertVisibleIcelandHoursDocument } from "./iceland-operating-notices.mjs";
import { planReykjavikAdmission, refreshReykjavikAdmission, retireReykjavikPredecessor, reykjavikAdmissionUrl } from "./reykjavik-admission.mjs";
import { applyCopenhagenLiftFacts } from "./copenhagen-lift-access.mjs";
import { migrateAarsSuccessor } from "./aars-successor.mjs";
import { adapterVenueIdentityMatches, assertPageVenueIdentity, exactReviewedDanish42Destination } from "./danish-42-identity.mjs";
import { kinnulaR4PoolUrl, isSupersededKinnulaClosure } from "./finnish-pool-hours-r4.mjs";
import { fetchNordicSource, tryNordicSource } from "./nordic-source-resilience.mjs";
import { parseSavoyClosure, savoyPoolUrl, savoyStatusUrl } from "./aland-savoy-status.mjs";
import { newerSource, isDanish42, preserveVerifiedClosures, retainsNamedVerifiedClosures, addReviewedVenues, matchesReviewedIcelandDestination, applyReviewedSections } from "./nordic-reviewed-sections.mjs";
import { createFinnishPageReader } from "./fi-browser-source.mjs";
import { refreshNordicFilters } from "./nordic-filters.mjs";
import { withdrawExpiredFinnishAnnualTickets, finnishAdmissionRecoveryGroups, FI_ADMISSION_RECOVERY_MS, boundedApparaRecoveryFetch, boundedMunicipalRecoveryFetch, boundedDocumentActivationFetch, boundedPageActivationFetch, boundedLinkedPublicationFetch } from "./fi-admission-recovery.mjs";
import { fetchedAdmissionChanges, icelandFetchedAdmissionEligible } from "./nordic-fetched-admission.mjs";
import { fetchedBergenAccess } from "./norwegian-bergen-access-reuse.mjs";
import { secondaryOutdoorRoute, applySecondaryOutdoorClosure } from "./fi-secondary-outdoor-closures.mjs";
import { paanuAdditionalRoute, applyPaanuProgramme } from "./fi-paanu-section.mjs";
import { vestbadWellnessRoute, applyVestbadWellnessHours } from "./danish-vestbad-wellness-hours.mjs";
import { nordicRoute, planNordicSections } from "./nordic-routes.mjs";
import { recoverReviewedArticles } from "./nordic-reviewed-recovery.mjs";
import { retireExpiredDanishYearTickets } from "./danish-year-tariff-expiry.mjs";
import { sharedFinnishHoursUrls, finnishHoursPageReader } from "./fi-hours-source-cache.mjs";

async function sourceHtml(url) {
  const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(15000), headers: { accept: "text/html" } });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`${url} returned HTTP ${response.status}`);
  }
  const html = await readSourceResponse(response, "html");
  if (!html.trim()) throw new Error("Empty official source response");
  return html;
}

const norwegianHolidayProgramme = "Avvikende åpningstider";

export async function refreshNordicCatalogue(snapshot, { download = sourceHtml, now = new Date(), report = console.warn,
  reviewedSeed, fetchImpl = snapshot.market === "dk" ? withSlagelseFallback(withStrandparkFallback(globalThis.fetch)) : globalThis.fetch,
  norwegianBrowser = norwegianBrowserSource, canStartSource = () => true, sourceDeadline=Infinity,
  plan, resumeAt, onBudgetReached = () => {}, onDanishTimetableSource = () => {}, onDanishFilterSource = () => {},
  enableAdmissionRecovery = download === sourceHtml && fetchImpl === globalThis.fetch, enableReviewedRecovery = false, onTimingPhase = () => {} } = {}) {
  validateMarketCatalogue(snapshot.market, snapshot);
  const candidate = structuredClone(snapshot);
  const checkedAt = now.toISOString();
  if (migrateHiltonSpaOperator(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  // Keep the reviewed seed and exact same-site live candidate on the same
  // operator identity; leave the caller's seed unchanged.
  if (reviewedSeed?.market==="is" && Date.parse(checkedAt)>=Date.parse(hiltonTransitionAt) &&
      reviewedSeed.facilities.some(f=>f.id===hiltonId&&matchesFormerHilton(f,f.sections[0]))) {
    const updated=structuredClone(reviewedSeed);
    if(migrateHiltonSpaOperator(updated,checkedAt))reviewedSeed=updated;
  }
  if (migrateNautholsvikAddress(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (needsNautholsvikAddressCorrection(reviewedSeed,checkedAt)) {
    const corrected=structuredClone(reviewedSeed);
    migrateNautholsvikAddress(corrected,checkedAt);
    reviewedSeed=corrected;
  }
  const requiredPage = async url => {
    const html = await download(url);
    if (typeof html !== "string" || !html.trim()) throw new Error("Missing required official source page: " + url);
    return html;
  };
  if (reviewedSeed) {
    validateMarketCatalogue(snapshot.market, reviewedSeed);
    const migrated = migrateAarsSuccessor(candidate, reviewedSeed);
    const added = addReviewedVenues(candidate, reviewedSeed);
    if (applyReviewedSections(candidate, reviewedSeed, checkedAt, report) || added || migrated) candidate.generatedAt = checkedAt;
  }
  // Norwegian wired venues (norwegianPools): per-venue failure records
  // for tryNordicSource. There is NO coverage threshold in the live
  // refresh: a run publishes whatever refreshed, and a failed venue
  // keeps its prior section verbatim (see the per-venue branches) —
  // even a 15% refresh is 15% more than main has today, and the next
  // run keeps the 5% the previous pull already refreshed.
  const norwegianFailures = new Map();
  // Icelandic wired venues (icelandPools): same per-venue isolation as
  // Norway, no coverage threshold. The 3 Hafnarfjörður venues in the
  // registry refresh via the pre-existing hafnarfjordur handler (see
  // the Iceland branch), so they never reach the registry branch below.
  const icelandFailures = new Map();
  const icelandSupplement = new Map();
  // Danish wired venues (danishPools): same per-venue isolation as
  // Norway/Iceland, no coverage threshold.
  const danishFailures = new Map();
  // Only venues explicitly sharing municipal evidence use this run-local cache.
  const danishSharedPages = new Map();
  const danishSharedPage = url => {
    if (!danishSharedPages.has(url)) danishSharedPages.set(url, fetchNordicSource(url, { fetchImpl }));
    return danishSharedPages.get(url);
  };
  // Finnish wired venues (finnishPools): same per-venue isolation as
  // Norway/Iceland/Denmark, no coverage threshold. The pre-existing
  // Finnish-city and Oulu branches run first for their venues and are
  // not in the registry, so no venue is refreshed twice.
  const finnishFailures = new Map();
  const readTelemark = telemarkReader(fetchImpl);
  let hammerfestIndex;
  let selPoolsPage;
  let naeroysundOperations;
  let bergenPage;
  let frederiksbergPages;
  const frederiksbergInScope = snapshot.market === "dk" &&
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(now) <= frederiksbergThrough;
  const sharedPages = new Map();
  // Reuse a successful amenity download. A failed download still gets
  // the timetable's regular retries and any approved browser fallback.
  const priorPage = async url => download === sourceHtml && sharedPages.has(url)
    ? sharedPages.get(url).catch(() => undefined) : undefined;
  const sharedDownload = (url, load = requiredPage) => {
    if (!sharedPages.has(url)) sharedPages.set(url, load(url));
    return sharedPages.get(url);
  };
  const readFinnishPage=createFinnishPageReader();
  const directFinnishHoursPage=finnishHoursPageReader(
    snapshot.market==="fi"&&!plan&&download===sourceHtml
      ? sharedFinnishHoursUrls(candidate.facilities,facility=>nordicRoute("fi",facility,now,false))
      : new Set(),address=>readFinnishPage(address,{fetchImpl}));
  const recoveryAttempted = new Set();
  const refreshFilters = async (facility, index, independentOnly = false) => {
    if (await refreshNordicFilters({ candidate, facility, index, checkedAt, plan, canStartSource, independentOnly,
      sharedDownload, ordinaryDownload: download === sourceHtml, requiredPage, fetchImpl,
      finnishFailures, danishFailures, norwegianFailures, icelandFailures, report, onDanishFilterSource, recoveryAttempted, finnishPageReader:readFinnishPage })) return true;
    onBudgetReached(facility.id);
    report(`Nordic ${snapshot.market}: filter refresh budget reached; preserving unprocessed venues`);
    return false;
  };
  // Recover a small, deterministic batch of nearing-expiry single-page
  // admissions independently of the rotating venue cursor and ticket slots.
  // Reuse the ordinary cache and verification; reserve time for the regular
  // hours/filters pass. The overall publisher deadline still controls every
  // source start, including the recovery pass.
  onTimingPhase("setup");
  if (enableAdmissionRecovery && reviewedSeed && !plan && snapshot.market === "fi") {
    const until = Math.min(sourceDeadline, performance.now() + FI_ADMISSION_RECOVERY_MS);
    const mayRecover = () => performance.now() < until && canStartSource();
    recover: for (const group of finnishAdmissionRecoveryGroups(candidate,checkedAt)) {
      if (performance.now() >= until) break;
      if ((group.custom || group.directMunicipal || group.bundle || group.linkedInitial) && download !== sourceHtml) continue;
      const groupUntil = group.linkedInitial ? Math.min(until,performance.now()+10_000) : group.custom || group.bundle ? Math.min(until,performance.now()+24_000) : until;
      const mayStartGroup = () => performance.now() < groupUntil && mayRecover();
      const recoveryFetch = group.custom ? boundedApparaRecoveryFetch(fetchImpl,groupUntil,mayStartGroup) :
        group.directMunicipal ? boundedMunicipalRecoveryFetch(fetchImpl,group.url,groupUntil,mayStartGroup) :
        group.bundle ? boundedDocumentActivationFetch(fetchImpl,group.url,group.listing,groupUntil,mayStartGroup) :
        group.linkedInitial ? boundedLinkedPublicationFetch(fetchImpl,group.sectionId,group.url,groupUntil,mayStartGroup) :
        (group.effective || group.initial) ? boundedPageActivationFetch(fetchImpl,group.url,groupUntil,mayStartGroup) : fetchImpl;
      for (const [index, entries] of Map.groupBy(group.entries, entry => entry.index)) {
        const facility = structuredClone(candidate.facilities[index]);
        if (!await refreshNordicFilters({ candidate, facility, index, checkedAt,
          canStartSource: mayStartGroup, sharedDownload, ordinaryDownload: download === sourceHtml, requiredPage, fetchImpl: recoveryFetch,
          finnishFailures, danishFailures, norwegianFailures, icelandFailures, report, onDanishFilterSource,
          recoveryPages: entries, recoveryAttempted })) break recover;
      }
    }
  }
  // An exact reviewed tariff can recover after a missed schedule slot
  // whenever its public article is already in hand. Validate and publish
  // it independently before the timetable parser; a changed timetable
  // must not erase the verified admission or vice versa.
  const reuseFetchedAdmission = (facility, index, url, html) => {
    if (snapshot.market !== "no" && snapshot.market !== "dk" &&
      !(snapshot.market === "is" && icelandFetchedAdmissionEligible(facility,url,checkedAt))) return;
    try {
      const active = candidate.facilities[index];
      const changes = fetchedAdmissionChanges(candidate.market, active, url, html, checkedAt);
      if (!changes.length) return;
      const next = { ...active, sections: active.sections.map(section =>
        changes.find(updated => updated.id === section.id) ?? section) };
      validateMarketCatalogue(snapshot.market, { ...candidate, cardThumbnails: undefined, facilities: [next] });
      candidate.facilities[index] = next;
      candidate.generatedAt = checkedAt;
      for (const updated of changes) {
        const original = facility.sections.find(section => section.id === updated.id);
        // Only copy the admission and its possible reviewed price-note
        // retirement; preserve the active draft's independent timetable.
        if (original) {
          original.admission = structuredClone(updated.admission);
          if (original.visit && updated.visit) original.visit.notes = structuredClone(updated.visit.notes);
        }
      }
    } catch (error) {
      report(facility.id + " · admission reuse · " + sourceDiagnostic(error.message));
    }
  };
  // Resume at the first unattempted source after a partial run. Rotate
  // traversal only, not the public catalogue or any last-good timestamps.
  onTimingPhase("admissionRecovery");
  const resumeIndex = candidate.facilities.findIndex(facility => facility.id === resumeAt);
  let hustadvikaHub;
  let lyngenEvidence;
  const firstIndex = Math.max(0, resumeIndex);
  for (let offset = 0; offset < candidate.facilities.length; offset++) {
    const index = (firstIndex + offset) % candidate.facilities.length;
    const previous = candidate.facilities[index];
    // Update a draft until every section from this source is validated.
    // A bad parser result must not replace the last known good record.
    const facility = structuredClone(previous);
    const section = facility.sections[0];
    const hustadvika = hustadvikaVenue(snapshot.market, facility, section);
    if (hustadvika) {
      if (!await refreshFilters(facility, index, true)) break;
      if (plan) { plan(section.id, "venue", "hustadvika", section.sources.hours.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        hustadvikaHub ??= fetchHustadvikaExact(hustadvikaSources.hub, fetchImpl);
        const [hub, html] = await Promise.all([
          hustadvikaHub, fetchHustadvikaExact(hustadvikaSources[hustadvika], fetchImpl),
        ]);
        if (applyHustadvika(hustadvika, html, hub, section, checkedAt)) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report(facility.id+" municipal swimming: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    const lyngen = identifyLyngenVenue(snapshot.market,facility,section,checkedAt);
    if (lyngen !== undefined) {
      if (plan) { plan(section.id, "venue", "lyngen", section.sources.hours.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        applyLyngenEdition(lyngen,await (lyngenEvidence ??= collectLyngenEvidence(fetchImpl)),section,checkedAt);
        validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
        candidate.facilities[index]=facility;
        candidate.generatedAt=checkedAt;
      } catch(error) {
        report(facility.id+" municipal evidence: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    const hammerfest=hammerfestVenue(snapshot.market,facility,section);
    // Reuse only an exact municipal URL with the stricter redirect policy.
    // Breidablikk has separate admission and hours URLs.
    let hammerfestPage;
    const readHammerfest = () => hammerfestPage ??= fetchHammerfestPage(hammerfest, fetchImpl);
    // Tariffs can use a separate operator URL even without an hours route.
    // The production refresher supplies reviewedSeed. A plan never downloads.
    if (snapshot.market === "no" && (reviewedSeed || plan)) {
      const tariffs = norwegianTariffRoute(facility, now, plan);
      if (tariffs) {
        const readTariff = url => {
          if (url === telemarkSources.k) return readTelemark("k");
          if (download !== sourceHtml) return requiredPage(url);
          if (hammerfest && url === hammerfestSources[hammerfest]) return readHammerfest();
          return fetchNordicSource(url, { fetchImpl, retries: 0 });
        };
        const verified = await tryNordicSource(facility.name + " · admission · " + tariffs[0],
          () => verifyNorwegianTariff(tariffs, url => sharedDownload(url, readTariff), fetchImpl, canStartSource, checkedAt),
          norwegianFailures, report);
        if (verified === false) {
          onBudgetReached(facility.id);
          report("Nordic no: admission refresh budget reached; preserving unprocessed venues");
          break;
        }
        if (verified) {
          applyVerifiedNorwegianTariff(section, tariffs, checkedAt, verified);
          candidate.facilities[index] = structuredClone(facility);
          candidate.generatedAt = checkedAt;
        }
      }
    }
    if(snapshot.market==="no"&&ankerskogen162Route(facility,checkedAt,plan)){
      if(!plan&&reviewedSeed&&download===sourceHtml&&canStartSource()){
        try{
          if(await refreshAnkerskogen162(facility,checkedAt,{fetchImpl,canStartSource})){
            validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
            candidate.facilities[index]=structuredClone(facility);
            candidate.generatedAt=checkedAt;
          }
        }catch(error){report(facility.id+" · dated pool hours · "+sourceDiagnostic(error.message));}
      }
    }
    const northSchool=northernSchoolVenue(snapshot.market,facility);
    if(northSchool){
      if(!await refreshFilters(facility,index,true))break;
      // The Elvetun and Breivikbotn dated group/reopening attestations
      // are not current recurring clocks and are not renewed by rereading
      // an unchanged historical article. Only Skjervøy has a standing
      // ordinary current owner timetable.
      if(northSchool.id!==northernSchoolIds[2]||!northernSchoolDue(checkedAt))continue;
      const urls=northernSchoolReviewSources(northSchool);
      if(plan){for(const url of urls)plan(section.id,"hoursSupplement","northern-school-exact",url,undefined,"2027-01-31");continue;}
      if(!canStartSource()){onBudgetReached(facility.id);break;}
      try{
        const read=url=>sharedDownload(url,download===sourceHtml?address=>fetchNordicSource(address,{fetchImpl,retries:0}):requiredPage);
        const first=await read(urls[0]);
        if(!canStartSource()){onBudgetReached(facility.id);break;}
        if(applyNorthernSchoolReceipts(facility,checkedAt,[first,await read(urls[1])])){
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=structuredClone(facility);candidate.generatedAt=checkedAt;
        }
      }catch(error){report(section.id+" · "+sourceDiagnostic(error.message));}
      continue;
    }
    const askoy=askoyVenue(snapshot.market,facility);
    if(askoy){
      if(!askoyDue(checkedAt))continue;
      const urls=askoyReviewSources(askoy);
      if(plan){for(const url of urls)plan(section.id,"admission","askoy-exact",url,undefined,"2027-06-30");continue;}
      if(!canStartSource()){onBudgetReached(facility.id);break;}
      try{
        const read=url=>sharedDownload(url,download===sourceHtml?address=>fetchNordicSource(address,{fetchImpl,retries:0}):requiredPage);
        const first=await read(urls[0]);
        if(!canStartSource()){onBudgetReached(facility.id);break;}
        if(applyAskoyPrices(facility,checkedAt,first,await read(urls[1]))){
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=structuredClone(facility);candidate.generatedAt=checkedAt;
        }
      }catch(error){report(section.id+" · "+sourceDiagnostic(error.message));}
      continue;
    }
    if(lavikVenue(snapshot.market,facility)){
      // Separate current municipal public hours and tariffs, independent
      // of the guided group's event page and source failures.
      if(lavikOrdinaryDue130(checkedAt)){
        if(plan){
          plan(section.id,"hours","lavik-ordinary",lavikOrdinaryUrl,undefined,"2027-06-30");
          plan(section.id,"admission","lavik-ordinary",lavikOrdinaryUrl,undefined,"2027-06-30");
        }else{
          if(!canStartSource()){onBudgetReached(facility.id);break;}
          try{
            const html=await sharedDownload(lavikOrdinaryUrl,download===sourceHtml?address=>fetchNordicSource(address,{fetchImpl,retries:0}):requiredPage);
            if(applyLavikOrdinary130(facility,checkedAt,html)){
              validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
              candidate.facilities[index]=structuredClone(facility);candidate.generatedAt=checkedAt;
            }
          }catch(error){report(section.id+" · "+sourceDiagnostic(error.message));}
        }
      }
      // The public 18+ guided group is not an ordinary public swimming
      // timetable. No transfer from the other Høyanger facility.
      if(!lavikDue(checkedAt))continue;
      if(plan){
        plan(section.id,"filters","lavik-guided",lavikSources.event.url,["classes"],"2027-06-15");
        plan(section.id,"admission","lavik-guided",lavikSources.event.url,undefined,"2027-06-15");
        plan(section.id,"visitor","lavik-guided",lavikSources.directory.url,undefined,"2027-06-15");
        continue;
      }
      if(!canStartSource()){onBudgetReached(facility.id);break;}
      try{
        const read=url=>sharedDownload(url,download===sourceHtml?address=>fetchNordicSource(address,{fetchImpl,retries:0}):requiredPage);
        const first=await read(lavikSources.event.url);
        if(!canStartSource()){onBudgetReached(facility.id);break;}
        if(applyLavikReceipt(facility,checkedAt,first,await read(lavikSources.directory.url))){
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=structuredClone(facility);candidate.generatedAt=checkedAt;
        }
      }catch(error){report(section.id+" · "+sourceDiagnostic(error.message));}
      continue;
    }
    const heim=heimVenue(snapshot.market,facility);
    if(heim){
      if(!await refreshFilters(facility,index,true))break;
      // These independently reviewed family-only hours are finite; the old
      // municipal tariff/course notices are not ordinary current prices.
      if(!heimDue(heim,checkedAt))continue;
      const urls=heimReviewSources(heim);
      if(plan){for(const url of urls)plan(section.id,"hoursSupplement","heim-exact",url,undefined,"2027-01-31");continue;}
      if(!canStartSource()){onBudgetReached(facility.id);break;}
      try{
        const read=url=>sharedDownload(url,download===sourceHtml?address=>fetchNordicSource(address,{fetchImpl,retries:0}):requiredPage);
        const first=await read(urls[0]);
        if(!canStartSource()){onBudgetReached(facility.id);break;}
        if(applyHeimHours(facility,checkedAt,first,await read(urls[1]))){
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=structuredClone(facility);candidate.generatedAt=checkedAt;
        }
      }catch(error){report(section.id+" · "+sourceDiagnostic(error.message));}
      continue;
    }
    if (sandvikenVenue(snapshot.market,facility)) {
      if(!await refreshFilters(facility,index,true))break;
      // The public seawater site and separately booked sauna have distinct
      // source ownership. Do not feed either through generic basin/price parsing.
      const keys=["site","free","shared","private"].filter(key=>sandvikenDue(key,checkedAt));
      if (plan) {
        planSkuretHours158(facility,checkedAt,plan);
        for(const key of keys) {
          const id=key==="site"||key==="free"?section.id:skuretId;
          if(key==="site"||key==="shared")plan(id,"filters","sandviken-exact",sandvikenSources[key].url,[key==="site"?"divingTower":"sauna"],sandvikenSources[key].through);
          if(key!=="site")plan(id,"admission","sandviken-exact",sandvikenSources[key].url,undefined,sandvikenSources[key].through);
        }
        continue;
      }
      if (!canStartSource()) { onBudgetReached(facility.id); break; }
      for(const key of keys){
        if(!canStartSource())break;
        try{
          const read=url=>sharedDownload(url,download===sourceHtml?address=>fetchNordicSource(address,{fetchImpl,retries:0}):requiredPage);
          const html=await read(sandvikenSources[key].url);
          let changed=applySandvikenReceipt(facility,key,checkedAt,html);
          if(key==="shared"&&canStartSource())try{changed=await refreshSkuretHours158(facility,html,checkedAt,{norwegianBrowser,canStartSource,sourceDeadline})||changed;}catch(error){report(skuretId+" · hours · "+sourceDiagnostic(error.message));}
          if(changed){
            validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
            candidate.facilities[index]=structuredClone(facility);candidate.generatedAt=checkedAt;
          }
        }catch(error){report(section.id+" · "+key+" · "+sourceDiagnostic(error.message));}
      }
      continue;
    }
    const ullensvang = ullensvangVenue(snapshot.market,facility,section);
    if (ullensvang) {
      // Exact independent national-register basin observations do not
      // replace the shared municipal public hours or begin reading before
      // their respective verified observations.
      const registeredFrom={"no-odda-folkebad":"2027-01-01T22:06:51.892Z","no-jondal-symjehall":"2027-01-02T00:09:38.803Z","no-kinsarvik-folkebading":"2027-01-02T00:09:38.777Z"}[section.id];
      if(registeredFrom&&checkedAt>=registeredFrom&&!await refreshFilters(facility,index,true))break;
      // The exact six public panels share one current municipal page; no generic
      // whole-page amenity parsing or cross-venue transfer is allowed.
      if (!ullensvangInEdition(checkedAt)) continue;
      if (plan) {
        plan(section.id,"venue","ullensvang-public-pools",ullensvangUrl,undefined,ullensvang.school?"2027-06-23":"2027-06-30");
        plan(section.id,"admission","ullensvang-public-pools",checkedAt>=ullensvangAdopted144.checkedAt?ullensvangAdopted144.url:ullensvangUrl,undefined,"2027-06-30");
        const keys=[...(ullensvang.sauna?["sauna"]:[]),...(ullensvang.classes?["classes"]:[])];
        if(keys.length)plan(section.id,"filters","ullensvang-public-pools",ullensvangUrl,keys,ullensvang.school?"2027-06-23":"2027-06-30");
        if (ullensvang.school) plan(section.id,"hoursSupplement","ullensvang-public-pools",ullensvangSchoolUrl,undefined,"2027-06-23");
        continue;
      }
      if (!canStartSource()) { onBudgetReached(facility.id); break; }
      try {
        const read = url => sharedDownload(url,download===sourceHtml
          ? address=>fetchNordicSource(address,{fetchImpl,retries:0}) : requiredPage);
        const html=await read(ullensvangUrl);
        const school=ullensvang.school?await read(ullensvangSchoolUrl).catch(()=>undefined):undefined;
        const tariff=checkedAt>=ullensvangAdopted144.checkedAt
          ? await sharedDownload(ullensvangAdopted144.url,url=>readFramsiktTariff(url,fetchImpl)).catch(()=>undefined):undefined;
        if (applyUllensvang(ullensvang,section,checkedAt,html,school,tariff)) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report(facility.id+" municipal swimming: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    const telemark = telemarkVenue(snapshot.market,facility,section);
    if (telemark) {
      // The exact venue still owns operational hours after an independent
      // basin review. Do not lose ordinary independent article refreshes.
      if (checkedAt >= "2026-12-31T17:02:00.000Z" && !await refreshFilters(facility,index,true)) break;
      if (plan) {
        if (telemarkInEdition(checkedAt)) {
          plan(section.id, "venue", "telemark", section.sources.hours.url,undefined,telemarkThrough(checkedAt));
          if(telemark==="g"&&checkedAt>="2026-12-31T17:02:00.000Z")plan(section.id,"hoursSupplement","telemark",telemarkSchoolUrl,undefined,telemarkThrough(checkedAt));
        }
        continue;
      }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        if (await collectTelemark(telemark,section,checkedAt,fetchImpl,readTelemark)) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report(facility.id+" municipal swim: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    if(hammerfest) {
      if (!await refreshFilters(facility, index, true)) break;
      if(!hammerfestInEdition(checkedAt)) continue;
      if (plan) { plan(section.id, "venue", "hammerfest", section.sources.hours.url); continue; }
      if(!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        const [indexPage,venuePage]=await Promise.all([
          hammerfestIndex??=fetchHammerfestPage("index",fetchImpl),
          readHammerfest(),
        ]);
        if(applyHammerfest(hammerfest,{index:indexPage,venue:venuePage},section,checkedAt)) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report(facility.id+" Hammerfest evidence: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    const trondelag=trondelagVenue(snapshot.market,facility,section);
    // A changed identity must not fall through to website-only amenity rules.
    if (!trondelag && snapshot.market === "no" && facility.id === "no-tronderhallen") continue;
    if(trondelag) {
      if (!await refreshFilters(facility, index)) break;
      if (plan) { plan(section.id, "venue", "trondelag", section.sources.hours.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now);
      const pages=new Map();
      const page=key=>{
        if(!pages.has(key)) pages.set(key, priorPage(trondelagSources[key]).then(html =>
          html ?? fetchNordicSource(trondelagSources[key], { fetchImpl })));
        return pages.get(key);
      };
      for(const [kind,apply] of [["hours",applyTrondelagHours],["visitor facts",applyTrondelagFacts]]) {
        const keys=trondelagParts(trondelag,kind,today);
        if(!keys.length) continue;
        try {
          const inputs=Object.fromEntries(await Promise.all(keys.map(async key=>[key,await page(key)])));
          const next=structuredClone(candidate.facilities[index]);
          if (apply(trondelag,inputs,next.sections[0],checkedAt)) {
            validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[next]});
            candidate.facilities[index]=next;
            candidate.generatedAt=checkedAt;
          }
        } catch(error) {
          report(facility.id+" "+kind+": "+sourceDiagnostic(error.message));
        }
      }
      continue;
    }
    const ryfylke=ryfylkeVenue(snapshot.market,facility,section);
    if (ryfylke) {
      if (plan) { plan(section.id, "venue", "ryfylke", section.sources.hours.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now);
      const pages=new Map();
      const page=key=>{
        if(!pages.has(key))pages.set(key,key==="sp"?fetchSaudaPoster(fetchImpl):fetchNordicSource(ryfylkeSources[key],{fetchImpl}));
        return pages.get(key);
      };
      for(const [kind,apply] of [["hours",applyRyfylkeHours],["visitor facts",applyRyfylkeFacts]]) {
        const keys=ryfylkeParts(ryfylke,kind,today);
        if(!keys.length) continue;
        try {
          const inputs=Object.fromEntries(await Promise.all(keys.map(async key=>[key,await page(key)])));
          const next=structuredClone(candidate.facilities[index]);
          if (apply(ryfylke,inputs,next.sections[0],checkedAt)) {
            validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[next]});
            candidate.facilities[index]=next;
            candidate.generatedAt=checkedAt;
          }
        } catch(error) {
          report(facility.id+" "+kind+": "+sourceDiagnostic(error.message));
        }
      }
      continue;
    }
    const karmoyBryne=karmoyBryneVenue(snapshot.market,facility,section);
    if(karmoyBryne) {
      if (plan) { plan(section.id, "venue", "karmoyBryne", section.sources.hours.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now);
      let html;
      try {
        const url = karmoyBryneSources[karmoyBryne];
        html = await priorPage(url) ?? await fetchNordicSource(url, { fetchImpl });
      } catch(error) {
        report(facility.id+" municipal source: "+sourceDiagnostic(error.message));
        continue;
      }
      for(const kind of ["hours","visitor facts"]) {
        if(kind==="hours"&&today>karmoyBryneThrough(karmoyBryne,checkedAt)) continue;
        try {
          const next=structuredClone(candidate.facilities[index]);
          let school;
          if(kind==="hours"&&karmoyBryne==="b") {
            const [index,digest]=await Promise.all([
              fetchNordicSource(karmoyBryneSources.schoolIndex,{fetchImpl}),
              fetchBryneSchoolDigest(fetchImpl),
            ]);
            school={index,digest};
          }
          const changed=kind==="hours"?
            applyKarmoyBryneHours(karmoyBryne,html,school,next.sections[0],checkedAt):
            applyKarmoyBryneFacts(karmoyBryne,html,next.sections[0],checkedAt);
          if(changed) {
            validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[next]});
            candidate.facilities[index]=next;
            candidate.generatedAt=checkedAt;
          }
        } catch(error) {
          report(facility.id+" "+kind+": "+sourceDiagnostic(error.message));
        }
      }
      continue;
    }
    const randabergTysvaer=randabergTysvaerVenue(snapshot.market,facility,section);
    if(randabergTysvaer) {
      if (!await refreshFilters(facility, index)) break;
      if (plan) { plan(section.id, "venue", "randabergTysvaer", section.sources.hours.url); continue; }
      if(!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now);
      const pages=new Map();
      const page=key=>{
        if(!pages.has(key))pages.set(key,fetchNordicSource(randabergTysvaerSources[key],{fetchImpl}));
        return pages.get(key);
      };
      for(const [kind,apply] of [["hours",applyRandabergTysvaerHours],["facts",applyRandabergTysvaerFacts]]) {
        const parts=randabergTysvaerParts(randabergTysvaer,kind,today);
        if(!parts.length) continue;
        try {
          const inputs=Object.fromEntries(await Promise.all(parts.map(async key=>[key,await page(key)])));
          const next=structuredClone(candidate.facilities[index]);
          if(apply(randabergTysvaer,inputs,next.sections[0],checkedAt)) {
            validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[next]});
            candidate.facilities[index]=next;
            candidate.generatedAt=checkedAt;
          }
        } catch(error) {
          report(facility.id+" "+kind+": "+sourceDiagnostic(error.message));
        }
      }
      continue;
    }
    const ovreEiker=ovreEikerVenue(snapshot.market,facility,section);
    if(ovreEiker) {
      if (!await refreshFilters(facility, index)) break;
      if (plan) { plan(section.id, "venue", "ovreEiker", section.sources.hours.url); continue; }
      if(!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now);
      let html;
      try {
        html = await sharedDownload(ovreEikerSources.venue, url => fetchNordicSource(url, { fetchImpl }));
      } catch(error) {
        report(facility.id+" municipal source: "+sourceDiagnostic(error.message));
        continue;
      }
      for(const kind of ["hours","visitor facts"]) {
        if(kind==="hours"&&today>ovreEikerThrough) continue;
        try {
          const next=structuredClone(candidate.facilities[index]);
          let changed;
          if(kind==="hours") {
            const [schoolIndex,digest]=await Promise.all([
              fetchNordicSource(ovreEikerSources[ovreEiker+"s"],{fetchImpl}),
              fetchOvreEikerSchoolDigest(ovreEiker,fetchImpl),
            ]);
            changed=applyOvreEikerHours(ovreEiker,html,{index:schoolIndex,digest},next.sections[0],checkedAt);
          } else changed=applyOvreEikerFacts(ovreEiker,html,next.sections[0],checkedAt);
          if(changed) {
            validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[next]});
            candidate.facilities[index]=next;
            candidate.generatedAt=checkedAt;
          }
        } catch(error) {
          report(facility.id+" "+kind+": "+sourceDiagnostic(error.message));
        }
      }
      continue;
    }
    const lillestrom=lillestromVenue(snapshot.market,facility,section);
    if(lillestrom) {
      if(!lillestromInEdition(lillestrom,checkedAt)) continue;
      if (plan) { plan(section.id, "venue", "lillestrom", section.sources.hours.url); continue; }
      if(!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        if(await collectLillestrom(lillestrom,section,checkedAt,fetchImpl)) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report(facility.id+" Lillestrøm folkebad: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    const selPools=selPoolsVenue(snapshot.market,facility,section);
    if(selPools) {
      if (!await refreshFilters(facility, index, true)) break;
      if(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now)>selPoolsThrough) continue;
      if (plan) { plan(section.id, "venue", "selPools", section.sources.hours.url); continue; }
      if(!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        selPoolsPage ??= (await priorPage(selPoolsUrl)) ?? fetchNordicSource(selPoolsUrl, { fetchImpl });
        const html=await selPoolsPage;
        reuseFetchedAdmission(facility,index,selPoolsUrl,html);
        if(applySelPools(selPools,html,section,checkedAt)) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report(facility.id+" municipal swim: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    const naeroysund=naeroysundVenue(snapshot.market,facility,section);
    if(naeroysund) {
      if (!await refreshFilters(facility, index, true)) break;
      if (!naeroysundInEdition(checkedAt)) continue;
      if (plan) {
        plan(section.id, "venue", "naeroysund", section.sources.hours.url);
        if(naeroysundClosureRequired(checkedAt))plan(section.id,"hours","naeroysundClosure",naeroysundClosureUrl);
        continue;
      }
      if(!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        const page=key=>{
          const expected=key==="closure"?naeroysundClosureUrl:naeroysundSources[key];
          return fetchNordicSource(expected,{fetchImpl:async(url,options)=>{
            if(url!==expected) throw Error("Nærøysund canonical source redirected");
            const response=await fetchImpl(url,options);
            if(response.headers?.has("refresh")) {
              await response.body?.cancel();
              throw Error("Nærøysund HTTP refresh redirect");
            }
            return response;
          }});
        };
        const venue=await page(naeroysund);
        reuseFetchedAdmission(facility,index,naeroysundSources[naeroysund],venue);
        naeroysundOperations??=page("ops");
        const ops=await naeroysundOperations;
        const info=naeroysund==="k"?await page("info"):undefined;
        const holiday = checkedAt >= "2026-12-30T14:13:40" && checkedAt < "2027-01-03T23:00:00"
          ? await sharedDownload(naeroysundSources.holiday, () => page("holiday")) : undefined;
        const closure=naeroysundClosureRequired(checkedAt)
          ? await sharedDownload(naeroysundClosureUrl,()=>page("closure")):undefined;
        if(applyNaeroysund(naeroysund,{venue,ops,info,holiday,closure},section,checkedAt)) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report(facility.id+" Nærøysund swim: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    if (snapshot.market === "no" && facility.id === polarId) {
      if (!isPolarHolidayVenue(snapshot.market, facility, section)) continue;
      if (!await refreshFilters(facility, index)) break;
      const regular=polarCurrentInEdition(now);
      if (!regular && new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now)>polarHolidayTo) continue;
      if (plan) { plan(section.id, "venue", "polar", regular?polarHoursUrl:section.sources.hours.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        const next=structuredClone(candidate.facilities[index]);
        let changed;
        if(regular){
          const [html,data]=await Promise.all([priorPage(polarHoursUrl).then(value=>value??fetchNordicSource(polarHoursUrl,{fetchImpl})),
            fetchPolarPublicContent(fetchImpl)]);
          changed=applyPolarCurrent(html,data,next,{url:polarHoursUrl,checkedAt});
        }else{
          const html=await priorPage(polarUrl)??await fetchNordicSource(polarUrl,{fetchImpl});
          changed=applyPolarHoliday(html,next.sections[0],{url:polarUrl,checkedAt});
        }
        if(changed){
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[next]});
          candidate.facilities[index]=next;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report("Polarbadet public programme: " + sourceDiagnostic(error.message));
      }
      continue;
    }
    if (isDragVenue(snapshot.market, facility, section)) {
      if (plan) { plan(section.id, "facts", "drag", section.sources.facts.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        checkDragFacts(await priorPage(dragUrl) ?? await fetchNordicSource(dragUrl, { fetchImpl }));
        if (applyDragFacts(section, {url:dragUrl, checkedAt})) {
          validateMarketCatalogue(snapshot.market, { ...candidate, cardThumbnails: undefined, facilities: [facility] });
          candidate.facilities[index] = facility;
          candidate.generatedAt = checkedAt;
        }
      } catch (error) {
        report("Drag visitor facts: " + sourceDiagnostic(error.message));
      }
      continue;
    }
    if (snapshot.market === "is" && (reviewedSeed || plan)) {
      const tariff = icelandTariff(facility, now, plan, download === sourceHtml && fetchImpl === globalThis.fetch);
      if (tariff) {
        if (!canStartSource()) { onBudgetReached(facility.id); break; }
        const verified = await tryNordicSource(facility.name + " · admission · " + tariff.url,
          async () => tariff.verify(await sharedDownload(tariff.url, download === sourceHtml
            ? url => fetchNordicSource(url, { fetchImpl, retries: 0 }) : requiredPage)), icelandFailures, report);
        if (verified) {
          applyIcelandTariff(section, verified);
          candidate.facilities[index] = structuredClone(facility);
          candidate.generatedAt = checkedAt;
        }
      }
    }
    // Paanu is a separately ticketed section of Härmän Kylpylä. Its
    // refresh is independent of the primary spa's timetable and failure.
    const paanu = snapshot.market==="fi" && paanuAdditionalRoute(facility,now);
    if(paanu) {
      if(plan) {
        plan(paanu.id,"hours","paanu",paanu.url,undefined,paanu.through);
        plan(paanu.id,"admission","paanu",paanu.url,undefined,paanu.through);
      } else {
        if(!canStartSource()) {onBudgetReached(facility.id);break;}
        const verified=await tryNordicSource(paanu.section.name+" · hours · "+paanu.url,async()=>{
          const html=await priorPage(paanu.url)??await fetchNordicSource(paanu.url,{fetchImpl});
          const next=structuredClone(facility);
          applyPaanuProgramme(next,html,checkedAt);
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[next]});
          return next.sections[1];
        },finnishFailures,report);
        if(verified) {
          facility.sections[1]=verified;
          candidate.facilities[index]=structuredClone(facility);
          candidate.generatedAt=checkedAt;
        }
      }
    }
    // The outdoor section has its own identity and winter closure. Do not
    // retire its independently open indoor neighbour or inherit indoor hours.
    const extraOutdoor=snapshot.market==="fi"&&secondaryOutdoorRoute(facility,now);
    if(extraOutdoor){
      if(plan)plan(extraOutdoor.id,"hours","finnish",extraOutdoor.url,undefined,extraOutdoor.through);
      else {
        if(!canStartSource()){onBudgetReached(facility.id);break;}
        const verified=await tryNordicSource(extraOutdoor.section.name+" · hours · "+extraOutdoor.url,async()=>{
          const html=await priorPage(extraOutdoor.url)??await sharedDownload(extraOutdoor.url,download===sourceHtml
            ? address=>readFinnishPage(address,{fetchImpl}) : requiredPage);
          const next=structuredClone(facility);
          applySecondaryOutdoorClosure(next,html,checkedAt);
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[next]});
          return next.sections[1];
        },finnishFailures,report);
        if(verified){
          facility.sections[1]=verified;
          candidate.facilities[index]=structuredClone(facility);
          candidate.generatedAt=checkedAt;
        }
      }
    }
    const route = nordicRoute(snapshot.market, facility, now, frederiksbergInScope);
    if (!route) {
      // A retained Finnish listing can have a different timetable identity
      // while independently reviewed equipment and visitor pages still match.
      if (snapshot.market === "fi" && !await refreshFilters(facility, index, true)) break;
      continue;
    }
    if (!await refreshFilters(facility, index)) break;
    // Vestbad Wellness sells individual booked events independently of
    // the two ordinary public swimming sections. The exact public
    // booking page cannot replace either pool's timetable.
    const wellness = snapshot.market === "dk" && vestbadWellnessRoute(facility, now);
    if (wellness) {
      if (plan) plan(wellness.id, "hours", "vestbadWellness", wellness.url, undefined, wellness.through);
      else if (wellness.due && canStartSource()) {
        onDanishTimetableSource(wellness.id, wellness.url);
        const verified = await tryNordicSource(wellness.section.name+" · hours · "+wellness.url, async () => {
          // A failed prior download is still a failure, not permission
          // to retry. Otherwise use one bounded public read.
          const html = await sharedDownload(wellness.url, download === sourceHtml
            ? address => fetchNordicSource(address, {fetchImpl, retries:0, timeoutMs:8000}) : requiredPage);
          const next = structuredClone(facility);
          const updated = applyVestbadWellnessHours(next, html, checkedAt);
          validateMarketCatalogue(snapshot.market, {...candidate,cardThumbnails:undefined,facilities:[next]});
          return updated;
        }, danishFailures, report);
        if (verified) {
          facility.sections[2] = verified;
          candidate.facilities[index] = structuredClone(facility);
          candidate.generatedAt = checkedAt;
        }
      }
    }
    if (route.filtersOnly) continue;
    const { finnishCity, oulu, reykjavik, kopavogur, hafnarfjordur, bergen, stavanger, aarhus, frederiksberg, kai, copenhagen, odense, savoy, mariehamn, finstrom, drammen, norwegian, officialClosure, iceland, danish, finnish, fauskebadet, shared, url, supplementaryUrl } = route;
    const source = { url, checkedAt };
    // A timetable can share a page with separately verified pool amenities.
    // Label the failing collector so a parsing error stays with its own field.
    const sourceField = fauskebadet ? "facts" : officialClosure || savoy || route.karingsund || norwegian?.statusOnly ? "status" : "hours";
    const sourceName = facility.name + " · " + sourceField + " · " + url;
    if (plan) {
      planNordicSections(route, facility, plan);
      continue;
    }
    if (!canStartSource()) {
      onBudgetReached(facility.id);
      report(`Nordic ${snapshot.market}: source refresh budget reached; preserving unprocessed venues`);
      break;
    }
    if (snapshot.market === "dk") onDanishTimetableSource(facility.id, url);
    const { outdoorPool } = route;
    if (outdoorPool) {
      onDanishTimetableSource(outdoorPool.id, gladsaxeOutdoorUrl);
      const verified = await tryNordicSource(`${outdoorPool.name} · status · ${gladsaxeOutdoorUrl}`, () =>
        collectGladsaxeOutdoorEvidence(checkedAt, fetchImpl), danishFailures, report);
      if (verified) {
        outdoorPool.sources.status = verified.status;
        outdoorPool.notices = [...outdoorPool.notices.filter(notice => notice.url !== verified.notice.url ||
          notice.text !== verified.notice.text), verified.notice];
        validateMarketCatalogue(snapshot.market, { ...candidate, cardThumbnails: undefined, facilities: [facility] });
        candidate.facilities[index] = structuredClone(facility);
        candidate.generatedAt = checkedAt;
      }
    }
    if (reykjavik && facility.id === laugardalslaugId) {
      try {
        const notice = await fetchLaugardalslaugAmenityNotice(checkedAt, fetchImpl);
        const notices = replaceLaugardalslaugAmenityNotice(section.notices, notice);
        if (notices !== section.notices) {
          section.notices = notices;
          validateMarketCatalogue(snapshot.market, { ...candidate, cardThumbnails: undefined, facilities: [facility] });
          candidate.facilities[index] = structuredClone(facility);
          candidate.generatedAt = checkedAt;
        }
      } catch (error) {
        report(`${facility.name} · visitor notice · ${sourceDiagnostic(error.message)}`);
      }
    }
    try {
      if (fauskebadet) {
        // One verified page, two independent adjudications. A changed hours
        // panel must not undo new facts, nor may a facts failure block hours.
        const html = await priorPage(url) ?? await fetchNordicSource(url, { fetchImpl });
        for (const kind of ["facts","hours"]) {
          if (kind === "hours" && !route.fauskebadetHours) continue;
          try {
            const next = structuredClone(candidate.facilities[index]);
            const pool = next.sections[0];
            if (kind === "facts") {
              if (!applyFauskebadetFacts(pool,source,parseFauskebadetFacts(html))) continue;
            } else {
              if (pool.sources.hours.checkedAt && !newerSource(source,pool.sources.hours)) continue;
              Object.assign(pool,parseFauskebadetHours(html,source,facility.id),{sources:{...pool.sources,hours:source}});
            }
            validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[next]});
            candidate.facilities[index]=next;
            candidate.generatedAt=checkedAt;
          } catch(error) {
            report(facility.id+" "+kind+": "+sourceDiagnostic(error.message));
          }
        }
        continue;
      } else if (frederiksberg) {
        const parsed = await tryNordicSource(sourceName, async () => {
          // Both audited section pairs share one official edition, fetched once per run.
          const [normal, holiday] = await (frederiksbergPages ??= Promise.all(
            [frederiksbergHoursUrl, frederiksbergHolidayUrl].map(page => fetchNordicSource(page, { fetchImpl }))));
          return parseFrederiksbergBadene(normal, holiday, source, frederiksberg);
        }, danishFailures, report);
        if (parsed === undefined) continue;
        for (const [pool, hours, exceptions] of parsed) Object.assign(pool, { hours, exceptions,
          sources: { ...pool.sources, hours: source, hoursSupplement: { url: frederiksbergHolidayUrl, checkedAt } } });
      } else if (officialClosure) {
        const { closure, status } = await fetchIcelandOfficialClosure(officialClosure, checkedAt, fetchImpl);
        if (section.sources?.status?.url === status.url && !newerSource(status, section.sources.status)) continue;
        Object.assign(section, { closure, sources: { ...section.sources, status } });
        if (facility.id === "is-bjorbodin" && section.visit) {
          // Remove only the two obsolete positive claims, not unrelated visitor information.
          section.visit.notes = (section.visit.notes ?? []).filter(note =>
            note !== "Bókanlegir baðtímar hjá rekstraraðila." && note !== "Spa facilities available.");
        }
      } else if (kai) {
        const [regular, status] = await Promise.all([requiredPage(url), requiredPage(supplementaryUrl)]);
        for (const { section: pool, hours, exceptions, notices } of parseKaiPool(regular, status, source, facility.sections)) {
          if (hours === undefined) {
            pool.notices = notices;
            continue;
          }
          Object.assign(pool, { hours, exceptions, notices, sources: { ...pool.sources, hours: source,
            hoursSupplement: { url: kaiStatusUrl, checkedAt } } });
        }
        const wellness = facility.sections.find(pool => pool.id === kaiPoolId + "-wellness" && pool.reservationOnly);
        if (wellness && kaiWellnessBookingVerified(regular)) Object.assign(wellness.sources, { status: source, booking: source });
      } else if (oulu) {
        const [html, directory] = await Promise.all([requiredPage(url), requiredPage(supplementaryUrl)]);
        const { hours, exceptions, hoursSupplement } = parseOuluPool(html, source, directory);
        Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source,
          ...(hoursSupplement && { hoursSupplement }) } });
      } else if (shared || finnishCity || kopavogur || hafnarfjordur) {
        const html = await (shared ? sharedDownload(url) : requiredPage(url));
        if (hafnarfjordur) reuseFetchedAdmission(facility,index,url,html);
        const parse = reykjavik ? parseReykjavikPool : finnishCity ? parseFinnishCityPool
          : hafnarfjordur ? parseHafnarfjordurPool : parseKopavogurPool;
        const holidays = hafnarfjordur && supplementaryUrl ? await sharedDownload(supplementaryUrl) : undefined;
        const vantaaCurrent = finnishCity && await reviewedVantaaCurrentCalendar(facility,section,html,source,requiredPage,canStartSource);
        const { hours, exceptions, specialHours } = vantaaCurrent || (finnishCity && reviewedEspooCurrentCalendar(facility,section,html,source)) || parse(html, source, facility.id, holidays);
        Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source,
          ...(specialHours && { specialHours }) } });
        if (vantaaCurrent) applyVantaaCurrentDetails(section,facility.id,vantaaCurrent);
      } else if (bergen || stavanger || aarhus) {
        const html = await (bergen ? bergenPage ??= (sharedPages.get(url)?.catch(() => requiredPage(url)) ?? requiredPage(url)) : requiredPage(url));
        if (bergen || stavanger) reuseFetchedAdmission(facility,index,url,html);
        if (bergen) {
          try {
            const active = candidate.facilities[index];
            const accessible = fetchedBergenAccess(active, url, html, checkedAt);
            if (accessible) {
              // Access proof is independent of the hours parser. Keep it
              // even if an otherwise valid page changes its timetable.
              const next = structuredClone(active);
              next.sections[0].amenities.accessible = accessible;
              validateMarketCatalogue(snapshot.market, { ...candidate, cardThumbnails: undefined, facilities: [next] });
              candidate.facilities[index] = next;
              section.amenities.accessible = structuredClone(accessible);
              candidate.generatedAt = checkedAt;
            }
          } catch (error) {
            report(facility.id + " · accessibility reuse · " + sourceDiagnostic(error.message));
          }
        }
        const { hours, exceptions } = bergen ? parseBergenPool(html, source, facility.id)
          : aarhus ? parseAarhusPool(html, source, facility.id)
          : { hours: parseStavangerPool(html, source, facility.id, section), exceptions: [] };
        Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source } });
      } else if (drammen) {
        const { hours, exceptions, posterSource } = await fetchDrammenProgramme(facility.id, checkedAt, fetchImpl);
        Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source, hoursSupplement: posterSource } });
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
        let hallPage;
        const parsed = await tryNordicSource(sourceName, async () => {
          if (norwegian.collectTimetable) return norwegian.collectTimetable(source, fetchImpl,{norwegianBrowser,canStartSource,sourceDeadline});
          const extraHtml = norwegian.sharedSupplement
            ? await sharedDownload(norwegian.extraUrl, address => fetchNordicSource(address, { fetchImpl }))
            : norwegian.extraUrl ? await priorPage(norwegian.extraUrl) ?? await fetchNordicSource(norwegian.extraUrl, { fetchImpl }) : undefined;
          hallPage = extraHtml;
          try {
            const html = await priorPage(url) ?? await fetchNordicSource(url, { fetchImpl });
            reuseFetchedAdmission(facility,index,url,html);
            return norwegian.parse(html, source, facility.id, extraHtml);
          } catch (error) {
            if (!norwegian.browser || !isBrowserFallbackError(error, url)) throw error;
            const rendered = await norwegianBrowser(url, "text", "GET");
            if (rendered === undefined) throw error;
            return norwegian.parse(rendered, source, facility.id, extraHtml);
          }
        }, norwegianFailures, report);
        if (parsed === undefined) continue;
        if (hallPage && facility.id === risengaEvidenceId) {
          try {
            if (await refreshRisengaEvidence(section, checkedAt, fetchImpl, hallPage)) candidate.generatedAt = checkedAt;
          } catch (error) {
            report("Risenga visitor timetable · " + sourceDiagnostic(error.message));
          }
        }
        if (parsed.closure) {
          section.closure = parsed.closure;
          section.sources = { ...section.sources, status: source };
        } else if (!parsed.hours.length && !parsed.exceptions?.length) {
          throw new Error("No usable timetable or dated exceptions");
        } else if (parsed.hours.length === 0) {
          const exceptions = parsed.exceptions ?? [];
          section.exceptions = exceptions;
          // The planner resolves dated exceptions against an hours group.
          // These operators supplied no ordinary timetable, so leave all
          // ordinary days unknown, not closed or open. Do not refresh the
          // provenance of any separately verified ordinary timetable.
          if (!section.hours.some(group => group.kind === "swim" &&
            group.label !== norwegianHolidayProgramme) && exceptions.length) {
            section.hours = [...section.hours.filter(group => group.label !== norwegianHolidayProgramme), {
              label: norwegianHolidayProgramme, kind: "swim", week: Array(7).fill(null), notes: [], source,
            }];
            if (section.hours.length === 1) section.sources = { ...section.sources, hours: source };
          }
        } else {
          // Ordinary-only sources may add precautionary, scoped defaults
          // only on days not covered by a separately published exception.
          const defaults = parsed.exceptions ?? [];
          const matchesProgramme = (item, fallback) => (!item.kind || item.kind === fallback.kind) && (!item.label || item.label === fallback.label);
          const coverage = (item, fallback) => item.from <= fallback.from && item.to >= fallback.to && matchesProgramme(item, fallback);
          const existing = norwegian.ordinaryOnly ? section.exceptions.filter(item =>
            !item.unconfirmed || item.intervals || item.cap !== undefined || item.floor !== undefined ||
            !defaults.some(fallback => item.kind === fallback.kind && item.label === fallback.label &&
              item.from === fallback.from && item.to === fallback.to)) : [];
          const exceptions = norwegian.ordinaryOnly ? [...existing, ...defaults.filter(fallback =>
            fallback.from === fallback.to && fallback.unconfirmed && !existing.some(item => coverage(item, fallback)))] : defaults;
          Object.assign(section, { hours: parsed.hours, exceptions,
            sources: { ...section.sources, hours: source,
              ...(parsed.hoursSupplement && { hoursSupplement: parsed.hoursSupplement }) } });
          norwegian.applyAccess?.(section, parsed);
          applyBakkenteigenVisitorFacts(snapshot.market, facility, section, source);
          const correction = parsed.visitNoteReplacement;
          if (correction && section.visit?.notes?.includes(correction.before)) {
            section.visit.notes = [...new Set(section.visit.notes.map(note => note === correction.before ? correction.after : note))];
          }
        }
      } else if (iceland) {
        // Wired Icelandic pools: resilient fetch (16 s timeout, retries
        // honouring Retry-After) with per-venue isolation. A failed fetch
        // or a throwing parser logs, counts as failed, and keeps the prior
        // section verbatim — it never stops the batch or wipes last-good
        // hours. Entries with extraUrl (the Garðabær hub notice)
        // fetch it inside the SAME per-venue try/catch and pass it as the
        // 4th parse argument; either fetch failing fails the venue.
        // Exceptions-only results (hours []) keep the venue's ordinary
        // hours and publish only their dated exceptions, as in Norway.
        // The 3 Hafnarfjörður venues never reach this branch: the
        // pre-existing hafnarfjordur handler above runs first for them.
        const parsed = await tryNordicSource(sourceName, async () => {
          const request = async (target, options) => {
            const response = await fetchImpl(target, options);
            if (response.headers.get("refresh") !== null) {
              await response.body?.cancel();
              throw new Error("Icelandic timetable response requests a redirect");
            }
            if (response.ok && /^text\/html\b/iu.test(response.headers.get("content-type") ?? "")) {
              assertVisibleIcelandHoursDocument(await readSourceResponse(response.clone(), "html"));
            }
            return response;
          };
          if (iceland.collect) return iceland.collect(source, { fetchImpl: request });
          const html = assertVisibleIcelandHoursDocument(await fetchNordicSource(url, { fetchImpl: request }));
          reuseFetchedAdmission(facility,index,url,html);
          let extra;
          if (iceland.extra) {
            // Fjallabyggð’s two venue slices share the same reviewed posters.
            if (!icelandSupplement.has(iceland.extra)) icelandSupplement.set(iceland.extra, iceland.extra({ fetchImpl: request, source }));
            extra = await icelandSupplement.get(iceland.extra);
          } else if (iceland.extraUrl) {
            extra = await fetchNordicSource(iceland.extraUrl, { fetchImpl: request });
          }
          return iceland.parse(html, source, facility.id, extra);
        }, icelandFailures, report);
        if (parsed === undefined) continue;
        if (!parsed.hours.length && !parsed.exceptions?.length) throw new Error("No usable timetable or dated exceptions");
        const incumbent = Date.parse(section.sources.hours?.checkedAt ?? "");
        if (Number.isFinite(incumbent) && Date.parse(source.checkedAt) < incumbent) continue;
        if (iceland.owns && !iceland.owns(section,source,parsed)) continue;
        const retainedGroups = parsed.hours.length ? parsed.hours : section.hours;
        if (!retainsNamedVerifiedClosures(section,retainedGroups)) {
          throw new Error("Verified named closure would lose its programme; keeping last-good");
        }
        const exceptions = parsed.preserveExistingExceptions ? section.exceptions
          : preserveVerifiedClosures(iceland.retainPriorExceptions?.(section,source) ?? section.exceptions,parsed.exceptions,retainedGroups);
        if (parsed.hours.length === 0) {
          section.exceptions = exceptions;
        } else {
          Object.assign(section, { hours: parsed.hours,exceptions,sources: {
            ...section.sources, hours: source, ...(parsed.specialHours && { specialHours: parsed.specialHours }),
          } });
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
        // Danish 42 identity gate: the fetched page must prove it is
        // this venue before any refreshed hours/facts/prices apply.
        // Throwing here is per-venue isolation: nothing is applied and
        // last-good keeps its original timestamp. Collect-style
        // adapters fetch pages the collector never sees, so for the
        // cohort they must return identity evidence instead (see
        // scripts/danish-42-identity.mjs for the contract).
        const danish42 = isDanish42(candidate.market, facility, section);
        const parsed = await tryNordicSource(sourceName, async () => {
          if (danish.collect) return danish.collect({ fetchImpl, source, section, facility });
          const request = danish42 ? async (destination, options) => {
            const response = await fetchImpl(destination, options);
            if (response.headers.get("refresh") !== null) {
              await response.body?.cancel();
              throw new Error("Official pool page requested a refresh; retain last-good");
            }
            return response;
          } : fetchImpl;
          // Reuse a successful public filter download for the same timetable.
          // Keep the stricter Danish 42 transport and normal retry path separate.
          const evidence = danish42 ? undefined : await priorPage(url);
          const html = evidence ?? await (danish.shareEvidence && !danish42 ? danishSharedPage(url)
            : fetchNordicSource(url, { fetchImpl: request }));
          if (danish42) assertPageVenueIdentity(html, facility, url);
          // The ordinary official timetable response can also carry a
          // separately reviewed tariff. Reuse its exact unchanged
          // article without a new request, independently of timetable
          // interpretation and any separately fetched exceptions.
          reuseFetchedAdmission(facility, index, url, html);
          const extra = danish.extra ? await danish.extra({ fetchImpl, source, html, section, facility, sharedPage: danishSharedPage }) : undefined;
          const programme = danish.parse(html, source, facility.id, extra);
          return danish.retainRegular ? danish.retainRegular(section,programme) : programme;
        }, danishFailures, report);
        if (parsed === undefined) continue;
        if (danish42 && (parsed.identity !== undefined || danish.collect) &&
          !adapterVenueIdentityMatches(parsed.identity, facility)) {
          throw new Error(`${facility.id}: adapter identity evidence does not match catalogue venue; ` +
            "refusing to apply hours/facts/prices, keeping last-good");
        }
        if (!parsed.hours.length && !parsed.exceptions?.length && !parsed.closure) {
          throw new Error("No usable timetable, dated exceptions or closure");
        }
        if (danish42 && parsed.hours.length && !retainsNamedVerifiedClosures(section, parsed.hours)) {
          throw new Error("Named verified closure would lose its programme; keeping last-good hours");
        }
        // A verified closure already on the section is never replaced
        // by a refresh for the cohort.
        if (parsed.closure && !(danish42 && section.closure)) {
          section.closure = parsed.closure;
          if (!parsed.hours.length) section.sources.status = source;
        }
        if (parsed.hours.length === 0) {
          if (parsed.exceptions?.length) {
            section.exceptions = danish42
              ? preserveVerifiedClosures(section.exceptions, parsed.exceptions, section.hours)
              : parsed.exceptions;
          }
        } else {
          Object.assign(section, { hours: parsed.hours,
            exceptions: parsed.preserveExistingExceptions ? section.exceptions
              : danish42 ? preserveVerifiedClosures(section.exceptions, parsed.exceptions, parsed.hours)
              : parsed.exceptions ?? [],
            sources: { ...section.sources, hours: source,
            ...(parsed.hoursSupplement && { hoursSupplement: parsed.hoursSupplement }) } });
          if (parsed.laneSchedule) {
            const lanes = parsed.laneSchedule;
            section.schedules = [...section.schedules.filter(item => item.title !== lanes.title || item.url !== lanes.url), lanes];
          }
          danish.applyDetails?.(facility, section, parsed);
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
        const parsed = await tryNordicSource(sourceName, async () => {
          const read = async address => {
            const cached = await priorPage(address);
            return typeof cached === "string" ? cached : directFinnishHoursPage(address);
          };
          const [html, extraHtml] = finnish.readPages
            ? await finnish.readPages({ fetchImpl, canStartSource, source, priorPage, section,
              ...(Array.isArray(finnish.sharedOrdinaryUrls)&&{readSharedPage: address=>{
                if(!finnish.sharedOrdinaryUrls.includes(address))throw Error("Unreviewed shared Finnish timetable page");
                return read(address);
              }}) })
            : [finnish.fetch ? await finnish.fetch({ fetchImpl }) : await read(url),
              finnish.extra ? await finnish.extra({ fetchImpl }) :
                finnish.extraUrl ? await read(finnish.extraUrl) : undefined];
          const hoursResult = finnish.parse(html, source, facility.id, extraHtml);
          if (finnish.ownsPrevious && !finnish.ownsPrevious(section, hoursResult, now)) throw new Error("Existing reviewed Finnish timetable differs; preserving previous proof");
          const visitor = finnish.visitor?.(section, source);
          return { ...hoursResult, visitor };
        }, finnishFailures, report);
        if (parsed === undefined) continue;
        if (!parsed.hours.length && !parsed.exceptions?.length) throw new Error("No usable timetable or dated exceptions");
        if (finnish.canReplace && !finnish.canReplace(section,parsed,source)) continue;
        if (parsed.hours.length === 0) {
          section.exceptions = parsed.exceptions;
        } else {
          Object.assign(section, { ...parsed.visitor?.fields, hours: parsed.hours, exceptions: parsed.exceptions ?? [],
            sources: { ...section.sources, ...parsed.visitor?.sources, hours: source,
            ...(parsed.hoursSupplement && { hoursSupplement: parsed.hoursSupplement }) } });
          finnish.applyDetails?.(facility, section, parsed);
          if (url === kinnulaR4PoolUrl(facility.id) && isSupersededKinnulaClosure(section.closure)) delete section.closure;
        }
      } else if (route.karingsund) {
        const [opening,pool]=await Promise.all([requiredPage(url),requiredPage(supplementaryUrl)]);
        const closure=parseKaringsundSeason(opening,pool,source);
        if (!newerSource(source,section.sources.status)) continue;
        Object.assign(section,{closure,sources:{...section.sources,status:source}});
      } else if (route.adlon) {
        const [pool,hotel]=await Promise.all([requiredPage(url),requiredPage(supplementaryUrl)]);
        const parsed=parseAdlonGuestHours(pool,hotel,source);
        if(!ownsAdlonGuestHours(section,source))continue;
        Object.assign(section,{hours:parsed.hours,exceptions:parsed.exceptions,sources:{...section.sources,hours:source}});
        // Same exact fingerprint already proves the current admission offer.
        recordNordicTicket(section,adlonTicket,source,true);
      } else if (route.havsvidden) {
        const [english, swedish] = await Promise.all([requiredPage(url), requiredPage(supplementaryUrl)]);
        if (route.havsvidden.edition === 2027) {
          section.hours = confirmHavsvidden2027(english, swedish, source);
        } else {
          confirmHavsviddenHours(english, swedish);
          section.hours[0].source = source;
        }
        section.sources.hours = source;
      } else if (savoy) {
        const [pool, hotel] = await Promise.all([requiredPage(savoyPoolUrl), requiredPage(savoyStatusUrl)]);
        const status = { url: savoyStatusUrl, checkedAt };
        const closure = parseSavoyClosure(pool, hotel, status);
        Object.assign(section, { closure, sources: { ...section.sources, status } });
      } else if (mariehamn) {
        const [regular, holidays] = await Promise.all([
          sharedPages.get(mariebad)?.catch(() => requiredPage(mariebad)) ?? requiredPage(mariebad),
          requiredPage(mariebadExceptions),
        ]);
        const { hours, exceptions, notices } = parseMariebad(regular, holidays, checkedAt, section.exceptions);
        updateMariebadLinks(facility, section, notices);
        Object.assign(section, { hours, exceptions, notices, sources: { ...section.sources, hours: source, status: source,
          hoursExceptions: { url: mariebadExceptions, checkedAt } } });
      } else if (finstrom) {
        const [regular, holidays] = await Promise.all([requiredPage(godby), requiredPage(godbyExceptions)]);
        const { sources, ...schedule } = parseGodby(regular, holidays, checkedAt);
        Object.assign(section, schedule, { sources: { ...section.sources, ...sources } });
      } else if (copenhagen || odense) {
        const html = await sharedDownload(url);
        const operating = copenhagen ? readCopenhagenOperatingNotice(html, source, facility, section) : undefined;
        if (operating?.closed) {
          // A verified site-wide closure takes precedence over the generic
          // weekly table. Keep the last verified schedule and its old stamp.
          applyCopenhagenOperatingNotice(section, operating);
        } else {
          const hours = (copenhagen ? parseCopenhagenPool : parseOdensePool)(html, source);
          const exceptions = facility.id === "dk-oerestad-svoemmehal"
            ? oerestadConfirmedWeekExceptions(section, hours) : section.exceptions;
          Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source } });
          applyCopenhagenOperatingNotice(section, operating, true);
        }
        const { spa } = route;
        if (spa) {
          const spaSource = { url: oebroSpaUrl, checkedAt };
          onDanishTimetableSource(spa.id, oebroSpaUrl);
          const parsed = await tryNordicSource(`${spa.name} · hours · ${oebroSpaUrl}`, async () =>
            parseOebroSpa(await fetchNordicSource(oebroSpaUrl, { fetchImpl }), spaSource), danishFailures, report);
          if (parsed) Object.assign(spa, parsed, { sources: { ...spa.sources, hours: spaSource, booking: spaSource } });
        }
      } else {
        const hours = parseOsloPool(await requiredPage(url), source);
        const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" }).format(now);
        if (!hours.some(window => window.validFrom <= today && today <= window.validTo)) throw new Error("No Oslo timetable covers today");
        Object.assign(section, { hours, sources: { ...section.sources, hours: source } });
      }
      validateMarketCatalogue(snapshot.market, { ...candidate, cardThumbnails: undefined, facilities: [facility] });
      candidate.facilities[index] = facility;
      candidate.generatedAt = checkedAt;
    } catch (error) {
      report(`${sourceName}${supplementaryUrl ? " · " + supplementaryUrl : ""} · ${sourceDiagnostic(error.message)}`);
    }
  }
  onTimingPhase("venueTraversal");
  if (snapshot.market === "fi" && await refreshSuomiLocations({
    candidate, reviewedSeed, checkedAt, plan, canStartSource, sharedDownload, report,
  })) candidate.generatedAt = checkedAt;
  if (await refreshNorefjellBoseter({ candidate, reviewedSeed, checkedAt, plan, canStartSource, sharedDownload, report })) candidate.generatedAt = checkedAt;
  if (await refreshNorefjellSpa({ candidate, reviewedSeed, checkedAt, plan, canStartSource, sharedDownload, report, fetchImpl })) candidate.generatedAt = checkedAt;
  if (await refreshNordicSwimOrganisers({ candidate, reviewedSeed, checkedAt, plan, canStartSource, sharedDownload,
    ordinaryDownload: download === sourceHtml, fetchImpl, report })) {
    candidate.generatedAt = checkedAt;
  }
  if (plan) {
    if (snapshot.market === "is") planReykjavikAdmission(candidate, reviewedSeed, checkedAt, plan);
    return candidate;
  }
  if (snapshot.market === "is" && canStartSource()) {
    try {
      if (await refreshReykjavikAdmission(candidate, reviewedSeed, checkedAt, requiredPage)) candidate.generatedAt = checkedAt;
    } catch (error) {
      report(`Reykjavík swimming pools · ${reykjavikAdmissionUrl} · ${sourceDiagnostic(error.message)}`);
    }
  }
  // Opportunistically confirm outstanding already-reviewed ordinary articles after
  // the normal sources. No schedule change or extra browser/PDF work.
  onTimingPhase("supplementalProgrammes");
  if (enableReviewedRecovery && reviewedSeed && download === sourceHtml && canStartSource()) {
    try {
      await recoverReviewedArticles(candidate, {checkedAt, canStartSource, sourceDeadline, fetchImpl:globalThis.fetch,
        priorPage:url=>sharedPages.has(url)?sharedPages.get(url):undefined,report});
    } catch (error) {
      report("Reviewed article recovery · " + sourceDiagnostic(error.message));
    }
  }
  // No coverage threshold: publish whatever refreshed. A failed venue
  // kept its prior section verbatim above, so a partial run still
  // improves the catalogue — blocking the whole publish would protect
  // nothing. (The 75% guard was deleted 2026-12-09; no percentage
  // check anywhere in this branch may stop data reaching the site.)
  onTimingPhase("reviewedArticleRecovery");
  if (applyCopenhagenLiftFacts(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (applyGladsaxeVisitorFacts(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (applyFunenVisitorFacts(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (applyMariagerfjordVisitorFacts(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  const photoSeed = (candidate.market === "dk" || candidate.market === "is") && reviewedSeed
    ? new Map(reviewedSeed.facilities.map(facility => [facility.id, facility])) : undefined;
  if (applyReviewedPhotos(candidate.facilities, undefined, (facility,section) => {
    if (candidate.market === "is") {
      const adapter = icelandPools.find(entry=>entry.id===facility.id);
      if (adapter?.destination) {
        const reviewed = photoSeed?.get(facility.id);
        return matchesReviewedIcelandDestination(adapter,facility,section,reviewed,
          reviewed?.sections.find(s=>s.id===section.id)) ? "append-only" : "skip";
      }
    }
    if (!isDanish42(candidate.market,facility,section)) return "normal";
    const reviewed = photoSeed?.get(facility.id);
    return exactReviewedDanish42Destination(reviewed,reviewed?.sections.find(s => s.id === section.id),facility,section)
      ? "append-only" : "skip";
  })) candidate.generatedAt = checkedAt;
  if (applyDecemberReview(candidate, reviewedSeed, checkedAt)) candidate.generatedAt = checkedAt;
  if(reviewedSeed&&applyAnkerskogen162Receipt(candidate,reviewedSeed,checkedAt))candidate.generatedAt=checkedAt;
  if(reviewedSeed&&applyFarris161Receipt(candidate,reviewedSeed,checkedAt))candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyDaySpa157Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyBookvisit158Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyKleppTickets158Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applySkuretHours158Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyOppkokShared158Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyFlake159Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyPeriode159Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyMunicipal159Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyBritannia160Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applySagene160Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyOutdoor160Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyVestkant160Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyNorefjellBooking157Receipt(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyReviewedGrimseyProgramme(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyReviewedOrimattilaProgramme(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyPeurunkaHolidayProgramme(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyViiluHolidayProgramme(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyHelsinkiTourismHolidayHours(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyRoiskeVisitorProgramme(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyHollolaSpringProgramme(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyOlosaunaJanuaryHours(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && applyLahtiFebruaryClosure(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (retireExpiredDanishYearTickets(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (reviewedSeed && applyReviewedFinnishTickets(candidate, checkedAt, report)) candidate.generatedAt = checkedAt;
  if (reviewedSeed && applyReviewedFinnishTicketDocuments(candidate, checkedAt, report)) candidate.generatedAt = checkedAt;
  if (reviewedSeed && withdrawExpiredFinnishAnnualTickets(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (reviewedSeed && applyLipasReviews(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (reviewedSeed && applyNordicVisitorCopy(candidate, reviewedSeed, checkedAt)) candidate.generatedAt = checkedAt;
  if (retireExpiredNorwegianYearTickets(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (retireSolabadetTariff145(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (retirePublishedBomloPriceNote(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (retirePublishedRakkestadPriceNote(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (retirePublishedSaudaPriceNote(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (retirePublishedKongsbergPriceNote(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (retireIcelandAnnualAdmission(candidate,checkedAt)) candidate.generatedAt=checkedAt;
  if (reviewedSeed && retireReykjavikPredecessor(candidate,reviewedSeed,checkedAt)) candidate.generatedAt=checkedAt;
  if (retirePanoramaSavottaProgramme(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (retireMisidentifiedPanoramaPhotos(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  if (restorePanoramaLabel(candidate, checkedAt)) candidate.generatedAt = checkedAt;
  validateMarketCatalogue(candidate.market, candidate);
  if(snapshot.market==="fi"&&download===sourceHtml&&fetchImpl===globalThis.fetch)
    console.log("Turku source route timing "+JSON.stringify(readFinnishPage.stats()));
  onTimingPhase("staticReviewAndValidation");
  return candidate;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output, cursorFile] = process.argv.slice(2);
  if (!input || !output) throw new Error("Usage: node scripts/prepare-nordic-catalogue.mjs <catalogue.json> <new-candidate-directory> [private-resume-file]");
  const snapshot = JSON.parse(await readFile(input, "utf8"));
  validateMarketCatalogue(snapshot.market, snapshot);
  const reviewedSeed = JSON.parse(await readFile(new URL(`../public/pilots/${snapshot.market}/catalog.v1.json`, import.meta.url), "utf8"));
  // The installed Nordic publisher is a 20-minute systemd service. Keep
  // enough headroom for the last in-flight source and publication when a
  // market has many slow or unavailable sources. This is not a coverage gate.
  const baseRelease = releaseOf(input);
  const resumeAt = cursorFile && await readCursor(cursorFile, snapshot, baseRelease);
  let next;
  const sourceDeadline = performance.now() + 12 * 60 * 1000;
  const diagnostics = [];
  const now = new Date();
  const timing=nordicRunTiming();
  const collect = () => refreshNordicCatalogue(snapshot, {
    now, report(message) { diagnostics.push(message); console.warn(message); },
    reviewedSeed, sourceDeadline, enableReviewedRecovery:true, canStartSource: () => performance.now() < sourceDeadline,
    resumeAt, onBudgetReached: id => { next = id; }, onTimingPhase: timing.phase,
  });
  const candidate = await timing.measure(()=>snapshot.market === "fi"
    ? withFinnishHolidayClubCooldown(collect)
    : collect());
  const index = { version: 1, generatedAt: candidate.generatedAt, statistics: poolStatistics(candidate.facilities), ids: candidate.facilities.map(({ id }) => id).sort() };
  const directory = resolve(output);
  await mkdir(directory);
  await Promise.all([
    writeFile(resolve(directory, "catalog.v1.json"), JSON.stringify(candidate) + "\n", { flag: "wx" }),
    writeFile(resolve(directory, "facility-ids.v1.json"), JSON.stringify(index) + "\n", { flag: "wx" }),
  ]);
  await monitorCandidate(candidate, snapshot, now, diagnostics, refreshNordicCatalogue);
  if (cursorFile) await proposeCursor(cursorFile, candidate, baseRelease, resumeAt, next);
  timing.phase("candidateWriteMonitor");
  console.log("Nordic source timing " + JSON.stringify({market:snapshot.market,...timing.summary()}));
}
