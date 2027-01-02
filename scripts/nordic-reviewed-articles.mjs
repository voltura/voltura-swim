import {readHaraldslundAccess136} from "./danish-haraldslund-access136.mjs";
import {readErritsoePool135} from "./danish-erritsoe-pool135.mjs";
import {readFaxePool135} from "./danish-faxe-pool135.mjs";
import {readBaerumDiving134} from "./norwegian-baerum-diving134.mjs";
import {readRandabergPool133} from "./norwegian-randaberg-pool133.mjs";
import {readKlosterbakkenTower133} from "./danish-klosterbakken-tower133.mjs";
import {readBrolokkeGym132} from "./danish-brolokke-gym132.mjs";
import {readBreivikbotnProgramme132} from "./norwegian-breivikbotn-programmes132.mjs";
import {readNordnesOwnerTariff131,nordnesOwnerTariff131Url} from "./norwegian-nordnes-owner-tariff131.mjs";
import {readNordnesGym131} from "./norwegian-nordnes-gym131.mjs";
import {readNorwegianBreivikRental130} from "./norwegian-breivikbotn-rental130.mjs";
import {norwegianNewVenue130Readers} from "./norwegian-new-venue-physical130.mjs";
import {solabadetPublicPanelDigest} from "./norwegian-solabadet-panels129.mjs";
import {norwegianNewVenue129Readers} from "./norwegian-new-venue-physical129.mjs";
import {isEknesTariff123} from "./norwegian-eknes-tariff123.mjs";
import {isDalenTariff121} from "./norwegian-dalen-tariff121.mjs";
import {matchesStavangerTariff121} from "./norwegian-stavanger-tariffs121.mjs";
import {morudTariffUrl,readMorudTariff} from "./danish-morud-tariff120.mjs";
import {danishScopedPhysical111Readers} from "./danish-scoped-physical111.mjs";
import {danishScopedPhysical112Readers} from "./danish-scoped-physical112.mjs";
import {danishScopedPhysical113Readers} from "./danish-scoped-physical113.mjs";
import {danishScopedPhysical114Readers} from "./danish-scoped-physical114.mjs";
import {danishScopedPhysical115Readers} from "./danish-scoped-physical115.mjs";
import {danishScopedPhysical116Readers} from "./danish-scoped-physical116.mjs";
import {danishScopedPhysical117Readers} from "./danish-scoped-physical117.mjs";
import {danishScopedPhysical118Readers} from "./danish-scoped-physical118.mjs";
import {danishScopedPhysical119Readers} from "./danish-scoped-physical119.mjs";
import {danishScopedPhysical120Readers} from "./danish-scoped-physical120.mjs";
import {readValhalBridge121} from "./danish-valhal-bridge121.mjs";
import {danishScopedPhysical121Readers} from "./danish-scoped-physical121.mjs";
import {danishScopedPhysical122Readers} from "./danish-scoped-physical122.mjs";
import {danishScopedPhysical123Readers} from "./danish-scoped-physical123.mjs";
import {danishScopedPhysical124Readers} from "./danish-scoped-physical124.mjs";
import {danishScopedPhysical125Readers} from "./danish-scoped-physical125.mjs";
import {danishScopedPhysical126Readers} from "./danish-scoped-physical126.mjs";
import {danishScopedPhysical127Readers} from "./danish-scoped-physical127.mjs";
import {danishScopedPhysical128Readers} from "./danish-scoped-physical128.mjs";
import {danishScopedPhysical129Readers} from "./danish-scoped-physical129.mjs";
import {danishScopedPhysical137Readers} from "./danish-scoped-physical137.mjs";
import {danishBosei137Readers} from "./danish-bosei-physical137.mjs";
import {danishAeroe138Readers} from "./danish-aeroe-physical138.mjs";
import {danishVorbasse138Readers} from "./danish-vorbasse-physical138.mjs";
import {danishMaribo138Readers} from "./danish-maribo-physical138.mjs";
import {danishHumlehoej139Readers} from "./danish-humlehoej-physical139.mjs";
import {danishVirum139Readers} from "./danish-virum-physical139.mjs";
import {danishSnejbjerg140Readers} from "./danish-snejbjerg-physical140.mjs";
import {danishStoevring140Readers} from "./danish-stoevring-physical140.mjs";
import {danishTerndrup140Readers} from "./danish-terndrup-physical140.mjs";
import {danishSydthy141Readers} from "./danish-sydthy-physical141.mjs";
import {danishFrederikshavn142Readers} from "./danish-frederikshavn-physical142.mjs";
import {danishFrederiksvaerk140Readers} from "./danish-frederiksvaerk-physical140.mjs";
import {danishHoersholm140Readers} from "./danish-hoersholm-physical140.mjs";
import {danishRoenne140Readers} from "./danish-roenne-physical140.mjs";
import {danishStrib140Readers} from "./danish-strib-physical140.mjs";
import {danishEastKilbride145Readers} from "./danish-east-kilbride-gym145.mjs";
import {danishNoerreNebelBaby145Readers} from "./danish-noerre-nebel-baby145.mjs";
import {danishEgelund139Readers} from "./danish-egelund-physical139.mjs";
import {danishNaeshoej139Readers} from "./danish-naeshoej-physical139.mjs";
import {danishSolbjerg139Readers} from "./danish-solbjerg-physical139.mjs";
import {danishScopedPhysical110Readers} from "./danish-scoped-physical110.mjs";
import {sofiebadetScopeUrl,readSofiebadetScope} from "./danish-sofiebadet-scope.mjs";
import {naestvedPublicGymUrl,readNaestvedPublicGym} from "./danish-naestved-public-gym.mjs";
import {aalborgPublicSaunaUrl,readAalborgPublicSauna} from "./danish-aalborg-public-sauna.mjs";
import {braendesgaardRest,readBraendesgaardRest} from "./danish-braendesgaard-rest-source.mjs";
import {koegeRest,readKoegeRest} from "./danish-koege-rest-source.mjs";
import {hillerodTower,readHillerodTower} from "./danish-hillerod-tower-source.mjs";
import {lysengTower,readLysengTower} from "./danish-lyseng-tower-source.mjs";
import {hitra2027TariffUrl,readHitra2027Tariff} from "./norwegian-hitra-2027-tariff.mjs";
import {nyborgRest,readNyborgRest} from "./danish-nyborg-rest-source.mjs";
import {nordvestAccess,readNordvestAccess} from "./danish-nordvest-access-source.mjs";
import {vestbadTower,readVestbadTower} from "./danish-vestbad-tower-source.mjs";
import {jellingGalleryReviews,readJellingGallery} from "./danish-jelling-gallery-source.mjs";
import {giveGalleryReviews,readGiveGallery} from "./danish-give-gallery-source.mjs";
import {alhedeHolidayPoster,readAlhedeHolidayPoster} from "./danish-alhede-holiday-tariff.mjs";
import {themRampUrl,readThemRamp} from "./danish-them-ramp-source.mjs";
import {sauna85RestReviews,readSauna85Rest} from "./danish-sauna85-rest-source.mjs";
import {oebroKurbadMap,readOebroKurbadMap} from "./danish-oebro-kurbad-map.mjs";
import {samsoRestPhoto,readSamsoRest} from "./danish-samso-rest-source.mjs";
import {ringkoebingAccessUrl,readRingkoebingAccess} from "./danish-ringkoebing-access-source.mjs";
import {slotsoebadetRestUrl,readSlotsoebadetRest} from "./danish-slotsoebadet-rest-source.mjs";
import {kokkedalRestUrl,readKokkedalRest} from "./danish-kokkedal-rest-source.mjs";
import { earthLagoonVisiblePriceFingerprint } from "./iceland-earth-lagoon-visible-prices.mjs";
import { vokVisiblePriceFingerprint } from "./iceland-vok-visible-prices.mjs";
import {olafsfjordurRampUrl,readOlafsfjordurRamp} from "./iceland-olafsfjordur-ramp.mjs";
import {agerskovSupplierUrl,agerskovSupplierFingerprint} from "./danish-agerskov-supplier.mjs";
import {sommarland2027CardsUrl,readSommarland2027Cards} from "./norwegian-sommarland-2027-season-cards.mjs";
import {bolgenPeriodCardsUrl,readBolgenPeriodCards} from "./norwegian-bolgen-period-cards.mjs";
import {ostfoldbadet2027TariffUrl,readOstfoldbadet2027Tariff} from "./norwegian-ostfoldbadet-2027-tariff.mjs";
import {nordnes2027TariffUrl,readNordnes2027Tariff} from "./norwegian-nordnes-2027-tariff.mjs";
import {solabadetAccessUrl,readSolabadetRamp} from "./norwegian-solabadet-access.mjs";
import {lustrabadetAccessUrl,readLustrabadetAccess} from "./norwegian-lustrabadet-access.mjs";
import {tysvertunetAccessUrl,readTysvertunetAccess} from "./norwegian-tysvertunet-access.mjs";
import {sorengaAdmissionUrl,readSorengaAdmission} from "./norwegian-sorenga-admission.mjs";
import {grottebadetAccessUrl,readGrottebadetAccess} from "./norwegian-grottebadet-access.mjs";
import {venneslaTariffUrl,readVenneslaTariff} from "./norwegian-vennesla-tariff.mjs";
import {hellulaugAccessUrl,readHellulaugAccess,matchesHellulaugAccessSection} from "./iceland-hellulaug-access.mjs";
import {seljavallalaugAccessUrl,readSeljavallalaugAccess,matchesSeljavallalaugAccessSection} from "./iceland-seljavallalaug-access.mjs";
import {bellahoejOutdoorTariffUrl,readBellahoejOutdoorTariff} from "./danish-bellahoej-outdoor-tariff.mjs";
import {ado2027TariffUrl,readAdo2027Tariff} from "./norwegian-ado-2027-tariff.mjs";
import {lillesandBookupUrl,readLillesandBookup} from "./norwegian-lillesand-bookup.mjs";
import {knapstadBookupUrl,readKnapstadBookup} from "./norwegian-knapstad-bookup.mjs";
import {oebroFofPortalUrl,readOebroFofCourses} from "./danish-fof-relax-source.mjs";
import {roxDaypassUrl,readRoxDaypass} from "./danish-rox-daypass-source.mjs";
import {humlehoejTowerUrl,readHumlehoejTower,fredericiaTowerPhoto,readFredericiaTower} from "./danish-diving-photo-source.mjs";
import {danishFoodCafeUrls,readDanishFoodCafe,dragoerCafeUrl,readDragoerCafe} from "./danish-food-cafe-source.mjs";
import {hvidovreTariffUrl,readHvidovreTariff} from "./danish-hvidovre-tariff-source.mjs";
import {bskSeasonUrl,readBskSeason} from "./danish-bsk-baby-source.mjs";
import {heidarborgGeometryUrl,readHeidarborgGeometry} from "./iceland-heidarborg-geometry.mjs";
import {klausturPublicTicket,readKlausturPublicTicket,dalvikPublicTicket,readDalvikPublicTicket} from "./iceland-public-wallet-tickets.mjs";
import {hrunalaugGeometryUrl,readHrunalaugGeometry} from "./iceland-hrunalaug-geometry.mjs";
import {hotelNorgeAdmissionUrl,readHotelNorgeAdmission} from "./norwegian-hotel-norge-admission.mjs";
import {saudaAdmissionUrl,readSaudaAdmission} from "./norwegian-sauda-admission.mjs";
import {senjaAdmissionUrl,readSenjaAdmission} from "./norwegian-senja-admission.mjs";
import {rjukanAccessUrl,readRjukanAccess} from "./norwegian-rjukan-access.mjs";
import {gardabaer2027TariffDigest} from "./gardabaer-2027-tariff-proof.mjs";
import {kippermoenAdmissionUrl,readKippermoenAdmission} from "./norwegian-kippermoen-admission.mjs";
import {melkarnTariffUrl,readMelkarnTariff} from "./norwegian-melkarn-tariff.mjs";
import {framsiktTariffUrls,readFramsiktTariff,nesFullTariffUrl141,readNesFullTariff141} from "./norwegian-framsikt-tariff-source.mjs";
import {norwegianRegistryUrl,readNorwegianRegistry,registeredPoolDigest} from "./norwegian-registered-pools.mjs";
import {readAlandInventory,readSnackoSaunaTicket} from "./aland-inventory-snacko.mjs";
import {readRjukanPrice} from "./norwegian-rjukan-price.mjs";
import {readCapitalDirectory} from "./iceland-capital-pool-directory.mjs";
import { readWorldClassGym } from "./iceland-worldclass-gym.mjs";
import { matchesHustadvikaArticleSection } from "./norwegian-hustadvika-pool-hours.mjs";
import {vorbasseTariffUrl,readVorbasseTariff} from "./danish-vorbasse-tariff-source.mjs";
import {saebyTariffUrl,readSaebyTariff} from "./danish-saeby-tariff-source.mjs";
import {saebyProgrammeUrl,readSaebyProgramme} from "./danish-saeby-programme-source.mjs";
import {herningMapUrl,readHerningMap} from "./danish-herning-map-source.mjs";
import { mariebadPdf, readMariebadPoolGuide } from "./aland-pool-reviews.mjs";
import { isDeepStrictEqual } from "node:util";
import {readFrederiksbergLayout} from "./danish-frederiksberg-layout.mjs";
import {vejleTariffUrl,readVejleTariffDocument} from "./danish-vejle-tariff-source.mjs";
import {sauna85TariffUrl,readSauna85Tariff} from "./danish-spa-ticket-source.mjs";
import { herningPricePosters, readHerningTariffPoster } from "./danish-herning-ishoej-tariff-source.mjs";
import { hobroPricePoster, readHobroTariffPoster } from "./mariagerfjord-pool-hours.mjs";
import { aalborgTariffUrl, readAalborgTariffDocument } from "./danish-aalborg-tariff-source.mjs";
import { createHash } from "node:crypto";
import { readNordicVisitorDocument } from "./nordic-visitor-document.mjs";
import { roedbyTariffUrl, readRoedbyTariffDocument } from "./danish-roedby-tariff-source.mjs";
import { matchesNordicReviewPin, matchesReviewWebsite } from "./nordic-review-destination.mjs";
import { nordicTicketReviews, recordNordicTicket } from "./nordic-reviewed-tickets.mjs";
import { reviewSlot, stableNordicArticleTicketSlots, weeklyReviewSlots } from "./nordic-review-slots.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesReviewedArticleDigest } from "./norwegian-roros-article-editions.mjs";
import { nordicVisitorReviews, recordNordicVisitorFacts } from "./nordic-reviewed-visitor-facts.mjs";
import { nordicPoolReviews, recordNordicPoolReview } from "./nordic-reviewed-pools.mjs";

