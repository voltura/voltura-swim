import { monitorCandidate } from "./collection-history.mjs";
import { collectLillestrom, lillestromInEdition, lillestromVenue } from "./norwegian-lillestrom-folkebad.mjs";
import { applySelPools, selPoolsThrough, selPoolsUrl, selPoolsVenue } from "./norwegian-sel-pool-hours.mjs";
import { applyHammerfest, fetchHammerfestPage, hammerfestInEdition, hammerfestVenue } from "./norwegian-hammerfest-pair.mjs";
import { applyKarmoyBryneFacts, applyKarmoyBryneHours, fetchBryneSchoolDigest, karmoyBryneSources, karmoyBryneThrough, karmoyBryneVenue } from "./norwegian-karmoy-bryne.mjs";
import { applyRandabergTysvaerFacts, applyRandabergTysvaerHours, randabergTysvaerParts, randabergTysvaerSources, randabergTysvaerVenue } from "./norwegian-randaberg-tysvaer.mjs";
import { applyOvreEikerFacts, applyOvreEikerHours, fetchOvreEikerSchoolDigest, ovreEikerSources, ovreEikerThrough, ovreEikerVenue } from "./norwegian-ovre-eiker.mjs";
import { collectTelemark, telemarkVenue } from "./norwegian-telemark-pool-hours.mjs";
import { applyNaeroysund, naeroysundSources, naeroysundThrough, naeroysundVenue } from "./norwegian-naeroysund-pair.mjs";
import { applyHustadvika, fetchHustadvikaExact, hustadvikaSources, hustadvikaVenue } from "./norwegian-hustadvika-pool-hours.mjs";
import { applyLyngenEdition, collectLyngenEvidence, identifyLyngenVenue } from "./lyngen-pool-hours.mjs";
import { applyTrondelagFacts, applyTrondelagHours, trondelagParts, trondelagSources, trondelagVenue } from "./norwegian-trondelag-visit.mjs";
import { applyRyfylkeFacts, applyRyfylkeHours, fetchSaudaPoster, ryfylkeParts, ryfylkeSources, ryfylkeVenue } from "./norwegian-ryfylke-holiday.mjs";
import { applyDragFacts, checkDragFacts, dragUrl, isDragVenue } from "./norwegian-drag-facts.mjs";
import { applyPolarHoliday, isPolarHolidayVenue, polarHolidayTo, polarUrl } from "./norwegian-polarbadet-holiday.mjs";
import { readCursor, releaseOf, proposeCursor } from "./refresh-cursor.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateMarketCatalogue } from "./market-catalogue.mjs";
import { godby, godbyExceptions, parseGodby } from "./godby-pool.mjs";
import { mariebad, mariebadExceptions, parseMariebad } from "./mariebad.mjs";
import { parseOsloPool } from "./oslo-pool.mjs";
import { kaiHoursUrl, kaiPoolId, kaiStatusUrl, kaiWellnessBookingVerified, oebroSpaId, oebroSpaUrl,
  parseCopenhagenPool, parseKaiPool, parseOebroSpa } from "./copenhagen-pool.mjs";
import { parseOdensePool } from "./odense-pool.mjs";
import { frederiksbergHoursUrl, frederiksbergHolidayUrl, frederiksbergThrough, frederiksbergVenue,
  parseFrederiksbergBadene } from "./frederiksberg-badene-hours.mjs";
import { aarhusHoursUrl, bergenHoursUrl, isBergenPool, parseAarhusPool, parseBergenPool,
  parseStavangerPool, stavangerHoursUrl } from "./nordic-public-hours.mjs";
import { finnishCityPoolUrl, hafnarfjordurPoolUrl, isReykjavikPool, kopavogurHoursUrl, ouluDirectoryUrl, ouluPoolUrl,
  parseFinnishCityPool, parseHafnarfjordurPool, parseKopavogurPool, parseOuluPool, parseReykjavikPool,
  reykjavikHoursUrl } from "./finnish-icelandic-pool-hours.mjs";
import { fetchSourceResponse, readSourceResponse, sourceDiagnostic } from "./source-response.mjs";
import { applyReviewedPhotos } from "./reviewed-photos.mjs";
import { applyGladsaxeVisitorFacts } from "./gladsaxe-visitor-facts.mjs";
import { collectGladsaxeOutdoorEvidence, gladsaxeOutdoorId, gladsaxeOutdoorUrl } from "./gladsaxe-indoor-hours.mjs";
import { applyFunenVisitorFacts, applyFunenVisitorFilters, funenVisitorFilterSource } from "./funen-visitor-facts.mjs";
import { applyMariagerfjordVisitorFacts } from "./mariagerfjord-visitor-facts.mjs";
import { drammenPools, fetchDrammenProgramme } from "./norwegian-drammen-hours.mjs";
import { norwegianPools } from "./norwegian-municipal-pool-hours.mjs";
import { applyBakkenteigenVisitorFacts, isBakkenteigenIdentity } from "./norwegian-bakkenteigen-access.mjs";
import { applyFauskebadetFacts, fauskebadetUrl, isFauskebadet, parseFauskebadetFacts } from "./norwegian-fauskebadet-facts.mjs";
import { isBrowserFallbackError, norwegianBrowserSource } from "./norwegian-browser-source.mjs";
import { fetchIcelandOfficialClosure, icelandOfficialClosures } from "./iceland-official-closure-status.mjs";
import { fetchLaugardalslaugAmenityNotice, laugardalslaugId, replaceLaugardalslaugAmenityNotice } from "./reykjavik-amenity-notice.mjs";
import { icelandPools } from "./iceland-pool-hours-registry.mjs";
import { assertVisibleIcelandHoursDocument } from "./iceland-operating-notices.mjs";
import { refreshReykjavikAdmission, reykjavikAdmissionUrl } from "./reykjavik-admission.mjs";
import { danishPools } from "./danish-pool-hours-registry.mjs";
import { applyCopenhagenLiftFacts } from "./copenhagen-lift-access.mjs";
import { applyCopenhagenPoolFilters, copenhagenPoolFilterSource } from "./copenhagen-pool-filters.mjs";
import { aarhusPoolFilterSource, applyAarhusPoolFilters } from "./aarhus-pool-filters.mjs";
import { applyFinnishPoolFilters, finnishPoolFilterSource } from "./finnish-pool-filters.mjs";
import { applyMunicipalPoolAccess, applyMunicipalPoolFilters, municipalPoolFilterSource } from "./danish-municipal-pool-filters.mjs";
import { applyDanishSpaFilters, danishSpaFilterSource } from "./danish-spa-filters.mjs";
import { aarsId, isAarsSuccessor, migrateAarsSuccessor } from "./aars-successor.mjs";
import { adapterVenueIdentityMatches, assertPageVenueIdentity, danish42CohortIds,
  exactReviewedDanish42Destination } from "./danish-42-identity.mjs";
