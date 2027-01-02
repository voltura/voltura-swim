import {norwegianVestkant160Route} from "./norwegian-vestkant160.mjs";
import {norwegianOutdoor160Route} from "./norwegian-outdoor160.mjs";
import {norwegianSagene160Route} from "./norwegian-sagene160.mjs";
import {norwegianBritannia160Route} from "./norwegian-britannia160.mjs";
import {norwegianMunicipal159Route} from "./norwegian-municipal159.mjs";
import {norwegianPeriode159Route} from "./norwegian-periode159.mjs";
import {norwegianFlake159Route} from "./norwegian-flake-slots159.mjs";
import {oppkokShared158Route} from "./oppkok-shared-slots158.mjs";
import {norwegianKleppTicket158Route} from "./norwegian-klepp-tickets158.mjs";
import {norwegianBookvisit158Route} from "./norwegian-bookvisit-slots158.mjs";
import {norwegianDaySpa157Route} from "./norwegian-day-spa157.mjs";
import {danishWaterparkWinter153Route} from "./danish-waterpark-winter153.mjs";
import {brattvagStatusRoute141} from "./norwegian-brattvag-status141.mjs";
import {velledalenStatusRoute137} from "./norwegian-velledalen-status137.mjs";
import {olosaunaJanuaryHours} from "./fi-olosauna-january-hours.mjs";
import {hollolaSpringProgramme} from "./fi-hollola-spring-programme.mjs";
import {yrjonkatuPtvRoute} from "./fi-yrjonkatu-ptv-current-hours.mjs";
import {roiskeVisitorProgramme} from "./fi-roiske-visitor-programme.mjs";
import {helsinkiTourismHolidayRoute} from "./fi-helsinki-tourism-holiday-hours.mjs";
import {viiluHolidayRoute} from "./fi-viilu-holiday-hours.mjs";
import {peurunkaHolidayRoute} from "./fi-peurunka-holiday-hours.mjs";
import {orimattila2027Route} from "./fi-orimattila-2027-hours.mjs";
import {hiltonId,hiltonTransitionAt,hiltonCurrentRoute,hiltonCurrentUrl} from "./iceland-hilton-transition.mjs";
import {vollaHolidayRoute} from "./norwegian-volla-holiday.mjs";
import { adlonGuestRoute, adlonId } from "./aland-adlon-guest-hours.mjs";
import { vandhallaYearEndRoute } from "./danish-vandhalla-yearend.mjs";
import { glamsbjergBudgetRoute } from "./glamsbjerg-closure-budget.mjs";
import { islevPublicRoute } from "./islevbadet-public-hours.mjs";
import { reviewedVantaaStatusUrl } from "./fi-vantaa-current-calendar.mjs";
import { danishBraendesgaardSeasonRoute } from "./danish-braendesgaard-season.mjs";
import { danishKattegatSeasonRoute } from "./danish-kattegat-season.mjs";
import { danishHvidovreSeasonRoute } from "./danish-hvidovre-season.mjs";
import { danishArndalBrolokkeGrenaaRoute } from "./danish-arndal-brolokke-grenaa-hours.mjs";
import { danishWinterSaunaRoute } from "./danish-winter-sauna-access.mjs";
import { danishCurrentSpaScopeRoute } from "./danish-current-spa-scope.mjs";
import { kjellerupMemberRoute } from "./kjellerup-member-programme.mjs";
import { oelgodPosterRoute } from "./oelgod-yearend-poster.mjs";
import { sportsparkWinterRoute } from "./sportspark-winter-programme.mjs";
import { danishP1ResumptionRoute } from "./danish-p1-public-resumption.mjs";
import { danishSpaBookableHoursRoute } from "./danish-spa-bookable-hours.mjs";
import { lalandiaJanuaryRoute } from "./lalandia-holiday-hours.mjs";
import { virumSubscriptionRoute } from "./virum-subscription-hours.mjs";
import { spaReopeningRoute } from "./fi-spa-reopening-hours.mjs";
import { roykenbadetJanuaryRoute } from "./norwegian-roykenbadet-hours.mjs";
import { oygardenJanuaryRoute } from "./norwegian-oygarden-january.mjs";
import { kippermoenCurrentRoute } from "./norwegian-kippermoen-current.mjs";
import { meloyCurrentRoute } from "./norwegian-meloy-current.mjs";
import { austrattCurrentRoute } from "./norwegian-austratt-current.mjs";
import { danishFinalLocalRoute } from "./danish-final-local-renewals.mjs";
import { danishSpecialJanuaryRoute } from "./danish-special-january-renewals.mjs";
import { danishJanuaryRenewalRoute } from "./danish-january-renewals.mjs";
import { fladsaaJanuaryRoute } from "./fladsaa-january-hours.mjs";
import { danishJanuaryRoute } from "./danish-january-pool-hours.mjs";
import { danishJyllingeRenovationRoute } from "./danish-jyllinge-renovation.mjs";
import { danishCurrentWinterRoute } from "./danish-winter-public-current.mjs";
import { maglegaardSchoolRoute } from "./danish-maglegaard-school-hours.mjs";
import { bjorkebadetYearEndRoute } from "./norwegian-bjorkebadet-yearend.mjs";
import { nittedalCalendarRoute } from "./norwegian-nittedal-calendar.mjs";
import { tromsoCalendarRoute } from "./norwegian-tromso-calendar.mjs";
import { solaCurrentRoute } from "./norwegian-sola-current.mjs";
import { lambertseterCurrentRoute } from "./norwegian-lambertseter-current.mjs";
import { kragero2027Route } from "./norwegian-kragero-2027.mjs";
import { vannkantenCurrentRoute } from "./norwegian-vannkanten-current.mjs";
import { jessheimCurrentRoute } from "./norwegian-jessheim-current.mjs";
import { brattvagWinterRoute } from "./norwegian-brattvag-winter.mjs";
import { karingsundSeasonRoute } from "./aland-karingsund-season.mjs";
import { theWellHolidayRoute } from "./norwegian-the-well-holidays.mjs";
import { nordnesCurrentRoute } from "./norwegian-nordnes-hours.mjs";
import { aquaramaWinterRoute } from "./norwegian-aquarama-pool-hours.mjs";
import { billundRoute } from "./billund-calendar.mjs";
import { munkeboHolidayRoute } from "./funen-pool-hours.mjs";
import { moenaRoute } from "./danish-moena-winter-hours.mjs";
import { skienSeasonalRoute } from "./norwegian-skien-seasonal.mjs";
import { vordingborgRoute } from "./danish-vordingborg-hours.mjs";
import { tommerupRoute } from "./danish-tommerup-holidays.mjs";
import { brammingRoute } from "./danish-bramming-hours.mjs";
import { boseiPublicHoursRoute } from "./bosei-public-hours.mjs";
import { videbaekClosureRoute } from "./videbaek-pool-closure.mjs";
import { odsherredYearEndRoute } from "./odsherred-year-end-hours.mjs";
import { danishDetailedRoute } from "./danish-detailed-municipal-hours.mjs";
import { slagelseHolidayRoute } from "./danish-slagelse-source.mjs";
import { isReviewedAlandSite, matchesAlandSite } from "./aland-filter-pages.mjs";
import { havsviddenRoute } from "./aland-havsvidden.mjs";
import { nordicReviewedArticles } from "./nordic-reviewed-articles.mjs";
import { amenityPages } from "./nordic-amenity-pages.mjs";
import { aarsId, isAarsSuccessor } from "./aars-successor.mjs";
import { gladsaxeOutdoorId, gladsaxeOutdoorUrl } from "./gladsaxe-indoor-hours.mjs";
import { godby, godbyExceptions } from "./godby-pool.mjs";
import { mariebad, mariebadExceptions, previousMariebad } from "./mariebad.mjs";
import { kaiHoursUrl, kaiPoolId, kaiStatusUrl, oebroSpaId, oebroSpaUrl } from "./copenhagen-pool.mjs";
import { frederiksbergHoursUrl, frederiksbergVenue } from "./frederiksberg-badene-hours.mjs";
import { aarhusHoursUrl, bergenHoursUrl, isBergenPool, stavangerHoursUrl } from "./nordic-public-hours.mjs";
import { finnishCityPoolUrl, hafnarfjordurHolidayUrl, hafnarfjordurPoolUrl, isReykjavikPool, kopavogurHoursUrl, ouluDirectoryUrl, ouluPoolUrl, reykjavikHoursUrl } from "./finnish-icelandic-pool-hours.mjs";
import { drammenPools } from "./norwegian-drammen-hours.mjs";
import { norwegianWinterRoute } from "./norwegian-winter-hours.mjs";
import { norwegianAuditRenewal } from "./norwegian-audit-renewals.mjs";
import { aukraJanuaryRoute } from "./norwegian-flaa-aukra-hours.mjs";
import { oppkokRoute } from "./oppkok-sauna-hours.mjs";
import { norwegianPools } from "./norwegian-municipal-pool-hours.mjs";
import { isBakkenteigenIdentity } from "./norwegian-bakkenteigen-access.mjs";
import { fauskebadetPool } from "./norwegian-fauskebadet-hours.mjs";
import { fauskebadetUrl, isFauskebadet } from "./norwegian-fauskebadet-facts.mjs";
import { icelandOfficialClosures } from "./iceland-official-closure-status.mjs";
import { heidarborgNotice, heidarborgNoticeActive } from "./heidarborg-reopening-notice.mjs";
import { icelandPools } from "./iceland-pool-hours-registry.mjs";
import { jetsmarkRoute } from "./jammerbugt-pool-hours.mjs";
import { kildeskovRoute } from "./kildeskovshallen-holiday-hours.mjs";
import { danishPools } from "./danish-pool-hours-registry.mjs";
import { hornsyldHolidayRoute } from "./danish-december-public-hours.mjs";
import { randersWaterwellnessRoute } from "./danish-randers-waterwellness-hours.mjs";
import { finnishPools } from "./finnish-pool-hours-registry.mjs";
import { finnishYearEndRoute } from "./finnish-year-end-hours.mjs";
import { kemiSpringRoute } from "./fi-kemi-spring-hours.mjs";
import { publicJanuaryRoute } from "./fi-public-additions.mjs";
import { vesihiisiRoute } from "./rovaniemi-vesihiisi-pool-hours.mjs";
import { p1YearEndRoute } from "./fi-p1-yearend-renewals.mjs";
import { p1JanuaryMunicipalRoute } from "./fi-p1-municipal-january.mjs";
import { pieksamakiSpringRoute } from "./fi-pieksamaki-spring-hours.mjs";
import { winterPostersCurrentRoute } from "./fi-winter-posters-current.mjs";
import { savitaipaleCurrentRoute } from "./fi-savitaipale-current.mjs";
import { finnishSaunaRoute } from "./fi-winter-sauna-renewals.mjs";
import { savoyId, savoyPoolUrl, savoyStatusUrl } from "./aland-savoy-status.mjs";