// The Nordic publisher runs twice an hour. Spread these operator pages
// across a week so a changed article never retries on every timetable run.
const bySection = new Map();
const pages = new Map();
for (const collection of [nordicVisitorReviews, nordicPoolReviews, nordicTicketReviews]) {
  for (const [id, reviews] of collection) for (const rule of reviews) {
    if (!rule.digest || !rule.destination) continue;
    const token = id + "\n" + rule.url;
    if (!pages.has(token)) {
      const page = { sectionId: id, url: rule.url, rules: [], keys: [] };
      pages.set(token, page);
      if (!bySection.has(id)) bySection.set(id, []);
      bySection.get(id).push(page);
    }
    const page = pages.get(token);
    if(rule.bellahoejOutdoorTariff===true&&rule.url===bellahoejOutdoorTariffUrl)page.readDocument=readBellahoejOutdoorTariff;
    if(rule.inventoryDocument===true)page.readDocument=readAlandInventory;
    if(rule.snackoComposite===true)page.readDocument=readSnackoSaunaTicket;
    if(rule.url===norwegianRegistryUrl&&rule.registryId)page.readDocument=readNorwegianRegistry;
    if(rule.rjukanPrice===true)page.readDocument=readRjukanPrice;
    if(rule.rjukanAccess===true&&rule.url===rjukanAccessUrl)page.readDocument=readRjukanAccess;
    if(rule.senjaAdmission===true&&rule.url===senjaAdmissionUrl)page.readDocument=readSenjaAdmission;
    if(rule.hitra2027Tariff===true&&rule.url===hitra2027TariffUrl)page.readDocument=readHitra2027Tariff;
    if(rule.saudaAdmission===true&&rule.url===saudaAdmissionUrl)page.readDocument=readSaudaAdmission;
    if(rule.hotelNorgeAdmission===true&&rule.url===hotelNorgeAdmissionUrl)page.readDocument=readHotelNorgeAdmission;
    if(rule.melkarnTariff===true&&rule.url===melkarnTariffUrl)page.readDocument=readMelkarnTariff;
    if(rule.kippermoenAdmission===true&&rule.url===kippermoenAdmissionUrl){page.readDocument=readKippermoenAdmission;page.shareParent=true;}
    if(rule.framsiktTariff===true&&framsiktTariffUrls.includes(rule.url))page.readDocument=readFramsiktTariff;
    if(rule.nesFullTariff141===true&&rule.url===nesFullTariffUrl141)page.readDocument=readNesFullTariff141;
    if(rule.capitalDirectory===true)page.readDocument=readCapitalDirectory;
    if(rule.worldClassGym===true)page.readDocument=readWorldClassGym;
    if(rule.compositeFrederiksberg)page.readDocument=readFrederiksbergLayout;
    if(rule.url===saebyTariffUrl&&rule.saebyPosters===true)page.readDocument=readSaebyTariff;
    if(rule.url===saebyProgrammeUrl&&rule.saebyProgrammePosters===true)page.readDocument=readSaebyProgramme;
    if(rule.url===herningMapUrl&&rule.herningMap===true)page.readDocument=readHerningMap;
    if(rule.url===bskSeasonUrl&&rule.bskSeasonPoster===true)page.readDocument=readBskSeason;
    if(rule.knapstadBookup===true&&rule.url===knapstadBookupUrl)page.readDocument=readKnapstadBookup;
    if(rule.lillesandBookup===true&&rule.url===lillesandBookupUrl)page.readDocument=readLillesandBookup;
    if(rule.ado2027Tariff===true&&rule.url===ado2027TariffUrl)page.readDocument=readAdo2027Tariff;
    if(rule.nordnes2027Tariff===true&&rule.url===nordnes2027TariffUrl)page.readDocument=readNordnes2027Tariff;
    if(rule.nordnesOwnerTariff131===true&&rule.url===nordnesOwnerTariff131Url)page.readDocument=readNordnesOwnerTariff131;
    if(rule.ostfoldbadet2027Tariff===true&&rule.url===ostfoldbadet2027TariffUrl)page.readDocument=readOstfoldbadet2027Tariff;
    if(rule.bolgenPeriodCards===true&&rule.url===bolgenPeriodCardsUrl)page.readDocument=readBolgenPeriodCards;
    if(rule.sommarland2027Cards===true&&rule.url===sommarland2027CardsUrl)page.readDocument=readSommarland2027Cards;
    if(rule.venneslaTariff===true&&rule.url===venneslaTariffUrl)page.readDocument=readVenneslaTariff;
    if(rule.sorengaAdmission===true&&rule.url===sorengaAdmissionUrl)page.readDocument=readSorengaAdmission;
    if(rule.grottebadetAccess===true&&rule.url===grottebadetAccessUrl)page.readDocument=readGrottebadetAccess;
    if(rule.tysvertunetAccess===true&&rule.url===tysvertunetAccessUrl)page.readDocument=readTysvertunetAccess;
    if(rule.lustrabadetAccess===true&&rule.url===lustrabadetAccessUrl)page.readDocument=readLustrabadetAccess;
    if(rule.solabadetRamp===true&&rule.url===solabadetAccessUrl)page.readDocument=readSolabadetRamp;
    if(rule.sauna85Rest===true&&sauna85RestReviews.some(r=>r.url===rule.url))page.readDocument=readSauna85Rest;
    if(rule.samsoRest===true&&rule.url===samsoRestPhoto)page.readDocument=readSamsoRest;
    if(rule.giveGallery===true&&giveGalleryReviews.some(r=>r.url===rule.url))page.readDocument=readGiveGallery;
    if(rule.nordvestAccess===true&&rule.url===nordvestAccess.url)page.readDocument=readNordvestAccess;
    if(rule.vestbadTower===true&&rule.url===vestbadTower.url)page.readDocument=readVestbadTower;
    if(rule.nyborgRest===true&&rule.url===nyborgRest.url)page.readDocument=readNyborgRest;
    if(rule.lysengTower===true&&rule.url===lysengTower.url)page.readDocument=readLysengTower;
    if(rule.hillerodTower===true&&rule.url===hillerodTower.url)page.readDocument=readHillerodTower;
    if(rule.koegeRest===true&&rule.url===koegeRest.url)page.readDocument=readKoegeRest;
    if(rule.braendesgaardRest===true&&rule.url===braendesgaardRest.url)page.readDocument=readBraendesgaardRest;
    if(rule.sofiebadetScopeValidTo!==undefined&&rule.url===sofiebadetScopeUrl)page.readDocument=readSofiebadetScope;
    if(rule.aalborgPublicSauna===true&&rule.url===aalborgPublicSaunaUrl)page.readDocument=readAalborgPublicSauna;
    if(rule.jellingGallery===true&&jellingGalleryReviews.some(r=>r.url===rule.url))page.readDocument=readJellingGallery;
    if(rule.ringkoebingAccess===true&&rule.url===ringkoebingAccessUrl)page.readDocument=readRingkoebingAccess;
    if(rule.themRamp===true&&rule.url===themRampUrl)page.readDocument=readThemRamp;
    if(rule.slotsoebadetRest===true&&rule.url===slotsoebadetRestUrl)page.readDocument=readSlotsoebadetRest;
    if(rule.kokkedalRest===true&&rule.url===kokkedalRestUrl)page.readDocument=readKokkedalRest;
    if(rule.humlehoejTowerPhoto===true&&rule.url===humlehoejTowerUrl)page.readDocument=readHumlehoejTower;
    if(rule.fredericiaTowerPhoto===true&&rule.url===fredericiaTowerPhoto)page.readDocument=readFredericiaTower;
    if(rule.roxDaypassCalendar===true&&rule.url===roxDaypassUrl)page.readDocument=readRoxDaypass;
    if(rule.morudPublicTariff===true&&rule.url===morudTariffUrl)page.readDocument=readMorudTariff;
    if(rule.dragoerCafe===true&&rule.url===dragoerCafeUrl)page.readDocument=readDragoerCafe;
    if(rule.fofRelaxCourse===true&&rule.url===oebroFofPortalUrl)page.readDocument=readOebroFofCourses;
    if(rule.foodCafeRegistration===true&&danishFoodCafeUrls.includes(rule.url))page.readDocument=readDanishFoodCafe;
    if(rule.url===vorbasseTariffUrl&&rule.vorbassePoster===true)page.readDocument=readVorbasseTariff;
    if(rule.url===sauna85TariffUrl&&rule.cssTariff===true)page.readDocument=readSauna85Tariff;
    if(rule.url===hobroPricePoster&&rule.imagePoster===true)page.readDocument=readHobroTariffPoster;
    if(rule.url===alhedeHolidayPoster&&rule.imagePoster===true)page.readDocument=readAlhedeHolidayPoster;
    if(rule.imagePoster===true&&herningPricePosters.includes(rule.url))page.readDocument=readHerningTariffPoster;
    if (rule.pdfPage) page.readDocument = rule.url === mariebadPdf ? readMariebadPoolGuide : rule.url === vejleTariffUrl ? readVejleTariffDocument : rule.url === roedbyTariffUrl ? readRoedbyTariffDocument : rule.url === aalborgTariffUrl ? readAalborgTariffDocument : readNordicVisitorDocument;
    if(rule.naestvedPublicGym===true&&rule.url===naestvedPublicGymUrl&&rule.pdfPage===1)page.readDocument=readNaestvedPublicGym;
    if(rule.danishScopedPhysical111ValidTo!==undefined&&danishScopedPhysical111Readers.has(rule.url))page.readDocument=danishScopedPhysical111Readers.get(rule.url);
    if(rule.danishScopedPhysical112ValidTo!==undefined&&danishScopedPhysical112Readers.has(rule.url))page.readDocument=danishScopedPhysical112Readers.get(rule.url);
    if(rule.danishScopedPhysical113ValidTo!==undefined&&danishScopedPhysical113Readers.has(rule.url))page.readDocument=danishScopedPhysical113Readers.get(rule.url);
    if(rule.danishScopedPhysical114ValidTo!==undefined&&danishScopedPhysical114Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical114Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical115ValidTo!==undefined&&danishScopedPhysical115Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical115Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical116ValidTo!==undefined&&danishScopedPhysical116Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical116Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical117ValidTo!==undefined&&danishScopedPhysical117Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical117Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical118ValidTo!==undefined&&danishScopedPhysical118Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical118Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical119ValidTo!==undefined&&danishScopedPhysical119Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical119Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical120ValidTo!==undefined&&danishScopedPhysical120Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical120Readers.get(rule.sectionId);
    if(rule.valhalBridge121===true)page.readDocument=readValhalBridge121;
    if(rule.danishScopedPhysical121ValidTo!==undefined&&danishScopedPhysical121Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical121Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical122ValidTo!==undefined&&danishScopedPhysical122Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical122Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical123ValidTo!==undefined&&danishScopedPhysical123Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical123Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical124ValidTo!==undefined&&danishScopedPhysical124Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical124Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical125ValidTo!==undefined&&danishScopedPhysical125Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical125Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical126ValidTo!==undefined&&danishScopedPhysical126Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical126Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical127ValidTo!==undefined&&danishScopedPhysical127Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical127Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical128ValidTo!==undefined&&danishScopedPhysical128Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical128Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical129ValidTo!==undefined&&danishScopedPhysical129Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical129Readers.get(rule.sectionId);
    if(rule.danishScopedPhysical137ValidTo!==undefined&&danishScopedPhysical137Readers.has(rule.sectionId))page.readDocument=danishScopedPhysical137Readers.get(rule.sectionId);
    if(rule.danishBosei137ValidTo!==undefined&&danishBosei137Readers.has(rule.sectionId))page.readDocument=danishBosei137Readers.get(rule.sectionId);
    if(rule.danishAeroe138ValidTo!==undefined&&danishAeroe138Readers.has(rule.sectionId))page.readDocument=danishAeroe138Readers.get(rule.sectionId);
    if(rule.danishVorbasse138ValidTo!==undefined&&danishVorbasse138Readers.has(rule.sectionId))page.readDocument=danishVorbasse138Readers.get(rule.sectionId);
    if(rule.danishMaribo138ValidTo!==undefined&&danishMaribo138Readers.has(rule.sectionId))page.readDocument=danishMaribo138Readers.get(rule.sectionId);
    if(rule.danishHumlehoej139ValidTo!==undefined&&danishHumlehoej139Readers.has(rule.sectionId))page.readDocument=danishHumlehoej139Readers.get(rule.sectionId);
    if(rule.danishVirum139ValidTo!==undefined&&danishVirum139Readers.has(rule.sectionId))page.readDocument=danishVirum139Readers.get(rule.sectionId);
    if(rule.danishSnejbjerg140ValidTo!==undefined&&danishSnejbjerg140Readers.has(rule.sectionId))page.readDocument=danishSnejbjerg140Readers.get(rule.sectionId);
    if(rule.danishStoevring140ValidTo!==undefined&&danishStoevring140Readers.has(rule.sectionId))page.readDocument=danishStoevring140Readers.get(rule.sectionId);
    if(rule.danishTerndrup140ValidTo!==undefined&&danishTerndrup140Readers.has(rule.sectionId))page.readDocument=danishTerndrup140Readers.get(rule.sectionId);
    if(rule.danishSydthy141ValidTo!==undefined&&danishSydthy141Readers.has(rule.sectionId))page.readDocument=danishSydthy141Readers.get(rule.sectionId);
    if(rule.danishFrederikshavn142ValidTo!==undefined&&danishFrederikshavn142Readers.has(rule.sectionId))page.readDocument=danishFrederikshavn142Readers.get(rule.sectionId);
    if(rule.danishFrederiksvaerk140ValidTo!==undefined&&danishFrederiksvaerk140Readers.has(rule.sectionId))page.readDocument=danishFrederiksvaerk140Readers.get(rule.sectionId);
    if(rule.danishHoersholm140ValidTo!==undefined&&danishHoersholm140Readers.has(rule.sectionId))page.readDocument=danishHoersholm140Readers.get(rule.sectionId);
    if(rule.danishRoenne140ValidTo!==undefined&&danishRoenne140Readers.has(rule.sectionId))page.readDocument=danishRoenne140Readers.get(rule.sectionId);
    if(rule.danishStrib140ValidTo!==undefined&&danishStrib140Readers.has(rule.sectionId))page.readDocument=danishStrib140Readers.get(rule.sectionId);
    if(rule.danishEastKilbride145ValidTo!==undefined&&danishEastKilbride145Readers.has(rule.sectionId))page.readDocument=danishEastKilbride145Readers.get(rule.sectionId);
    if(rule.danishNoerreNebelBaby145ValidTo!==undefined&&danishNoerreNebelBaby145Readers.has(rule.sectionId))page.readDocument=danishNoerreNebelBaby145Readers.get(rule.sectionId);
    if(rule.danishEgelund139ValidTo!==undefined&&danishEgelund139Readers.has(rule.sectionId))page.readDocument=danishEgelund139Readers.get(rule.sectionId);
    if(rule.danishNaeshoej139ValidTo!==undefined&&danishNaeshoej139Readers.has(rule.sectionId))page.readDocument=danishNaeshoej139Readers.get(rule.sectionId);
    if(rule.danishSolbjerg139ValidTo!==undefined&&danishSolbjerg139Readers.has(rule.sectionId))page.readDocument=danishSolbjerg139Readers.get(rule.sectionId);
    if(rule.norwegianNewVenue129ValidTo!==undefined&&norwegianNewVenue129Readers.has(rule.sectionId))page.readDocument=norwegianNewVenue129Readers.get(rule.sectionId);
    if(rule.norwegianNewVenue130ValidTo!==undefined&&norwegianNewVenue130Readers.has(rule.sectionId))page.readDocument=norwegianNewVenue130Readers.get(rule.sectionId);
    if(rule.haraldslundAccess136===true)page.readDocument=readHaraldslundAccess136;
    if(rule.erritsoePool135===true)page.readDocument=readErritsoePool135;
    if(rule.faxePool135===true)page.readDocument=readFaxePool135;
    if(rule.baerumDiving134===true)page.readDocument=readBaerumDiving134;
    if(rule.randabergPool133===true)page.readDocument=readRandabergPool133;
    if(rule.klosterbakkenTower133===true)page.readDocument=readKlosterbakkenTower133;
    if(rule.brolokkeGym132===true)page.readDocument=readBrolokkeGym132;
    if(rule.breivikbotnProgramme132ValidTo!==undefined)page.readDocument=readBreivikbotnProgramme132;
    if(rule.norwegianBreivikRental130===true)page.readDocument=readNorwegianBreivikRental130;
    if(rule.nordnesGym131===true)page.readDocument=readNordnesGym131;
    if(rule.danishScopedPhysical110ValidTo!==undefined&&danishScopedPhysical110Readers.has(rule.url))page.readDocument=danishScopedPhysical110Readers.get(rule.url);
    if(rule.oebroKurbadMap===true&&rule.url===oebroKurbadMap)page.readDocument=readOebroKurbadMap;
    if(rule.url===hvidovreTariffUrl&&rule.pdfPage===9)page.readDocument=readHvidovreTariff;
    if(rule.heidarborgPhysicalGeometry&&rule.url===heidarborgGeometryUrl)page.readDocument=readHeidarborgGeometry;
    if(rule.hrunalaugPhysicalGeometry&&rule.url===hrunalaugGeometryUrl)page.readDocument=readHrunalaugGeometry;
    if(rule.seljavallalaugAccess&&rule.url===seljavallalaugAccessUrl)page.readDocument=readSeljavallalaugAccess;
    if(rule.hellulaugAccess&&rule.url===hellulaugAccessUrl)page.readDocument=readHellulaugAccess;
    if(rule.olafsfjordurRamp===true&&rule.url===olafsfjordurRampUrl)page.readDocument=readOlafsfjordurRamp;
    if(rule.klausturWalletTicket&&rule.url===klausturPublicTicket)page.readDocument=readKlausturPublicTicket;
    if(rule.dalvikWalletTicket&&rule.url===dalvikPublicTicket)page.readDocument=readDalvikPublicTicket;
    // The exact Kvinnherad census provides the named physical row needed
    // by its separate scoped absence. On the shared live PDF apply the
    // row first, as the static review path already does.
    if(rule.kvinnheradNamedTeaching===true)page.rules.unshift(rule);
    else page.rules.push(rule);
    page.keys = [...new Set([...page.keys, ...articleKeys(rule)])];
  }
}
for (const market of ["ax", "dk", "no", "is"]) {
  const local = [...pages.values()].filter(page => page.sectionId.startsWith(market + "-"));
  const prices = stableNordicArticleTicketSlots(market, local.filter(page => page.keys.includes("admission")).map(page => page.url));
  const other = weeklyReviewSlots(local.filter(page => !prices.has(page.url)).map(page => page.url));
  for (const page of local) {
    page.slot = prices.get(page.url) ?? other.get(page.url);
    page.interval = prices.has(page.url) ? 24 : 336;
  }
}

function articleKeys(rule) {
  const keys = [...Object.keys(rule.amenities ?? {}), ...Object.keys(rule.withdraw ?? {})];
  if (rule.note || rule.visitLinkTitle || rule.supplementalVisit || rule.replaceVisit || rule.compositeFrederiksberg || rule.norwegianBreivikRental130) keys.push("visitor");
  if (rule.offer) keys.push("admission");
  if (rule.pools?.some(pool => pool.measuredLength || pool.width || pool.depth || pool.depthMaximum || pool.depthApproximate || pool.lanes)) keys.push("dimensions");
  if (rule.pools?.some(pool => pool.temperature || pool.temperatureRangeApproximate || pool.temperatureMinimum != null ||
      pool.temperatureApproximate != null)) keys.push("temperature");
  return keys;
}

function matches(rule, facility, section, checkedAt) {
  return facility.id === (rule.facilityId ?? rule.sectionId) && section.id === rule.sectionId &&
    matchesReviewWebsite(section, rule.website ?? rule.url) && matchesNordicReviewPin(facility, section, rule.destination) &&
    matchesHustadvikaArticleSection(rule.url,section) &&
    (!rule.seljavallalaugAccess || matchesSeljavallalaugAccessSection(section)) &&
    (!rule.hellulaugAccess || matchesHellulaugAccessSection(section)) &&
    (!rule.from || Date.parse(checkedAt) >= Date.parse(rule.from)) &&
    (!rule.until || Date.parse(checkedAt) < Date.parse(rule.until)) &&
    Date.parse(rule.checkedAt) <= Date.parse(checkedAt);
}

// One approved 2027 change contradicts a still-fresh 2026 child tariff.
// Let the first regular half-hourly collections confirm it as soon as due.
// This is not an additional long-term schedule or a retroactive recheck.
function bolungarvikTransition(page, facility, section, checkedAt) {
  const start = Date.parse("2027-01-01T00:00:00Z");
  const now = Date.parse(checkedAt);
  if (section.id !== "is-sundlaug-bolungarvikur" || now < start || now >= start + 2 * 60 * 60 * 1000) return;
  const rule = page.rules.find(r => r.sectionId === section.id && r.from === "2027-01-01T00:00:00Z" &&
    r.url === "https://www.bolungarvik.is/stjornsysla/upplysingar-og-midlun/frettir-og-tilkynningar/fjarhagsaaetlun-2027-samthykkt");
  if (!rule?.previous || !matches(rule,facility,section,checkedAt)) return;
  if (!section.admission?.length) return "due";
  const [active] = section.admission;
  if (section.admission.length !== 1 ||
      !Number.isFinite(Date.parse(active.checkedAt)) || Date.parse(active.checkedAt) > now) return;
  if (Date.parse(active.checkedAt) >= start &&
      isDeepStrictEqual(active, { ...rule.offer, url: rule.url, checkedAt: active.checkedAt })) return "done";
  if (isDeepStrictEqual(active, { ...rule.previous, checkedAt: active.checkedAt })) return "due";
}

// Only these already reviewed 2027 Norwegian tariffs may receive a
// first-publication opportunity. One hour after local midnight is at
// most two normal half-hourly collections, not a separate source loop.
// The collector retains its existing shared-page cache and deadline.
const norwayNewYearStart="2026-12-31T23:00:00Z";
const norwayNewYearReviewed=new Set([
  "no-meloy-fritidsbad","no-baerum-idrettspark-svommehall","no-nadderudhallen",
  "no-nesodden-folkebad","no-atlanterhavsbadet","no-djupet-aukra-kulturhus",
  "no-eknes-svommehall","no-revetal-svommehall","no-sivdammen-helsebasseng",
  "no-tonsberg-svommehall","no-raholt-bad","no-sarpsborg-svommehall",
  "no-surnadal-svommehall","no-bomlo-symjehall",
]);
function norwegianNewYearTransition(facility,section,rules,checkedAt) {
  const start=Date.parse(norwayNewYearStart),now=Date.parse(checkedAt);
  if(!norwayNewYearReviewed.has(section.id)||now<start||now>=start+60*60*1000)return;
  const eligible=rules.filter(rule=>rule.sectionId===section.id&&rule.from===norwayNewYearStart&&
    rule.offer&&rule.proofs?.length&&rule.digest&&matches(rule,facility,section,checkedAt));
  if(eligible.length!==1)return;
  const [rule]=eligible;
  const existing=section.admission??[];
  if(!existing.length)return {rule,state:"due"};
  if(existing.length!==1)return;
  const [active]=existing,verified=Date.parse(active.checkedAt);
  if(!Number.isFinite(verified)||verified>now)return;
  if(verified>=start&&isDeepStrictEqual(active,{...rule.offer,url:rule.url,checkedAt:active.checkedAt}))
    return {rule,state:"done"};
  if([rule.previous,...(rule.previousAlternatives??[])].some(prior=>prior&&
    isDeepStrictEqual(active,{...prior,checkedAt:active.checkedAt})))return {rule,state:"due"};
}
// The last-pass recovery must not retry an exact tariff that the normal
// collector has already been offered in this same first-hour run.
export function norwegianNewYearOpportunity(facility,section,page,checkedAt) {
  return norwegianNewYearTransition(facility,section,page.rules,checkedAt)?.state==="due";
}
export function nordicReviewedArticles(market, facility, checkedAt, planning = false) {
  const slot = reviewSlot(checkedAt);
  return facility.sections.flatMap(section => (bySection.get(section.id) ?? []).flatMap(page => {
    if (!page.sectionId.startsWith(market + "-")) return [];
    const transition = planning ? undefined : bolungarvikTransition(page, facility, section, checkedAt);
    if (transition === "done") return [];
    const normalDue=page.slot===slot%page.interval;
    // An expired tariff must not disable measurements on the same page.
    let rules = page.rules.filter(rule => matches(rule, facility, section, checkedAt));
    const norwegian=market==="no"&&!planning?norwegianNewYearTransition(facility,section,rules,checkedAt):undefined;
    if(!planning&&!normalDue&&transition!=="due"&&norwegian?.state!=="due")return [];
    if(norwegian?.state==="done")rules=rules.filter(rule=>rule!==norwegian.rule);
    if(norwegian?.state==="due"&&!normalDue)rules=rules.filter(rule=>rule===norwegian.rule);
    if (!rules.length) return [];
    if (rules.length === page.rules.length) return [page];
    return [{ ...page, rules, keys: [...new Set(rules.flatMap(articleKeys))] }];
  }));
}

export function applyNordicReviewedArticle(page, section, data, checkedAt) {
  // A municipal facility inventory can cover multiple pool buildings. Only
  // the exact edition reviewed for each named venue confirms its facts.
  const registry=page.url===norwegianRegistryUrl&&page.readDocument===readNorwegianRegistry;
  const agerskov=page.url===agerskovSupplierUrl&&page.rules.length===1&&page.rules[0].agerskovSupplier===true;
  const digest = registry ? undefined : page.readDocument
    ? createHash("sha256").update(data).digest("hex")
    : agerskov ? agerskovSupplierFingerprint(data,page.url).digest : reviewedArticleFingerprint(data, page.url).digest;
  if (page.sectionId !== section.id || page.rules.some(rule => rule.sectionId !== section.id ||
      rule.url !== page.url ||
      rule.from && !(Date.parse(checkedAt) >= Date.parse(rule.from)) ||
      rule.until && !(Date.parse(checkedAt) < Date.parse(rule.until)) ||
      !matchesReviewWebsite(section, rule.website ?? rule.url) || !matchesHustadvikaArticleSection(rule.url,section) ||
      rule.seljavallalaugAccess && !matchesSeljavallalaugAccessSection(section) ||
      rule.hellulaugAccess && !matchesHellulaugAccessSection(section) || !(Date.parse(rule.checkedAt) <= Date.parse(checkedAt)))) {
    throw new Error("Operator article changed. Review the current wording before refreshing these facts.");
  }
  const verified=page.rules.filter(rule=>matchesReviewedArticleDigest(rule, registry ? registeredPoolDigest(data,rule.registryId) : rule.solabadetPanel129 ? solabadetPublicPanelDigest(data,page.url,rule.solabadetPanel129) : rule.gardabaerTariff2027 ? gardabaer2027TariffDigest(data,page.url) : rule.vokVisibleTariff === true ? vokVisiblePriceFingerprint(data,page.url).digest : rule.earthVisibleTariff === true ? earthLagoonVisiblePriceFingerprint(data,page.url).digest : digest, checkedAt));
  let applicable=page.rules;
  if(verified.length!==page.rules.length){
    const tariff=page.rules.find(rule=>matchesStavangerTariff121(rule,data,checkedAt)||
      (isDalenTariff121(rule)||isEknesTariff123(rule))&&verified.includes(rule));
    if(!tariff)throw new Error("Operator article changed. Review the current wording before refreshing these facts.");
    // Only the named reviewed tariffs may survive changing weekly
    // calendar content; unrelated stale rules keep their original receipts.
    applicable=page.rules.filter(rule=>rule===tariff||verified.includes(rule));
  }
  const source = { url: page.url, checkedAt };
  for (const rule of applicable) {
    if (rule.pools) recordNordicPoolReview(section, rule, source, true);
    else if (rule.offer) recordNordicTicket(section, rule, source, true);
    else recordNordicVisitorFacts(section, rule, source, true);
  }
}