import { finnishPools } from "./finnish-pool-hours-registry.mjs";
import { allowNordreFolloVisitorReview } from "./nordrefollo-visitor-facts.mjs";
import { isHelsinkiOutdoorDestination, isHelsinkiOutdoorReview } from "./helsinki-outdoor-visitor-facts.mjs";
import { isTurkuVisitorDestination, isTurkuVisitorReview } from "./turku-visitor-facts.mjs";
import { isLahtiVisitorDestination, isLahtiVisitorReview } from "./lahti-visitor-facts.mjs";
import { isVantaaVisitorDestination, isVantaaVisitorReview } from "./vantaa-visitor-facts.mjs";
import { applyPorvooLegacyPoolCorrection } from "./porvoo-pool-facts.mjs";
import { isKouvolaVisitorDestination, isKouvolaVisitorReview } from "./kouvola-visitor-facts.mjs";
import { applyOdensePoolAccessReview } from "./odense-pool-access-review.mjs";
import { applyMuurameMeasuredReview, isMuurameDestination, isMuurameMeasuredReview } from "./muurame-pool-facts.mjs";
import { retireLandalBookingPlaceholder } from "./landal-reception-pass.mjs";
import { correctSondervigBookingLink } from "./lalandia-booking-link.mjs";
import { kinnulaR4PoolUrl, isSupersededKinnulaClosure } from "./finnish-pool-hours-r4.mjs";
import { fetchNordicSource, tryNordicSource } from "./nordic-source-resilience.mjs";

import { parseSavoyClosure, savoyId, savoyPoolUrl, savoyStatusUrl } from "./aland-savoy-status.mjs";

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

// KAI has pool-specific exceptions. Ørestad and the outdoor pools have separate formats.
const copenhagenPools = new Set([
  "dk-bellahoej-svoemmestadion", "dk-emdrup-bad", "dk-frankrigsgade", "dk-hilleroedgade",
  "dk-sundby-bad", "dk-valby", "dk-vesterbro", "dk-oebro-hallen", "dk-tingbjerg",
]);

const norwegianHolidayProgramme = "Avvikende åpningstider";

const newerSource = (review, active) => {
  const reviewedAt = Date.parse(review?.checkedAt ?? "");
  const activeAt = Date.parse(active?.checkedAt ?? "");
  return Number.isFinite(reviewedAt) && (!Number.isFinite(activeAt) || activeAt < reviewedAt);
};

// A dated closure / unconfirmed override is visitor-safety evidence: a
// timetable refresh or seed merge that did not itself parse that date must
// not erase it. Only a same-scope replacement exception supersedes it.
const exceptionKey = entry => [entry.from, entry.to, entry.label ?? "", entry.kind ?? ""].join("|");
const preserveProtectedExceptions = (existing, incoming = []) => {
  const keys = new Set(incoming.map(exceptionKey));
  return [...incoming, ...(existing ?? []).filter(entry =>
    (entry.unconfirmed || entry.intervals?.length === 0) && !keys.has(exceptionKey(entry)))];
};

// Danish 42 scope includes orphaned/transplanted section IDs so a wrong
// parent cannot inherit an approved seed record or gallery by section id.
const isDanish42 = (market, facility, section) => market === "dk" &&
  (danish42CohortIds.has(facility.id) || danish42CohortIds.has(section?.id));

const overlapScope = (entry, closure) =>
  (!entry.kind || !closure.kind || entry.kind === closure.kind) &&
  (!entry.label || !closure.label || entry.label === closure.label);
const shiftDate = (date, offset) => new Date(Date.parse(date + "T00:00:00Z") + offset * 86400000).toISOString().slice(0,10);
function preserveVerifiedClosures(existing, incoming = [], groups = []) {
  const closures = (existing ?? []).filter(entry => entry.intervals?.length === 0 && !entry.unconfirmed);
  if (!closures.length) return preserveProtectedExceptions(existing, incoming);
  const aroundClosures = entry => closures.reduce((pieces, closure) => pieces.flatMap(piece => {
    if (!overlapScope(piece,closure) || piece.from > closure.to || closure.from > piece.to) return [piece];
    const middle = [];
    // A closure for programme A does not settle programme B. For an
    // overlapping rule scoped more broadly than this closure, retain its
    // effect inside the overlap for each other real published programme.
    const fullyCovered = (!closure.kind || piece.kind === closure.kind) &&
      (!closure.label || piece.label === closure.label);
    if (!fullyCovered) {
      const covered = new Set();
      for (const {kind,label} of groups) {
        const scope = {kind,label}, key = JSON.stringify(scope);
        if (!overlapScope(piece,scope) || overlapScope(closure,scope) || covered.has(key)) continue;
        covered.add(key);
        middle.push({...piece,...scope,from:piece.from > closure.from ? piece.from : closure.from,
          to:piece.to < closure.to ? piece.to : closure.to});
      }
    }
    return [
      ...(piece.from < closure.from ? [{...piece,to:shiftDate(closure.from,-1)}] : []),
      ...middle,
      ...(piece.to > closure.to ? [{...piece,from:shiftDate(closure.to,1)}] : []),
    ];
  }),[entry]);
  // An unconfirmed entry takes precedence over a definite closure in the
  // availability model. Carve out all competing entries before appending
  // the exact original closure, retaining non-overlapping days and scope.
  const priorUnknown = (existing ?? []).filter(entry => entry.unconfirmed)
    .flatMap(aroundClosures);
  return [...preserveProtectedExceptions(priorUnknown,incoming.flatMap(aroundClosures)),...closures];
}
// A named old closure only governs the same programme after a refresh.
// Do not publish a renamed or removed scope without an explicit reviewed
// mapping; a renamed row otherwise makes a verified closure invisible.
function retainsNamedVerifiedClosures(section, groups) {
  return section.exceptions.filter(closure => closure.label && closure.intervals?.length === 0 && !closure.unconfirmed)
    .every(closure => {
      const intersects = group => (!group.validFrom || group.validFrom <= closure.to) &&
        (!group.validTo || group.validTo >= closure.from);
      const oldKinds = closure.kind ? [closure.kind] : [...new Set(section.hours.filter(group =>
        group.label === closure.label && intersects(group)).map(group => group.kind))];
      const sameName = groups.filter(group => group.label === closure.label && intersects(group));
      return sameName.length > 0 && oldKinds.every(kind => sameName.some(group => group.kind === kind));
    });
}
const offerKey = entry => JSON.stringify([entry.url,entry.title,entry.scope]);
function applyReviewedDanishAdmission(section, reviewed, checkedAt) {
  const previous = section.admission ?? [];
  const offers = [...previous];
  let changed = false;
  for (const entry of reviewed ?? []) {
    const stamp = Date.parse(entry.checkedAt);
    if (!entry.prices?.length || !Number.isFinite(stamp) || stamp > Date.parse(checkedAt)) continue;
    const matches = offers.flatMap((old,i) => offerKey(old) === offerKey(entry) ? [i] : []);
    if (!matches.length) {
      offers.push(entry);
      changed = true;
    } else if (matches.length === 1 && newerSource(entry,offers[matches[0]])) {
      offers[matches[0]] = entry;
      changed = true;
    }
  }
  if (changed) section.admission = offers;
  return changed;
}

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