// KAI has pool-specific exceptions; outdoor pools have separate formats. Ørestad uses its current municipal week.
const copenhagenPools = new Set([
  "dk-bellahoej-svoemmestadion", "dk-emdrup-bad", "dk-frankrigsgade", "dk-hilleroedgade",
  "dk-sundby-bad", "dk-valby", "dk-vesterbro", "dk-oebro-hallen", "dk-tingbjerg", "dk-oerestad-svoemmehal",
]);

// This function resolves identities only. Both dry planning and real collection
// use the same validated destination and the same precedence.
import { lempoistenId,lempoLekiUrl } from "./fi-lempoisten-public-programmes.mjs";
export function nordicRoute(market, facility, now, frederiksbergInScope) {
  const section = facility.sections[0];
  if (market === "ax" && isReviewedAlandSite(facility.id) && !matchesAlandSite(facility)) return;
  if (market === "ax" && facility.id === "ax-karingsund-resort") return karingsundSeasonRoute(facility, now);
  if (market === "ax" && facility.id === adlonId) return adlonGuestRoute(facility,now);
  if (market === "ax" && facility.id === "ax-havsvidden-poolhus") return havsviddenRoute(facility, now);
  const finnishCity = market === "fi" && finnishCityPoolUrl(facility.id);
  const oulu = market === "fi" && ouluPoolUrl(facility.id);
  const reykjavik = market === "is" && isReykjavikPool(facility.id);
  const kopavogur = market === "is" && kopavogurHoursUrl(facility.id);
  const hafnarfjordur = market === "is" && hafnarfjordurPoolUrl(facility.id);
  const bergen = market === "no" && isBergenPool(facility.id) && section.website === bergenHoursUrl;
  const stavanger = market === "no" && stavangerHoursUrl(facility.id);
  const aarhus = market === "dk" && aarhusHoursUrl(facility.id);
  const frederiksberg = frederiksbergInScope && frederiksbergVenue(facility);
  const oslo = market === "no" && /^https:\/\/www\.oslo\.kommune\.no\/natur-kultur-og-fritid\/svommehaller-i-oslo\/[a-z0-9-]+\/$/u.test(section.website);
  const kai = market === "dk" && facility.id === kaiPoolId;
  const copenhagen = market === "dk" && copenhagenPools.has(facility.id)
    && /^https:\/\/svoemkbh\.kk\.dk\/(?:swimming-facilities\/swimming-centres|svoemmeanlaeg\/svoemmehaller)\/[a-z-]+$/u.test(section.website)
    && (facility.id !== "dk-oerestad-svoemmehal" || (
      now >= new Date("2026-12-30T23:00:00Z") &&
      facility.name === "Ørestad Svømmehal" && facility.operator === "Københavns Kommune" &&
      facility.municipalityCode === "101" && facility.sections.length === 1 &&
      section.id === facility.id && section.name === facility.name && section.environment === "indoor" &&
      section.website === "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oerestad-svoemmehal"));
  // Only the current public calendar edition admits a scheduled harbour programme.
  const odenseHarbour = now >= new Date("2026-12-31T13:20:36.758Z") &&
    market === "dk" && facility.id === "dk-odense-havnebad" &&
    facility.name === "Odense Havnebad" && facility.operator === "Odense Idrætspark" &&
    facility.municipality === "Odense" && facility.municipalityCode === "461" && facility.sections.length === 1 &&
    section.id === facility.id && section.name === facility.name && section.address === "Gamle Havnekaj 3, 5000 Odense C" &&
    section.website === "https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad" &&
    section.environment === "outdoor" && section.outdoorStatusRequired === true && !section.reservationOnly;
  const odense = odenseHarbour || market === "dk" && facility.municipalityCode === "461"
    && /^https:\/\/odense-idraetspark\.dk\/aabningstider-og-info\/svoemmehallen-(?:bolbro|hoejme|klosterbakken|universitetet)$/u.test(section.website);
  const savoy = market === "ax" && facility.id === savoyId && section.website === savoyPoolUrl;
  const mariehamn = market === "ax" && facility.id === "ax-mariebad" && [previousMariebad, mariebad].includes(section.website);
  const finstrom = market === "ax" && facility.id === "ax-alands-idrottscenter" && section.website === godby;
  const drammen = market === "no" && drammenPools.get(facility.id);
  const norwegian = market === "no"
    ? norwegianVestkant160Route(facility,now) ?? norwegianOutdoor160Route(facility,now) ?? norwegianSagene160Route(facility,now) ?? norwegianBritannia160Route(facility,now) ?? norwegianMunicipal159Route(facility,now) ?? norwegianPeriode159Route(facility,now) ?? norwegianFlake159Route(facility,now) ?? norwegianKleppTicket158Route(facility,now) ?? norwegianBookvisit158Route(facility,now) ?? norwegianDaySpa157Route(facility,now) ?? vollaHolidayRoute(facility,now) ?? aukraJanuaryRoute(facility,now) ?? roykenbadetJanuaryRoute(facility,now) ?? oygardenJanuaryRoute(facility,now) ?? kippermoenCurrentRoute(facility,now) ?? meloyCurrentRoute(facility,now) ?? austrattCurrentRoute(facility,now) ?? bjorkebadetYearEndRoute(facility,now) ?? nittedalCalendarRoute(facility,now) ?? tromsoCalendarRoute(facility,now) ?? solaCurrentRoute(facility,now) ?? lambertseterCurrentRoute(facility,now) ?? kragero2027Route(facility,now) ?? vannkantenCurrentRoute(facility,now) ?? jessheimCurrentRoute(facility,now) ?? brattvagStatusRoute141(facility,now) ?? brattvagWinterRoute(facility,now) ?? theWellHolidayRoute(facility,now) ?? nordnesCurrentRoute(facility,now) ?? aquaramaWinterRoute(facility,now) ?? oppkokShared158Route(facility,now) ?? oppkokRoute(facility,section,now) ?? skienSeasonalRoute(facility,section,now) ?? velledalenStatusRoute137(facility,now) ?? norwegianWinterRoute(facility.id, now) ??
      norwegianAuditRenewal(facility.id, now) ?? norwegianPools.find(entry => entry.id === facility.id)
    : undefined;
  if (norwegian?.id === "no-bakkenteigen-svommehall" && !isBakkenteigenIdentity(facility, section)) return;
  if (norwegian?.through && new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" }).format(now) > norwegian.through)
    return amenityPages(market, facility).length || nordicReviewedArticles(market, facility, now.toISOString(), true).length
      ? { filtersOnly: true } : undefined;
  if (norwegian?.matches && !norwegian.matches(facility, section)) return norwegian.filtersWhenUnmatched ? { filtersOnly: true } : undefined;
  // The general Heiðarborg page still displays superseded winter hours.
  // Once the newer dated announcement applies, never refresh those hours.
  const afterHeidarborgNotice = market === "is" && facility.id === heidarborgNotice.id && now >= new Date(heidarborgNotice.checkedAt);
  if (afterHeidarborgNotice && !heidarborgNoticeActive(facility, section, now.toISOString())) return { filtersOnly: true };
  const officialClosure = market === "is" && icelandOfficialClosures.find(entry => entry.id === facility.id &&
    (entry.id !== heidarborgNotice.id || afterHeidarborgNotice));
  const formerHiltonRetired=market==="is"&&facility.id===hiltonId&&now>=new Date(hiltonTransitionAt);
  const iceland = market === "is" ? (formerHiltonRetired?hiltonCurrentRoute(facility,section,now):
    icelandPools.find(entry => entry.id === facility.id && (!entry.through || new Intl.DateTimeFormat("en-CA", { timeZone: "Atlantic/Reykjavik" }).format(now) <= entry.through))) : undefined;
  if (formerHiltonRetired && section.website!==hiltonCurrentUrl) return;
  if (iceland?.destination && !iceland.destination(facility,section)) return;
  const danish = market === "dk"
    ? danishWaterparkWinter153Route(facility,now) ?? randersWaterwellnessRoute(facility, now) ?? hornsyldHolidayRoute(facility, now) ?? vandhallaYearEndRoute(facility, now) ?? glamsbjergBudgetRoute(facility, now) ?? islevPublicRoute(facility, now) ?? danishBraendesgaardSeasonRoute(facility, now) ?? danishKattegatSeasonRoute(facility, now) ?? danishHvidovreSeasonRoute(facility, now) ?? danishArndalBrolokkeGrenaaRoute(facility, now) ?? danishWinterSaunaRoute(facility, now) ?? danishCurrentSpaScopeRoute(facility, now) ?? kjellerupMemberRoute(facility, now) ?? oelgodPosterRoute(facility, now) ?? sportsparkWinterRoute(facility, now) ?? danishP1ResumptionRoute(facility, now) ?? lalandiaJanuaryRoute(facility, now) ?? danishSpaBookableHoursRoute(facility, now) ?? virumSubscriptionRoute(facility, now) ?? fladsaaJanuaryRoute(facility, now) ?? danishFinalLocalRoute(facility, now) ?? danishSpecialJanuaryRoute(facility, now) ?? danishJanuaryRenewalRoute(facility, now) ?? danishJyllingeRenovationRoute(facility, now) ?? danishJanuaryRoute(facility, now) ?? danishCurrentWinterRoute(facility, now) ?? maglegaardSchoolRoute(facility, now) ?? slagelseHolidayRoute(facility, now) ?? boseiPublicHoursRoute(facility, now) ?? videbaekClosureRoute(facility, now) ?? odsherredYearEndRoute(facility, now) ?? danishDetailedRoute(facility, now) ?? brammingRoute(facility, now) ?? tommerupRoute(facility, now) ?? vordingborgRoute(facility, now) ?? moenaRoute(facility, now) ?? munkeboHolidayRoute(facility, now) ?? billundRoute(facility, now) ?? kildeskovRoute(jetsmarkRoute(danishPools.find(entry => entry.id === facility.id), now), now)
    : undefined;
  if (danish?.matches && !danish.matches(facility, section)) return { filtersOnly: true };
  // Finite seasonal closure documents cannot establish ordinary hours once
  // their published closure ends. Retain the expired evidence and unanswered
  // hours; allow a separate reviewed successor to be selected, not an
  // identical doomed request for the old seasonal edition on every cycle.
  const finnishDay=market==="fi"?new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Helsinki"}).format(now):"";
  const finnishPool = market === "fi" ? yrjonkatuPtvRoute(facility,now) ?? roiskeVisitorProgramme(facility,now) ?? finnishPools.find(entry => entry.id === facility.id &&
    (!entry.reviewedFrom || finnishDay >= entry.reviewedFrom) &&
    (!entry.finiteSeasonClosure || !entry.through || finnishDay <= entry.through)) : undefined;
  const localEdition = hollolaSpringProgramme(peurunkaHolidayRoute(orimattila2027Route(savitaipaleCurrentRoute(winterPostersCurrentRoute(pieksamakiSpringRoute(publicJanuaryRoute(vesihiisiRoute(finnishPool, now), now), now), now), now), now), now), now);
  const finnish = localEdition
    ? olosaunaJanuaryHours(helsinkiTourismHolidayRoute(viiluHolidayRoute(spaReopeningRoute(kemiSpringRoute(p1JanuaryMunicipalRoute(p1YearEndRoute(finnishSaunaRoute(finnishYearEndRoute(localEdition, now), now), now), now), now), now), now), now), now)
    : undefined;
  if (finnish?.matches && !finnish.matches(facility,section)) return finnish.reviewedFrom ? { filtersOnly: true } : undefined;
  if (finnish?.destination && !finnish.destination(facility, section) ||
      danish && facility.id === aarsId && !isAarsSuccessor(facility)) return { filtersOnly: true };
  const fauskebadet = isFauskebadet(market, facility, section);
  const fauskebadetHours = fauskebadet && fauskebadetPool.due(now) && fauskebadetPool.matches(facility,section);
  const shared = reykjavik ? reykjavikHoursUrl : "";
  if (!fauskebadet && !shared && !finnishCity && !oulu && !kopavogur && !hafnarfjordur && !bergen && !stavanger && !aarhus && !oslo && !kai && !copenhagen && !odense && !mariehamn && !finstrom && !savoy && !norwegian && !drammen && !officialClosure && !iceland && !danish && !finnish && !frederiksberg) return { filtersOnly: true };
  const url = mariehamn ? mariebad : fauskebadet ? fauskebadetUrl : drammen ? drammen.url : officialClosure ? officialClosure.url : norwegian ? norwegian.url(facility.id) : iceland ? iceland.url : danish ? danish.url : finnish ? finnish.url : kai ? kaiHoursUrl : frederiksberg ? frederiksbergHoursUrl : shared || finnishCity || oulu || kopavogur || hafnarfjordur || aarhus || stavanger || section.website;
  const supplementaryUrl = hafnarfjordur && now >= new Date("2026-12-30T00:00:00Z") ? hafnarfjordurHolidayUrl : savoy ? savoyStatusUrl : kai ? kaiStatusUrl : oulu ? ouluDirectoryUrl(facility.id) : mariehamn ? mariebadExceptions : finstrom ? godbyExceptions : undefined;
  const outdoorPool = market === "dk" && facility.id === "dk-gladsaxe-svoemmehal" && facility.municipalityCode === "159" &&
    facility.sections.find(pool => pool.id === gladsaxeOutdoorId && pool.environment === "outdoor" && pool.website === gladsaxeOutdoorUrl);
  const spa = (copenhagen || odense) && facility.sections.find(pool => pool.id === oebroSpaId && pool.website === oebroSpaUrl);
  return { outdoorPool, spa, finnishCity, oulu, reykjavik, kopavogur, hafnarfjordur, bergen, stavanger, aarhus, frederiksberg, kai, copenhagen, odense, savoy, mariehamn, finstrom, drammen, norwegian, officialClosure, iceland, danish, finnish, fauskebadet, fauskebadetHours, shared, url, supplementaryUrl };
}

export function planNordicSections(route, facility, plan) {
  const { url, outdoorPool, spa } = route;
  const section = facility.sections[0];
  if (route.karingsund) return plan(section.id, "status", "karingsund", url, undefined, route.karingsund.through);
  const vantaaStatus = route.finnishCity && reviewedVantaaStatusUrl(facility,section);
  if(vantaaStatus)plan(section.id,"status","finnishCity",vantaaStatus);
  if (route.supplementaryUrl && !route.savoy) {
    plan(section.id, "hoursSupplement", route.adlon ? "adlon" : route.havsvidden ? "havsvidden" : route.kai ? "kai" : route.oulu ? "oulu" : "exceptions", route.supplementaryUrl);
  }
  for (const key of ["finnish","norwegian","iceland"]) {
    const entry = route[key];
    if (entry?.extraUrl && !entry.extra) plan(section.id, "hoursSupplement", key, entry.extraUrl);
    if (key==="finnish"&&entry?.id===lempoistenId&&entry.thirdUrl===lempoLekiUrl)
      plan(section.id,"hoursSupplement",key,lempoLekiUrl);
  }
  if (route.danish?.extraUrl) plan(section.id, "hoursSupplement", "danish", route.danish.extraUrl);
  if (outdoorPool) plan(outdoorPool.id, "status", "gladsaxeOutdoor", gladsaxeOutdoorUrl);
  if (spa) plan(spa.id, "hours", "oebroSpa", oebroSpaUrl);
  if (route.norwegian?.statusOnly) return plan(section.id, "status", "norwegian", url, undefined, route.norwegian.through);
  if (route.danish?.statusOnly) return plan(section.id, "status", "danish", url, undefined, route.danish.through);
  if (route.fauskebadet) {
    if (route.fauskebadetHours) plan(section.id, "hours", "fauskebadet", url, undefined, fauskebadetPool.through);
    return plan(section.id, "facts", "fauskebadet", url);
  }
  if (route.officialClosure || route.savoy) return plan(section.id, "status", "closure", route.supplementaryUrl || url);
  if (route.frederiksberg || route.kai) {
    for (const pool of facility.sections) {
      if (route.kai && pool.reservationOnly) {
        if (pool.id === kaiPoolId + "-wellness") plan(pool.id, "booking", "kaiWellness", url);
      } else plan(pool.id, "hours", route.kai ? "kai" : "frederiksberg", url);
    }
    return;
  }
  const adapter = ["oulu", "reykjavik", "finnishCity", "kopavogur", "hafnarfjordur", "bergen",
    "stavanger", "aarhus", "drammen", "norwegian", "iceland", "danish", "finnish", "mariehamn",
    "finstrom", "havsvidden", "adlon", "copenhagen", "odense"].find(key => route[key]) ?? "oslo";
  plan(section.id, "hours", adapter, url, undefined, route[adapter]?.through);
  for (const field of route[adapter]?.fields ?? []) plan(section.id, field, adapter, url, undefined, route[adapter].through);
  for (const id of route[adapter]?.additionalHours ?? []) {
    if (facility.sections.some(s => s.id === id)) plan(id, "hours", adapter, url, undefined, route[adapter].through);
  }
  for (const id of route.danish?.statusSections ?? []) {
    if (facility.sections.some(s => s.id === id)) plan(id, "status", adapter, route.danish.statusUrl);
  }
}