// A missing basin inventory may be filled from the reviewed record only when
// the rest of the exact destination still matches. Never replace a different
// non-empty basin inventory or apply another venue's reviewed overlay.
function matchesReviewedIcelandDestination(adapter, facility, section, reviewedFacility, reviewed) {
  if (!adapter?.destination) return true;
  if (adapter.destination(facility,section)) return !reviewed || adapter.destination(reviewedFacility,reviewed);
  return Boolean(!section.pools?.length && reviewed?.pools?.length &&
    adapter.destination(reviewedFacility,reviewed) && adapter.destination(facility,{...section,pools:reviewed.pools}));
}

function applyReviewedSections(candidate, seed, checkedAt, report = console.warn) {
  const validReview = (source, previous) => newerSource(source, previous) &&
    (candidate.market !== "is" || Date.parse(source.checkedAt) <= Date.parse(checkedAt));
  const sections = new Map(seed.facilities.filter(facility =>
    candidate.market !== "dk" || facility.id !== aarsId || isAarsSuccessor(facility))
    .flatMap(facility => facility.sections.map(section => [section.id, { facility, section }])));
  let changed = false;
  for (const facility of candidate.facilities) for (const section of facility.sections) {
    if (candidate.market === "dk" && facility.id === aarsId && !isAarsSuccessor(facility)) continue;
    const reviewedEntry = sections.get(section.id);
    const reviewed = reviewedEntry?.section;
    // Danish 42 identity gate: reviewed hours, facts and prices apply
    // only when the seed entry is provably this venue (name or address
    // match, no municipality conflict), not merely filed under its id.
    // A mismatch applies nothing for the section; last-good stays.
    if (reviewed && isDanish42(candidate.market, facility, section) &&
      !exactReviewedDanish42Destination(reviewedEntry.facility, reviewed, facility, section)) {
      report(`${facility.id}: reviewed seed identity does not match catalogue venue; ` +
        "refusing to apply hours/facts/prices, keeping last-good");
      continue;
    }
    const icelandAdapter = candidate.market === "is" && reviewed
      ? icelandPools.find(entry=>entry.id===facility.id) : undefined;
    if (!matchesReviewedIcelandDestination(icelandAdapter,facility,section,reviewedEntry?.facility,reviewed)) {
      report(facility.id + ": reviewed Icelandic source no longer matches destination; retaining last-good");
      continue;
    }
    if (isKouvolaVisitorReview(reviewed) && (!isKouvolaVisitorDestination(candidate.market, facility, section) ||
      !(Date.parse(reviewed.sources.visit.checkedAt) <= Date.parse(checkedAt)))) continue;
    const lahtiDestination = isLahtiVisitorDestination(candidate.market, facility, section);
    const allowLahtiReview = source => !isLahtiVisitorReview(section, source) ||
      (lahtiDestination && Date.parse(source.checkedAt) <= Date.parse(checkedAt));
    const vantaaDestination = isVantaaVisitorDestination(candidate.market, facility, section);
    const allowVantaaReview = source => !isVantaaVisitorReview(section, source) ||
      (vantaaDestination && Date.parse(source.checkedAt) <= Date.parse(checkedAt));
    const helsinkiOutdoorDestination = isHelsinkiOutdoorDestination(candidate.market, facility, section);
    const allowHelsinkiOutdoorReview = source => !isHelsinkiOutdoorReview(section, source) ||
      (helsinkiOutdoorDestination && Date.parse(source.checkedAt) <= Date.parse(checkedAt));
    const turkuDestination = isTurkuVisitorDestination(candidate.market, facility, section);
    const allowTurkuReview = source => !isTurkuVisitorReview(section, source) ||
      (turkuDestination && Date.parse(source.checkedAt) <= Date.parse(checkedAt));
    const muurameMeasured = isMuurameMeasuredReview(reviewed);
    if (muurameMeasured && (!isMuurameDestination(candidate.market, facility, section) ||
      !(Date.parse(reviewed.sources.poolMeasurements.checkedAt) <= Date.parse(checkedAt)))) continue;
    // The old directory paired the Arnarfjörður pool with a Hornstrandir lodging phone.
    const reykjafjardarlaug = candidate.market === "is" && facility.id === "is-reykjafjardarlaug" && section.id === facility.id;
    const arnar = "https://www.westfjords.is/en/place/reykjafjordur-in-arnarfjordur";
    const mixedDirectory = "https://laug.is/laug/reykjafjardarlaug";
    const reviewedContact = reviewed?.sources?.contact;
    if (candidate.market === "is" && Date.parse(reviewedContact?.checkedAt) <= Date.parse(checkedAt) &&
        newerSource(reviewedContact, section.sources?.contact)) {
      const fields = {};
      for (const key of ["phone", "email"]) {
        const sourceKey = key + "Source";
        if (reviewed.contact?.[key] && reviewed.contact[sourceKey] === reviewedContact.url) {
          fields[key] = reviewed.contact[key];
          fields[sourceKey] = reviewed.contact[sourceKey];
        }
      }
      if (reykjafjardarlaug && reviewedContact.url === arnar && !reviewed.contact?.phone
        && section.contact?.phone === "8921545" && section.contact.phoneSource === mixedDirectory) {
        const { phone: _phone, phoneSource: _phoneSource, ...contact } = section.contact;
        section.contact = contact.email || contact.facebook ? contact : undefined;
        section.sources = { ...section.sources, contact: reviewedContact };
        changed = true;
      }
      if (Object.keys(fields).length) {
        section.contact = { ...section.contact, ...fields };
        section.sources = { ...section.sources, contact: reviewedContact };
        changed = true;
      }
    }
    const grundarfjordur = candidate.market === "is" && facility.id === "is-sundlaug-grundarfjardar" && section.id === facility.id;
    const keepReviewedClosures = candidate.market === "is" || isDanish42(candidate.market, facility, section);
    if (!grundarfjordur && reviewed?.hours?.length && validReview(reviewed.sources?.hours, section.sources?.hours)) {
      if (keepReviewedClosures && !retainsNamedVerifiedClosures(section, reviewed.hours)) {
        report(facility.id + ": named verified closure would lose its programme; keeping last-good hours");
      } else if (candidate.market === "is" && facility.id === "is-bylta" && section.id === facility.id) {
        // A facilities opening table supplies entry hours, not swimming, holidays or visitor facts.
        if (reviewed.hours.every(group => group.kind === "entry") && section.hours.every(group => group.kind === "entry")) {
          section.hours = reviewed.hours;
          section.sources = { ...section.sources, hours: reviewed.sources.hours };
          changed = true;
        }
      } else {
        Object.assign(section, {
          website: reviewed.website,
          hours: reviewed.hours,
          holidays: reviewed.holidays,
          exceptions: keepReviewedClosures ? preserveVerifiedClosures(
            icelandAdapter?.retainPriorExceptions?.(section,reviewed.sources.hours) ?? section.exceptions, reviewed.exceptions, reviewed.hours)
            : reviewed.exceptions,
          ...(!isDanish42(candidate.market, facility, section) && { visit: reviewed.visit ?? section.visit }),
          sources: { ...section.sources, hours: reviewed.sources.hours },
        });
        changed = true;
      }
    }
    if (reviewed && validReview(reviewed.sources?.poolMeasurements, section.sources?.poolMeasurements)) {
      if (muurameMeasured) {
        if (applyMuurameMeasuredReview(section, reviewed)) changed = true;
      } else {
        section.pools = reviewed.pools;
        if (reviewed.poolCount !== undefined) section.poolCount = reviewed.poolCount;
        section.sources = { ...section.sources, poolMeasurements: reviewed.sources.poolMeasurements };
        changed = true;
      }
    }
    if (candidate.market === "is" && facility.id === section.id && reviewed?.admission?.length) {
      // One tariff page can publish different prices for distinct visits or years.
      const admissionKey = ({ url, scope }) => JSON.stringify([url, scope]);
      const admission = new Map((section.admission ?? []).map(item => [admissionKey(item), item]));
      for (const item of reviewed.admission) {
        const key = admissionKey(item);
        if (!validReview(item, admission.get(key))) continue;
        admission.set(key, item);
        section.admission = [...admission.values()];
        changed = true;
      }
    }
    const karingsundSeasonUrl = "https://www.karingsund.ax/oppettider";
    const karingsundSeasonReview = reviewed?.id === "ax-karingsund-resort" && reviewed.sources?.visit?.url === karingsundSeasonUrl;
    const karingsundDestination = candidate.market === "ax" && facility.id === section.id &&
      facility.operator === "Käringsund Resort & Conference" && facility.municipalityCode === "043" &&
      section.address === "Käringsundsvägen 194, 22270 Eckerö" && section.environment === "outdoor" &&
      section.reservationOnly === true && section.website === "https://www.karingsund.ax/aktiviteter/bastu-bad-chillax";
    if (reviewed?.visit && (!karingsundSeasonReview || karingsundDestination &&
      Date.parse(reviewed.sources.visit.checkedAt) <= Date.parse(checkedAt)) && allowLahtiReview(reviewed.sources?.visit) && allowVantaaReview(reviewed.sources?.visit) &&
      allowHelsinkiOutdoorReview(reviewed.sources?.visit) && allowTurkuReview(reviewed.sources?.visit) &&
      allowNordreFolloVisitorReview(candidate.market, facility, section, reviewed.sources?.visit, checkedAt) &&
      validReview(reviewed.sources?.visit, section.sources?.visit)) {
      const links = new Map((reviewed.visit.links ?? []).map(link => [link.url, link]));
      for (const link of section.visit?.links ?? []) if (!links.has(link.url)) links.set(link.url, link);
      if (reykjafjardarlaug && reviewed.sources.visit.url === arnar && links.has(arnar)) links.delete(mixedDirectory);
      const grundarfjordurReviewed = grundarfjordur && reviewed.sources.visit.url === "https://www.grundarfjordur.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamidstod"
        && links.has(reviewed.sources.visit.url);
      if (grundarfjordurReviewed) links.delete("https://www.grundarfjordur.is/is/frettir-og-tilkynningar/sundlaug-grundarfjardar-lokud-yfir-paskana");
      const reviewedNotes = reviewed.visit.notes ?? [];
      if (candidate.market === "is" && facility.id === "is-sundlaugin-solgordum" && section.id === facility.id
        && reviewed.sources.visit.url === "https://sotisummits.is/en/article/a-living-tradition-icelandic-pool-culture-at-soti-lodge/"
        && section.location?.[0] === 66.0525629 && section.location?.[1] === -19.1223727
        && reviewed.location?.[0] === 66.05217 && reviewed.location?.[1] === -19.11775) {
        section.location = reviewed.location;
      }
      if (karingsundSeasonReview && reviewedNotes.some(note => note.startsWith("Poolsäsong 2027 enligt Käringsund:")) &&
        section.closure?.url === karingsundSeasonUrl && section.closure.from === "2026-09-07" && section.closure.to === "2026-12-31" &&
        section.closure.text === "Utepoolerna är stängda för säsongen. Pooldatum för 2027 är ännu inte publicerade." &&
        section.sources.status?.url === karingsundSeasonUrl && section.sources.status.checkedAt === "2026-12-07T14:44:23.842Z") {
        // Correct obsolete copy, not the scope, time span or freshness of the pre-existing closure.
        section.closure = { ...section.closure, text: "Utepoolerna är stängda för säsongen 2026." };
      }
      const byltaGymPassReviewed = candidate.market === "is" && facility.id === "is-bylta" && section.id === facility.id
        && reviewed.sources.visit.url === "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/bylta/"
        && reviewedNotes.includes("Kort í þreksal gilda einnig í Bröttuhlíð á Patreksfirði samkvæmt sveitarfélaginu. Það staðfestir ekki að aðgangur í pott og gufu gildi á báðum stöðum.");
      const replacesNautholsvikPrice = candidate.market === "is" && section.id === "is-nautholsvik" &&
        reviewed.sources.visit.url === "https://reykjavik.is/en/geothermal-beach/fees" &&
        reviewedNotes.some(note => note.startsWith("Adult single admission to the managed bathing facilities is 2,100 ISK"));
      // Only retire exact previously published Center Hotels claims once newer scoped evidence replaces them.
      const midgardurAgeReviewed = candidate.market === "is" && facility.id === "is-midgardur-spa" && section.id === facility.id
        && reviewed.sources.visit.url === "https://www.centerhotels.com/is/hotel-midgardur-reykjavik-midgardur-spa"
        && reviewedNotes.some(note => note.startsWith("Enska síða hótelsins lýsir sérstökum fjölskyldutímum"));
      const thingholtPriceReviewed = candidate.market === "is" && facility.id === "is-thingholt-spa" && section.id === facility.id
        && reviewed.sources.visit.url === "https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa"
        && reviewedNotes.some(note => note.startsWith("Stakur aðgangur kostar 4.500 kr. samkvæmt síðu Þingholts spa."));
      const editionPriceReviewed = candidate.market === "is" && facility.id === "is-reykjavik-edition-spa" && section.id === facility.id
        && reviewed.sources.visit.url === "https://www.marriott.com/en-gb/hotels/hotel-information/fitness-spa-services/rekeb-the-reykjavik-edition/"
        && reviewedNotes.includes("Spa access is 4,350 ISK for hotel guests and 10,000 ISK for non-hotel guests. The spa is for guests aged 18 and over.");
      const askjaPriceReviewed = candidate.market === "is" && facility.id === "is-natura-spa" && section.id === facility.id
        && reviewed.sources.visit.url === "https://www.islandshotel.is/is/hotelin/hotel-reykjavik-askja/reykjavik-spa-askja/"
        && reviewedNotes.some(note => note.startsWith("Íslandshótel and the booking service list different adult prices."));
      const gvendarlaugTuesdayReviewed = candidate.market === "is" && section.id === "is-gvendarlaug"
        && reviewed.sources.visit.url === "https://laugarholl.is/is/sundlaug"
        && reviewedNotes.some(note => note.includes("delays swimming-pool access until 19:00 on Tuesdays for cleaning"));
      const geoSeaHoursReviewed = candidate.market === "is" && section.id === "is-geosea"
        && reviewed.sources.visit.url === "https://www.geosea.is/about-us/geosea"
        && reviewedNotes.some(note => note.includes("íslenska síðan opnun kl. 10:00 og enska kl. 12:00"));
      const highlandSeasonReviewed = candidate.market === "is" && section.id === "is-highland-baths"
        && reviewed.sources.visit.url === "https://highlandbase.is/highland-baths"
        && reviewedNotes.some(note => note.startsWith("The baths page advertises public day entry 1 June to 31 October"));
      const seltjarnarnesMaintenanceReviewed = candidate.market === "is" && section.id === "is-seltjarnarneslaug"
        && reviewed.sources.visit.url === "https://www.seltjarnarnes.is/is/mannlif-nattura/hreyfing-og-utivist/sundlaugin"
        && reviewedNotes.some(note => note.includes("fimm virka daga í maí"));
      const bjarnalaugConflictReviewed = candidate.market === "is" && section.id === "is-bjarnalaug"
        && reviewed.sources.visit.url === "https://www.akranes.is/is/english/sports-and-leisure-activities/swimming-pools"
        && reviewedNotes.some(note => note.includes("ósamræmda vetraropnun"));
      const jadarsbakkalaugTariffReviewed = candidate.market === "is" && section.id === "is-jadarsbakkalaug"
        && reviewed.admission?.some(item =>
          item.url === "https://www.akranes.is/is/gjaldskra-sundlauga/gjaldskra-ithrottamannvirkja"
          && item.prices.includes("Öryrkjar frítt með örorkuskírteini")
          && Date.parse(item.checkedAt) <= Date.parse(checkedAt));
      const kleppjarnsreykjumOpeningReviewed = candidate.market === "is" && section.id === "is-sundlaugin-kleppjarnsreykjum"
        && reviewed.sources.visit.url === "https://borgarbyggd.is/fundargerdir/20079"
        && reviewedNotes.some(note => note.includes("Sveitarstjórn samþykkti tillögu um opnun 12. nóvember 2026"));
      const reykjastrondSeasonReviewed = candidate.market === "is" && section.id === "is-grettislaug-reykjastrond"
        && reviewed.sources.visit.url === "https://www.visitakureyri.is/en/see-and-do/you-can-do-anything/1-32"
        && reviewedNotes.some(note => note.startsWith("Visit Akureyri birtir 08:00–22:00"));
      if (kleppjarnsreykjumOpeningReviewed) {
        const hours = section.hours.filter(group => !(
          group.kind === "swim" && group.label === "Lokað yfir veturinn"
          && group.validFrom === "2026-12-08" && group.validTo === "2027-01-31"
          && group.source?.url === "https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar"
          && group.notes?.includes("Summer-only pool, daily 09:00-18:00, 7 Jun-14 Aug (municipal news says to 18 Aug).")
          && group.week.every(day => Array.isArray(day) && day.length === 0)
        ));
        if (hours.length !== section.hours.length) {
          section.hours = hours;
          if (!hours.length && section.sources.hours.url === "https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar") {
            section.sources.hours = { ...section.sources.hours, checkedAt: "" };
          }
        }
      }
      const priorNotes = (section.visit?.notes ?? []).filter(note =>
        !(grundarfjordurReviewed && note === "Winter hours per the official table: Mon–Fri 07:00–08:00 & 15:00–21:00, Sat 13:00–17:00, Sun closed — resolves the earlier ambiguous table layout.") &&
        !(byltaGymPassReviewed && note === "Kort gilda einnig í Bröttuhlíð á Patreksfirði.") &&
        !(replacesNautholsvikPrice && note.startsWith("Public day access: adults 1,500 kr, children ")) &&
        !(midgardurAgeReviewed && (note === "Bóka þarf aðgang að minnsta kosti sólarhring fyrir heimsókn. Sérstakur fjölskyldutími er í boði." ||
          note === "Family hours 06:00–11:00 ages 6–12 with an adult, from 11:30 ages 14+ with an adult — the overview page says 'adults', flagging an inconsistency.")) &&
        !(editionPriceReviewed && note === "Day visitors yes: non-residents 10,000 ISK/day, residents 4,350 ISK, free with a 30+ min treatment. Age 18+.") &&
        !(askjaPriceReviewed && note === "Admission 6,900 ISK, hotel guests 3,800 ISK; last admission 30 minutes before closing.") &&
        !(gvendarlaugTuesdayReviewed && note === "Þrif á þriðjudögum — laugin opnar aftur 18-22.") &&
        !(geoSeaHoursReviewed && note === "Vetraropnun á forsíðu: mán-fim 16:00-22:00, fös-sun 12:00-22:00.") &&
        !(highlandSeasonReviewed && note === "Almennur aðgangur frá 15. júní til 30. september. Athugaðu færð og lausa tíma.") &&
        !(seltjarnarnesMaintenanceReviewed && note === "Sundleikfimi 4x í viku. Árleg 5 vikna vorlokun í maí.") &&
        !(bjarnalaugConflictReviewed && note === "12.5 m indoor pool with outdoor hot tub; winter only for the public (Sep–end Apr), Sat–Sun 10:00–15:00; water 33–34°C.") &&
        !(jadarsbakkalaugTariffReviewed && note === "Children free until 1 June of the year they turn 16; disabled and seniors 50% off.") &&
        !(kleppjarnsreykjumOpeningReviewed && note === "Summer only: 7 Jun–14 Aug, daily 09:00–18:00; closed the rest of the year.") &&
        !(reykjastrondSeasonReviewed && (note.startsWith("No operator website found — Facebook 'Reykir Grettislaug' only;") ||
          note === "Do NOT confuse with Grettislaug á Reykhólum (reykholar.is) — a different venue, not in this batch.")) &&
        !(thingholtPriceReviewed &&
          note === "Day visitors yes, 4,500 kr (groups of 6+ 4,700 kr incl. sparkling/beer). Age 18+; 12+ 08:00–11:00 with an adult."));
      section.visit = {
        notes: [...new Set([...priorNotes, ...reviewedNotes])],
        links: [...links.values()],
      };
      section.sources = { ...section.sources, visit: reviewed.sources.visit };
      changed = true;
    }
    if (isDanish42(candidate.market, facility, section) &&
      applyReviewedDanishAdmission(section, reviewed?.admission, checkedAt)) changed = true;
    // The operator's advance-booking requirement applies only to Grandi Spa, not all Center Hotels.
    // Carry it into the active catalogue without replacing timetables, notices or newer booking evidence.
    const grandiPolicy = "https://www.centerhotels.com/is/hotel-grandi-reykjavik/grandi-spa";
    const grandiBooking = "https://www.sinna.is/en/grandispa";
    if (candidate.market === "is" && facility.id === "is-grandi-spa" && section.id === facility.id
      && facility.operator === "Center Hotels"
      && reviewed?.reservationOnly === true && reviewed.sources?.booking?.url === grandiPolicy
      && validReview(reviewed.sources.booking, section.sources?.booking)) {
      const link = reviewed.booking?.find(item => item.url === grandiBooking);
      if (link) {
        section.reservationOnly = true;
        section.booking = [link, ...(section.booking ?? []).filter(item => item.url !== link.url)];
        section.sources = { ...section.sources, booking: reviewed.sources.booking };
        changed = true;
      }
    }
    if (applyPorvooLegacyPoolCorrection(candidate.market, facility, section, reviewed, checkedAt)) changed = true;
    if (applyOdensePoolAccessReview(candidate.market, facility, section, reviewed, checkedAt)) changed = true;
    if (retireLandalBookingPlaceholder(candidate.market, facility, section, reviewed, checkedAt)) changed = true;
    if (correctSondervigBookingLink(candidate.market, facility, section, reviewed, checkedAt)) changed = true;
    for (const [key, amenity] of Object.entries(reviewed?.amenities ?? {})) {
      if (!allowLahtiReview(amenity.source) || !allowVantaaReview(amenity.source) ||
        !allowHelsinkiOutdoorReview(amenity.source) || !allowTurkuReview(amenity.source) ||
        !allowNordreFolloVisitorReview(candidate.market, facility, section, amenity.source, checkedAt) ||
        !validReview(amenity.source, section.amenities?.[key]?.source)) continue;
      section.amenities = { ...section.amenities, [key]: amenity };
      changed = true;
    }
  }
  return changed;
}

export async function refreshNordicCatalogue(snapshot, { download = sourceHtml, now = new Date(), report = console.warn,
  reviewedSeed, fetchImpl = globalThis.fetch,
  norwegianBrowser = norwegianBrowserSource, canStartSource = () => true,
  plan, resumeAt, onBudgetReached = () => {}, onDanishTimetableSource = () => {}, onDanishFilterSource = () => {} } = {}) {
  validateMarketCatalogue(snapshot.market, snapshot);
  const candidate = structuredClone(snapshot);
  const checkedAt = now.toISOString();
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
  let ovreEikerSharedPage;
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
  let hammerfestIndex;
  let selPoolsPage;
  let naeroysundOperations;
  let bergenPage;
  let frederiksbergPages;
  const frederiksbergInScope = snapshot.market === "dk" &&
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(now) <= frederiksbergThrough;
  const sharedPages = new Map();
  const sharedDownload = (url, load = requiredPage) => {
    if (!sharedPages.has(url)) sharedPages.set(url, load(url));
    return sharedPages.get(url);
  };
  // Resume at the first unattempted source after a partial run. Rotate
  // traversal only, not the public catalogue or any last-good timestamps.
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
    const telemark = telemarkVenue(snapshot.market,facility,section);
    if (telemark) {
      if (plan) { plan(section.id, "venue", "telemark", section.sources.hours.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        if (await collectTelemark(telemark,section,checkedAt,fetchImpl)) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report(facility.id+" municipal swim: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    const hammerfest=hammerfestVenue(snapshot.market,facility,section);
    if(hammerfest) {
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
          fetchHammerfestPage(hammerfest,fetchImpl),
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
    if(trondelag) {
      if (plan) { plan(section.id, "venue", "trondelag", section.sources.hours.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now);
      const pages=new Map();
      const page=key=>{
        if(!pages.has(key))pages.set(key,fetchNordicSource(trondelagSources[key],{fetchImpl}));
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
        html=await fetchNordicSource(karmoyBryneSources[karmoyBryne],{fetchImpl});
      } catch(error) {
        report(facility.id+" municipal source: "+sourceDiagnostic(error.message));
        continue;
      }
      for(const kind of ["hours","visitor facts"]) {
        if(kind==="hours"&&today>karmoyBryneThrough(karmoyBryne)) continue;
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
      if (plan) { plan(section.id, "venue", "ovreEiker", section.sources.hours.url); continue; }
      if(!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now);
      let html;
      try {
        ovreEikerSharedPage??=fetchNordicSource(ovreEikerSources.venue,{fetchImpl});
        html=await ovreEikerSharedPage;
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
      if(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now)>selPoolsThrough) continue;
      if (plan) { plan(section.id, "venue", "selPools", section.sources.hours.url); continue; }
      if(!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        selPoolsPage??=fetchNordicSource(selPoolsUrl,{fetchImpl});
        const html=await selPoolsPage;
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
      if(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now)>naeroysundThrough) continue;
      if (plan) { plan(section.id, "venue", "naeroysund", section.sources.hours.url); continue; }
      if(!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        const page=key=>{
          const expected=naeroysundSources[key];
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
        naeroysundOperations??=page("ops");
        const ops=await naeroysundOperations;
        const info=naeroysund==="k"?await page("info"):undefined;
        if(applyNaeroysund(naeroysund,{venue,ops,info},section,checkedAt)) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report(facility.id+" Nærøysund swim: "+sourceDiagnostic(error.message));
      }
      continue;
    }
    if (isPolarHolidayVenue(snapshot.market, facility, section)) {
      if (new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(now)>polarHolidayTo) continue;
      if (plan) { plan(section.id, "venue", "polar", section.sources.hours.url); continue; }
      if (!canStartSource()) {
        onBudgetReached(facility.id);
        report("Nordic no: source refresh budget reached; preserving unprocessed venues");
        break;
      }
      try {
        const html=await fetchNordicSource(polarUrl,{fetchImpl});
        if (applyPolarHoliday(html,section,{url:polarUrl,checkedAt})) {
          validateMarketCatalogue(snapshot.market,{...candidate,cardThumbnails:undefined,facilities:[facility]});
          candidate.facilities[index]=facility;
          candidate.generatedAt=checkedAt;
        }
      } catch(error) {
        report("Polarbadet holiday programme: " + sourceDiagnostic(error.message));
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
        checkDragFacts(await fetchNordicSource(dragUrl, { fetchImpl }));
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
    const finnishCity = snapshot.market === "fi" && finnishCityPoolUrl(facility.id);
    const oulu = snapshot.market === "fi" && ouluPoolUrl(facility.id);
    const reykjavik = snapshot.market === "is" && isReykjavikPool(facility.id);
    const kopavogur = snapshot.market === "is" && kopavogurHoursUrl(facility.id);
    const hafnarfjordur = snapshot.market === "is" && hafnarfjordurPoolUrl(facility.id);
    const bergen = snapshot.market === "no" && isBergenPool(facility.id) && section.website === bergenHoursUrl;
    const stavanger = snapshot.market === "no" && stavangerHoursUrl(facility.id);
    const aarhus = snapshot.market === "dk" && aarhusHoursUrl(facility.id);
    const frederiksberg = frederiksbergInScope && frederiksbergVenue(facility);
    const oslo = snapshot.market === "no" && /^https:\/\/www\.oslo\.kommune\.no\/natur-kultur-og-fritid\/svommehaller-i-oslo\/[a-z0-9-]+\/$/u.test(section.website);
    const kai = snapshot.market === "dk" && facility.id === kaiPoolId;
    const copenhagen = snapshot.market === "dk" && copenhagenPools.has(facility.id)
      && /^https:\/\/svoemkbh\.kk\.dk\/(?:swimming-facilities\/swimming-centres|svoemmeanlaeg\/svoemmehaller)\/[a-z-]+$/u.test(section.website);
    const odense = snapshot.market === "dk" && facility.municipalityCode === "461"
      && /^https:\/\/odense-idraetspark\.dk\/aabningstider-og-info\/svoemmehallen-(?:bolbro|hoejme|klosterbakken|universitetet)$/u.test(section.website);
    const savoy = snapshot.market === "ax" && facility.id === savoyId && section.website === savoyPoolUrl;
    const mariehamn = facility.id === "ax-mariebad" && section.website === mariebad;
    const finstrom = facility.id === "ax-alands-idrottscenter" && section.website === godby;
    const drammen = snapshot.market === "no" && drammenPools.get(facility.id);
    const norwegian = snapshot.market === "no" ? norwegianPools.find(entry => entry.id === facility.id) : undefined;
    if (norwegian?.id === "no-bakkenteigen-svommehall" && !isBakkenteigenIdentity(facility, section)) continue;
    if (norwegian?.through && new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" }).format(now) > norwegian.through) continue;
    const officialClosure = snapshot.market === "is" && icelandOfficialClosures.find(entry => entry.id === facility.id);
    const iceland = snapshot.market === "is" ? icelandPools.find(entry => entry.id === facility.id) : undefined;
    if (iceland?.destination && !iceland.destination(facility,section)) continue;
    const danish = snapshot.market === "dk" ? danishPools.find(entry => entry.id === facility.id) : undefined;
    const finnish = snapshot.market === "fi" ? finnishPools.find(entry => entry.id === facility.id) : undefined;
    if (finnish?.matches && !finnish.matches(facility,section)) continue;
    const fauskebadet = isFauskebadet(snapshot.market, facility, section);
    const copenhagenFilters = copenhagenPoolFilterSource(snapshot.market, facility, section);
    const aarhusFilters = aarhusPoolFilterSource(snapshot.market, facility, section);
    const finnishFilters = finnishPoolFilterSource(snapshot.market, facility, section);
    const municipalFilters = municipalPoolFilterSource(snapshot.market, facility, section);
    const spaFilters = danishSpaFilterSource(snapshot.market, facility, section);
    const filterUrl = copenhagenFilters?.url ?? aarhusFilters?.url ?? finnishFilters?.url ?? municipalFilters?.url ?? spaFilters?.url ??
      funenVisitorFilterSource(snapshot.market, facility, section);
    const filterSources = filterUrl ? [{ url: filterUrl }] : [];
    if (municipalFilters?.access) filterSources.push({ url: municipalFilters.access.url, access: municipalFilters.access });
    for (const { url: factsUrl, access } of filterSources) {
      if (plan) {
        const keys = finnishFilters && Object.keys({ ...finnishFilters.amenities, ...finnishFilters.absent });
        plan(section.id, "filters", finnishFilters ? "finnishPoolFilters" : "danishFilters", factsUrl, keys);
        continue;
      }
      if (!canStartSource()) break;
      const verified = await tryNordicSource(`${facility.name} · filters · ${factsUrl}`, async () => {
        const draft = structuredClone(facility);
        const html = await sharedDownload(factsUrl, (municipalFilters || spaFilters) && download === sourceHtml
          ? url => fetchNordicSource(url, { fetchImpl, retries: 0 })
          : requiredPage);
        if (access) applyMunicipalPoolAccess(access, draft.sections[0], html, checkedAt);
        else if (copenhagenFilters) applyCopenhagenPoolFilters(copenhagenFilters, draft.sections[0], html, checkedAt);
        else if (aarhusFilters) applyAarhusPoolFilters(aarhusFilters, draft.sections[0], html, checkedAt);
        else if (finnishFilters) applyFinnishPoolFilters(finnishFilters, draft.sections[0], html, checkedAt);
        else if (municipalFilters) applyMunicipalPoolFilters(municipalFilters, draft.sections[0], html, checkedAt);
        else if (spaFilters) applyDanishSpaFilters(spaFilters, draft.sections[0], html, checkedAt);
        else applyFunenVisitorFilters(draft, draft.sections[0], html, { url: factsUrl, checkedAt });
        validateMarketCatalogue(snapshot.market, { ...candidate, cardThumbnails: undefined, facilities: [draft] });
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
    const shared = reykjavik ? reykjavikHoursUrl : "";
    if (!fauskebadet && !shared && !finnishCity && !oulu && !kopavogur && !hafnarfjordur && !bergen && !stavanger && !aarhus && !oslo && !kai && !copenhagen && !odense && !mariehamn && !finstrom && !savoy && !norwegian && !drammen && !officialClosure && !iceland && !danish && !finnish && !frederiksberg) continue;
    const url = fauskebadet ? fauskebadetUrl : drammen ? drammen.url : officialClosure ? officialClosure.url : norwegian ? norwegian.url(facility.id) : iceland ? iceland.url : danish ? danish.url : finnish ? finnish.url : kai ? kaiHoursUrl : frederiksberg ? frederiksbergHoursUrl : shared || finnishCity || oulu || kopavogur || hafnarfjordur || aarhus || stavanger || section.website;
    const supplementaryUrl = savoy ? savoyStatusUrl : kai ? kaiStatusUrl : oulu ? ouluDirectoryUrl(facility.id) : mariehamn ? mariebadExceptions : finstrom ? godbyExceptions : undefined;
    const source = { url, checkedAt };
    if (plan) {
      plan(section.id, "hours", officialClosure ? "closure" : snapshot.market + "-timetable", url);
      continue;
    }
    if (!canStartSource()) {
      onBudgetReached(facility.id);
      report(`Nordic ${snapshot.market}: source refresh budget reached; preserving unprocessed venues`);
      break;
    }
    if (snapshot.market === "dk") onDanishTimetableSource(facility.id, url);
    if (snapshot.market === "dk" && facility.id === "dk-gladsaxe-svoemmehal" && facility.municipalityCode === "159") {
      const outdoorPool = facility.sections.find(pool => pool.id === gladsaxeOutdoorId &&
        pool.environment === "outdoor" && pool.website === gladsaxeOutdoorUrl);
      if (outdoorPool) {
        onDanishTimetableSource(outdoorPool.id, gladsaxeOutdoorUrl);
        const verified = await tryNordicSource(`${outdoorPool.name} · ${gladsaxeOutdoorUrl}`, () =>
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
        const facts = parseFauskebadetFacts(await fetchNordicSource(url, { fetchImpl }));
        if (!applyFauskebadetFacts(section, source, facts)) continue;
      } else if (frederiksberg) {
        const parsed = await tryNordicSource(`${facility.name} · ${url}`, async () => {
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
          Object.assign(pool, { hours, exceptions, notices, sources: { ...pool.sources, hours: source,
            hoursSupplement: { url: kaiStatusUrl, checkedAt } } });
        }
        const wellness = facility.sections.find(pool => pool.id === kaiPoolId + "-wellness" && pool.reservationOnly);
        if (wellness && kaiWellnessBookingVerified(regular)) Object.assign(wellness.sources, { status: source, booking: source });
      } else if (oulu) {
        const [html, directory] = await Promise.all([requiredPage(url), requiredPage(supplementaryUrl)]);
        const { hours, exceptions } = parseOuluPool(html, source, directory);
        Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source } });
      } else if (shared || finnishCity || kopavogur || hafnarfjordur) {
        const html = await (shared ? sharedDownload(url) : requiredPage(url));
        const parse = reykjavik ? parseReykjavikPool : finnishCity ? parseFinnishCityPool
          : hafnarfjordur ? parseHafnarfjordurPool : parseKopavogurPool;
        const { hours, exceptions } = parse(html, source, facility.id);
        Object.assign(section, { hours, exceptions, sources: { ...section.sources, hours: source } });
      } else if (bergen || stavanger || aarhus) {
        const html = await (bergen ? bergenPage ??= requiredPage(url) : requiredPage(url));
        const { hours, exceptions } = bergen ? parseBergenPool(html, source, facility.id)
          : aarhus ? parseAarhusPool(html, source, facility.id)
          : { hours: parseStavangerPool(html, source, facility.id), exceptions: [] };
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
        const parsed = await tryNordicSource(`${facility.name} · ${url}`, async () => {
          const extraHtml = norwegian.extraUrl ? await fetchNordicSource(norwegian.extraUrl, { fetchImpl }) : undefined;
          try {
            const html = await fetchNordicSource(url, { fetchImpl });
            return norwegian.parse(html, source, facility.id, extraHtml);
          } catch (error) {
            if (!norwegian.browser || !isBrowserFallbackError(error)) throw error;
            const rendered = await norwegianBrowser(url, "text", "GET");
            if (rendered === undefined) throw error;
            return norwegian.parse(rendered, source, facility.id, extraHtml);
          }
        }, norwegianFailures, report);
        if (parsed === undefined) continue;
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
        const parsed = await tryNordicSource(`${facility.name} · ${url}`, async () => {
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
          let extra;
          if (iceland.extra) {
            // Fjallabyggð’s two venue slices share the same reviewed posters.
            if (!icelandSupplement.has(iceland.extra)) icelandSupplement.set(iceland.extra, iceland.extra({ fetchImpl: request }));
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
        if (facility.id === aarsId && !isAarsSuccessor(facility)) continue;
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
        const parsed = await tryNordicSource(`${facility.name} · ${url}`, async () => {
          if (danish.collect) return danish.collect({ fetchImpl, source, section, facility });
          const request = danish42 ? async (destination, options) => {
            const response = await fetchImpl(destination, options);
            if (response.headers.get("refresh") !== null) {
              await response.body?.cancel();
              throw new Error("Official pool page requested a refresh; retain last-good");
            }
            return response;
          } : fetchImpl;
          const html = await (danish.shareEvidence && !danish42 ? danishSharedPage(url)
            : fetchNordicSource(url, { fetchImpl: request }));
          if (danish42) assertPageVenueIdentity(html, facility, url);
          const extra = danish.extra ? await danish.extra({ fetchImpl, source, html, section, facility, sharedPage: danishSharedPage }) : undefined;
          return danish.parse(html, source, facility.id, extra);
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
        if (finnish.destination && !finnish.destination(facility,section)) continue;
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
          const html = finnish.fetch ? await finnish.fetch({ fetchImpl }) : await fetchNordicSource(url, { fetchImpl });
          const extraHtml = finnish.extra ? await finnish.extra({ fetchImpl }) :
            finnish.extraUrl ? await fetchNordicSource(finnish.extraUrl, { fetchImpl }) : undefined;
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
          if (url === kinnulaR4PoolUrl(facility.id) && isSupersededKinnulaClosure(section.closure)) delete section.closure;
        }
      } else if (savoy) {
        const [pool, hotel] = await Promise.all([requiredPage(savoyPoolUrl), requiredPage(savoyStatusUrl)]);
        const status = { url: savoyStatusUrl, checkedAt };
        const closure = parseSavoyClosure(pool, hotel, status);
        Object.assign(section, { closure, sources: { ...section.sources, status } });
      } else if (mariehamn) {
        const [regular, holidays] = await Promise.all([requiredPage(mariebad), requiredPage(mariebadExceptions)]);
        const { hours, exceptions, notices } = parseMariebad(regular, holidays, checkedAt);
        Object.assign(section, { hours, exceptions, notices, sources: { ...section.sources, hours: source, status: source,
          hoursExceptions: { url: mariebadExceptions, checkedAt } } });
      } else if (finstrom) {
        const [regular, holidays] = await Promise.all([requiredPage(godby), requiredPage(godbyExceptions)]);
        const { sources, ...schedule } = parseGodby(regular, holidays, checkedAt);
        Object.assign(section, schedule, { sources: { ...section.sources, ...sources } });
      } else if (copenhagen || odense) {
        const html = await sharedDownload(url);
        const hours = (copenhagen ? parseCopenhagenPool : parseOdensePool)(html, source);
        Object.assign(section, { hours, sources: { ...section.sources, hours: source } });
        const spa = facility.sections.find(pool => pool.id === oebroSpaId && pool.website === oebroSpaUrl);
        if (spa) {
          const spaSource = { url: oebroSpaUrl, checkedAt };
          onDanishTimetableSource(spa.id, oebroSpaUrl);
          const parsed = await tryNordicSource(`${spa.name} · ${oebroSpaUrl}`, async () =>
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
      report(`${facility.name} · ${url}${supplementaryUrl ? " · " + supplementaryUrl : ""} · ${sourceDiagnostic(error.message)}`);
    }
  }
  if (plan) return candidate;
  if (snapshot.market === "is" && canStartSource()) {
    try {
      if (await refreshReykjavikAdmission(candidate, reviewedSeed, checkedAt, requiredPage)) candidate.generatedAt = checkedAt;
    } catch (error) {
      report(`Reykjavík swimming pools · ${reykjavikAdmissionUrl} · ${sourceDiagnostic(error.message)}`);
    }
  }
  // No coverage threshold: publish whatever refreshed. A failed venue
  // kept its prior section verbatim above, so a partial run still
  // improves the catalogue — blocking the whole publish would protect
  // nothing. (The 75% guard was deleted 2026-12-09; no percentage
  // check anywhere in this branch may stop data reaching the site.)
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
  validateMarketCatalogue(candidate.market, candidate);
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
  const candidate = await refreshNordicCatalogue(snapshot, {
    now, report(message) { diagnostics.push(message); console.warn(message); },
    reviewedSeed, canStartSource: () => performance.now() < sourceDeadline,
    resumeAt, onBudgetReached: id => { next = id; },
  });
  const index = { version: 1, generatedAt: candidate.generatedAt, ids: candidate.facilities.map(({ id }) => id).sort() };
  const directory = resolve(output);
  await mkdir(directory);
  await Promise.all([
    writeFile(resolve(directory, "catalog.v1.json"), JSON.stringify(candidate) + "\n", { flag: "wx" }),
    writeFile(resolve(directory, "facility-ids.v1.json"), JSON.stringify(index) + "\n", { flag: "wx" }),
  ]);
  await monitorCandidate(candidate, snapshot, now, diagnostics, refreshNordicCatalogue);
  if (cursorFile) await proposeCursor(cursorFile, candidate, baseRelease, resumeAt, next);
}
