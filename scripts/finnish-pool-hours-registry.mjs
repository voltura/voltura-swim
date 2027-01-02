import {ametistiRegionalHours} from "./fi-ametisti-regional-hours132.mjs";
import { helsinkiWinterWaterPools } from "./fi-helsinki-public-winter-venues.mjs";
import { espooWinterWaterPools } from "./fi-espoo-winter-water-venues.mjs";
import { vantaaWinterWaterPools } from "./fi-vantaa-winter-water-venues.mjs";
import { olariClosurePool } from "./fi-olari-current-closure.mjs";
import { satamakonttoriCurrentPool } from "./fi-satamakonttori-current-hours.mjs";
import { newVenueProgrammes } from "./fi-daytime-new-venue-programmes.mjs";
import { saloWinterProgrammes } from "./fi-salo-winter-public.mjs";
import { wildernessSaunaPools } from "./fi-wilderness-sauna-hours.mjs";
import { ukkohallaSaunaPool } from "./fi-ukkohalla-current-hours.mjs";
import { kaihuSaunaPool } from "./fi-kaihu-current-hours.mjs";
// Wired registry — scripts/prepare-nordic-catalogue.mjs refreshes exactly
// these Finnish venues. One entry per venue: { id, url, parse } where `id`
// is the catalogue facility id in public/pilots/fi/catalog.v1.json, `url`
// is the source page, and `parse` is (html, source, id, extraHtml?) ->
// { hours, exceptions } (the Norway/Iceland/Denmark contract). Entries
// with `extraUrl` fetch a second page inside the same per-venue try/catch
// in prepare-nordic-catalogue.mjs and pass it as the 4th parse argument
// (Iceland's extraUrl pattern). Parsers come from
// scripts/finnish-municipal-pool-hours.mjs (14: Lahti 4, Kuopio 2, Pori 2,
// Tampere 4, Jyväskylä 2), scripts/finnish-pool-hours-st.mjs +
// scripts/finnish-pool-hours-uw.mjs via the batch-2 registry (13),
// scripts/finnish-pool-hours-r2.mjs (6), scripts/finnish-pool-hours-r3.mjs
// (7) and scripts/finnish-pool-hours-r4.mjs (3). The batch/round runner
// modules (refreshFinnishBatch2 etc.) are NOT this wiring — they are
// standalone runners on the shared resilience helpers; this registry is
// the prepare-nordic-catalogue wiring surface.
//
// Every id below was verified by venue NAME against
// public/pilots/fi/catalog.v1.json (366 facilities, checked 2026-12-09).
// Parsers were validated against saved raw HTML fetched from this VM —
// see ../raw-html-validation-2026-12-09/finland.md: 47/50 venues PASS.
// A live run against real HTML on the Lenovo publisher is still
// outstanding before relying on these in production (the PR's own rule);
// a changed page throws, never publishes wrong hours.
//
// Jyväskylä: the municipal parser dispatches on the short ids
// "fi-aaltoalvari" / "fi-wellamo" (notably the 6.1 split — AaltoAlvari
// open, Wellamo closed — branches on the id), while the catalogue ids
// are fi-vesiliikuntakeskus-aaltoalvari and
// fi-vaajakosken-uimahalli-wellamo. The registry translates the catalogue
// id to the short id inside `parse` (the Iceland slug-translation
// pattern); the entry id stays the catalogue id.
//
// Kotka Katariina + Karhula and Tammisaari wired 2026-12-12 after
// Codex Lenovo raw captures (Katariina parse OK; Karhula h1 + weekly
// line exact, 1.1 UNCONFIRMED — live hyvinvointia text failed that
// check, so the r5 two-source closure is not used; Tammisaari
// canonical/h1/typo heading, cap 2027-02-28 — exception table has
// no February row and exact row-set pinning throws on one; spring
// unclaimed, Easter rows conflict). See
// finnish-pool-hours-kotka-tammisaari.mjs.
// - Valkeala rantasauna uses its own catalogue section. Its same-source
//   dated edition is independently proved and never merged into the hall.
//
// Shared-facility collisions: none. The three Kouvola halls share one
// exceptions URL and the two Äänekoski halls share one cashier URL, but each
// is a distinct catalogue facility with its own hall page, so each is
// wired separately with its own entry and extraUrl.
import { jukuparkCurrentPool } from "./fi-jukupark-current-programme.mjs";
import { niskalampiCurrentPool } from "./fi-niskalampi-current-programme.mjs";
import { koivurantaCurrentPool } from "./fi-current-public-water-hours.mjs";
import { falkinkoskiCurrentPool } from "./fi-falkinkoski-current-hours.mjs";
import { maskuSaunaHours } from "./fi-masku-sauna-hours.mjs";
import { haikkoCurrentPool } from "./fi-haikko-current-hours.mjs";
import { valkealaRantasaunaRoute } from "./valkeala-rantasauna-current.mjs";
import { finnishCityPoolUrl, ouluPoolUrl } from "./finnish-icelandic-pool-hours.mjs";
import {
  lahtiPoolUrl, parseLahtiPool,
  kuopioPoolUrl, parseKuopioPool,
  poriPoolUrl, parsePoriPool,
  tamperePoolUrl, parseTamperePool, tampereChristmasMemoUrl,
} from "./finnish-municipal-pool-hours.mjs";
import {
  tuusulaPoolUrl, parseTuusulaPool,
  saloPoolUrl, parseSaloPool,
  siuntioPoolUrl, parseSiuntioPool,
  suonenjokiPoolUrl, parseSuonenjokiPool,
  sysmaPoolUrl, parseSysmaPool,
  tornioPoolUrl, parseTornioPool, tornioExceptionsUrl,
} from "./finnish-pool-hours-st.mjs";
import {
  vaasaPoolUrl, parseVaasaPool,
  ylivieskaPoolUrl, parseYlivieskaPool,
  ylojarviPoolUrl, parseYlojarviPool,
  kouvolaPoolUrl, kouvolaExceptionsUrl, parseKouvolaPool,
} from "./finnish-pool-hours-uw.mjs";
import {
  katariinaPoolUrl, parseKatariinaPool,
  pikkuSaimaaPoolUrl, parsePikkuSaimaaPool,
  someroPoolUrl, someroExceptionsUrl, parseSomeroPool, vierumakiPoolUrl, parseVierumakiPool,
  wintteriPoolUrl, parseWintteriPool,
  savitaipalePoolUrl, parseSavitaipalePool,
  ilomantsiPoolUrl, parseIlomantsiPool, kiteePoolUrl, kiteeFridayClosureUrl, parseKiteePool,
  ilopisaraPoolUrl, parseIlopisaraPool,
  sampolaPoolUrl, sampolaHinnastoUrl, parseSampolaPool,
  kiuruvesiPoolUrl, parseKiuruvesiPool,
  pieksamakiPoolUrl, parsePieksamakiPool,
  tanhuvaaraPoolUrl, parseTanhuvaaraPool,
  linnoitusPoolUrl, parseLinnoitusPool,
  hyvinkaaPoolUrl, parseHyvinkaaPool,
  kirkkonummiPoolUrl, parseKirkkonummiPool,
  rajamakiPoolUrl, parseRajamakiPool,
  neidonkeidasPoolUrl, parseNeidonkeidasPool,
  vihtiPoolUrl, parseVihtiPool,
  saukkoPoolUrl, parseSaukkoPool,
  hollolaPoolUrl, parseHollolaPool,
  heinolaPoolUrl, parseHeinolaPool,
  huittinenPoolUrl, parseHuittinenPool,
  kokemakiPoolUrl, parseKokemakiPool,
  merikarviaPoolUrl, parseMerikarviaPool,
  kannusPoolUrl, parseKannusPool,
  liperiPoolUrl, parseLiperiPool, outokumpuPoolUrl, parseOutokumpuPool,
  kuortanePoolUrl, parseKuortanePool, kiannonPoolUrl, parseKiannonPool,
  veteliPoolUrl, parseVeteliPool,
  lylynPoolUrl, lylynExtraUrl, parseLylynPool,
  tropiclandiaPoolUrl, tropiclandiaExtraUrl, parseTropiclandiaPool, ownsTropiclandiaPrevious,
  siilashalliPoolUrl, parseSiilashalliPool,
  karkolaPoolUrl, parseKarkolaPool, lieksaPoolUrl, lieksaChristmasUrl, parseLieksaPool,
  manttaPoolUrl, parseManttaPool,
  vuokattiPoolUrl, vuokattiHallUrl, parseVuokattiPool,
  kaarinaPoolUrl, kaarinaExceptionsUrl, parseKaarinaPool,
  kangasalaPoolUrl, parseKangasalaPool,
  nivalaPoolUrl, nivalaHallUrl, parseNivalaPool,
  orimattilaPoolUrl, parseOrimattilaPool,
  pyhajarviPoolUrl, parsePyhajarviPool,
  kuhmoPoolUrl, parseKuhmoPool, oulainenPoolUrl, parseOulainenPool, louhiPoolUrl, parseLouhiPool,
} from "./finnish-pool-hours-r2.mjs";
import {
  raumaPoolUrl, parseRaumaPool,
  teuvaPoolUrl, parseTeuvaPool,
  raahePoolUrl, parseRaahePool,
  kunnonpaikkaPoolUrl, parseKunnonpaikkaPool,
} from "./finnish-pool-hours-r3.mjs";
import {
  saniFaniPoolUrl, parseSaniFaniPool,
  kinnulaR4PoolUrl, parseKinnulaR4Pool,
  rautalampiR4PoolUrl, parseRautalampiR4Pool,
} from "./finnish-pool-hours-r4.mjs";

// Single-page entry: the parser takes (html, source, id) directly.
const single = (id, url, parse) => ({ id, url, parse });
// No-shorten guard (worker-d-1117-r7 cap audit): for venues whose
// reviewed seed programme runs past the collector edition (or, for
// the 2027-02-28 venues, exactly to it), a refresh must never
// silently shorten validity, drop a programme kind, or drop a
// dated exception past the collector cap. Week/notes may still
// change on fresh proof; only coverage may not shrink. A blocked
// refresh preserves the seed verbatim (prepare throws, last-good
// kept) until the collector pins are extended to the seed proof.
// Exceptions of a kind with no seed programme (orphan rows, e.g.
// Savitaipale entry 21.12 with no entry programme) are not guarded.
const noShorten = (id, url, parse) => ({ id, url, parse,
  ownsPrevious(section, parsed) {
    if (!section.hours.length) return true;
    const kinds = new Set(section.hours.map(h => h.kind));
    const covered = section.hours.every(old =>
      parsed.hours.some(next => next.kind === old.kind &&
        (!old.validTo || (next.validTo && next.validTo >= old.validTo))));
    if (!covered) return false;
    const cap = parsed.hours.map(h => h.validTo).filter(Boolean).sort().at(-1);
    return (section.exceptions ?? []).every(old =>
      !kinds.has(old.kind) || old.to <= cap ||
      (parsed.exceptions ?? []).some(next =>
        next.kind === old.kind && next.from === old.from && next.to === old.to &&
        !!next.unconfirmed === !!old.unconfirmed &&
        JSON.stringify(next.intervals ?? null) === JSON.stringify(old.intervals ?? null)));
  } });
// Two-page entry: the second page is fetched by prepare-nordic-catalogue
// inside the same per-venue try/catch and passed as the 4th argument.
const extra = (id, url, extraUrl, parse) => ({ id, url, extraUrl, parse });
const kouvola = id => extra(id, kouvolaPoolUrl(id), kouvolaExceptionsUrl,
  (hallHtml, source, venueId, exceptionsHtml) => parseKouvolaPool(hallHtml, exceptionsHtml, source, venueId));

import { itakeskusHoursUrl, itakeskusPoolId, parseItakeskusPool } from "./helsinki-itakeskus-pool-hours.mjs";

import { pirkkolaId, pirkkolaUrl, parsePirkkolaPool } from "./helsinki-pirkkola-pool-hours.mjs";

import { jakomakiId, jakomakiUrl, parseJakomakiPool } from "./helsinki-jakomaki-pool-hours.mjs";

import { hameenlinnaPools } from "./hameenlinna-pool-hours.mjs";
import { holidayClubPools } from "./holiday-club-pool-hours.mjs";

import { saimaaPool } from "./holiday-club-saimaa-pool-hours.mjs";

import { vesihiisiPool } from "./rovaniemi-vesihiisi-pool-hours.mjs";

import { santasportPool } from "./santasport-pool-hours.mjs";

import { lappeenrantaPools } from "./lappeenranta-pool-hours.mjs";

import { leviWaterWorld } from "./levi-water-world-pool-hours.mjs";

import { porvooPool } from "./porvoo-pool-hours.mjs";

import { urheiluhallitPools } from "./urheiluhallit-pool-hours.mjs";

import { pirkanmaaPools, pirkanmaaValkeakoski } from "./pirkanmaa-pool-hours.mjs";
import { mikkeliPools } from "./mikkeli-pool-hours.mjs";

import { jyvaskylaKajaaniPools } from "./jyvaskyla-kajaani-pool-hours.mjs";
import { aanekoskiPools } from "./aanekoski-pool-hours.mjs";

import { southOstrobothniaPools } from "./south-ostrobothnia-pool-hours.mjs";
import { lapuaPools } from "./lapua-pool-hours.mjs";
import { jyvaskylaLahtiSaunas } from "./jyvaskyla-lahti-saunas.mjs";
import { norrvallaUrl, parseNorrvalla, mustasaariHoursUrl, parseMustasaari, kristiinaUrl, kristiinaExceptionsUrl, parseKristiina, laihiaUrl, laihiaExceptionsUrl, parseLaihia, vesiveijariUrl, parseVesiVeijari, pietarsaariUrl, parsePietarsaari } from "./vaasa-region-pool-hours.mjs";
import { jamsaKoskikaraPool } from "./jamsa-koskikara-pool-hours.mjs";
import { leivonmakiPool } from "./finnish-joutsa-leivonmaki-hours.mjs";
import { piispalaHolidayPool } from "./piispala-holiday-pool-hours.mjs";
import { parseSomeroCurrent,ownsSomeroCurrent } from "./fi-somero-current.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";

import { aarresaariHoursPool } from "./aarresaari-pool-hours.mjs";

import { northernOstrobothniaPools } from "./northern-ostrobothnia-pool-hours.mjs";
import { southInlandPools } from "./alavus-ahtari-pool-hours.mjs";

import { westernInteriorPools } from "./ulvila-virkku-pool-hours.mjs";
import { kurikkaPools } from "./kurikka-municipal-pool-hours.mjs";

import { joensuuPools } from "./joensuu-pool-hours.mjs";

import { jokihelmiPool } from "./padasjoki-jokihelmi-pool-hours.mjs";
import { municipalRefreshPools } from "./fi-municipal-refresh.mjs";
import { municipalWinterPools } from "./fi-municipal-winter.mjs";
import { spaAdditions } from "./fi-spa-additions.mjs";
import { publicAdditions } from "./fi-public-additions.mjs";
import { municipalAdditions } from "./fi-municipal-additions.mjs";
import { puuharyhmaPools } from "./puuharyhma-seasonal-pool-hours.mjs";
import { serenaPool } from "./serena-pool-hours.mjs";
import {
  karhulaPoolUrl, parseKarhulaPool,
  tammisaariPoolUrl, parseTammisaariPool,
} from "./finnish-pool-hours-kotka-tammisaari.mjs";
import { huovinrinnePool } from "./fi-huovinrinne-closure.mjs";
import { renovationClosurePools } from "./fi-renovation-closures.mjs";
import { tervakoskiReopeningPool } from "./fi-tervakoski-reopening.mjs";

import { lempoistenPublicHours } from "./fi-lempoisten-public-programmes.mjs";
import { jollasrantaPublicHours } from "./fi-jollasranta-public-hours.mjs";
import { publicSaunaHours } from "./fi-sauna-hours.mjs";
import { liikuttajat90Pool,liikuttajatSpecs } from "./fi-liikuttajat-90min-hours.mjs";
import { aurlahdenBookingClock } from "./fi-aurlahden-booking-clock.mjs";
import { arcticForestBookablePool } from "./fi-arctic-forest-spa-bookable-hours.mjs";
import { lainePublicPool } from "./fi-lainesauna-public-dates.mjs";
import { saunatPublicPool,saunatPublicSpecs,furuvikPublicPool,uunisaariPublicPool } from "./fi-saunat-public-ticket-hours.mjs";
const withSaunatPublic=route=>{const spec=saunatPublicSpecs.find(s=>s.id===route.id);return spec?saunatPublicPool(spec,route):route;};
import {pajulahtiCurrentPool} from "./fi-pajulahti-current-hours.mjs";
import {stGeorgeEventPool} from "./fi-st-george-events.mjs";
import { winterSaunaHours, nakkilaPool } from "./fi-more-reviewed-sauna-hours.mjs";
import { skyPool } from "./fi-sky-pool.mjs";
import { winterAccessPools } from "./finnish-winter-access-hours.mjs";
import { finnishWinterOperatorHours } from "./fi-winter-operator-hours.mjs";
import { finnishSaunaVisitorHours } from "./fi-sauna-visitor-hours.mjs";
import { arcticSaunaHours } from "./fi-booking-hours.mjs";
import { finnishYearEndEditions, finnishYearEndPool } from "./finnish-year-end-hours.mjs";

import { poukamaReopened } from "./kemijarvi-poukama-reopened.mjs";

import { lehtimakiPublicAccess } from "./fi-lehtimaki-public-access.mjs";
import { ahvenistoSeasonClosure } from "./fi-ahvenisto-season-closure.mjs";
import { outdoorSeasonClosurePools } from "./fi-outdoor-season-closures.mjs";
import { fitpitLanePool } from "./fi-fitpit-bookable-lanes.mjs";
import { apparaBookablePool } from "./fi-appara-bookable-hours.mjs";
import { currentSpaSaunaClosurePools } from "./fi-current-spa-sauna-closures.mjs";
import { currentIndoorRenovationPools } from "./fi-current-indoor-renovations.mjs";
import { loylykonttiPools } from "./fi-loylykontti-bookable-sessions.mjs";
import { twoRenovationStatusPools } from "./fi-two-renovation-status.mjs";
import { seasonalSaunaClosurePools } from "./fi-seasonal-sauna-closures.mjs";
import { reviewedYearEndSpaPools } from "./fi-reviewed-yearend-spa-hours.mjs";
import { supplementedYearEndSpaPools } from "./fi-supplemented-yearend-spa-hours.mjs";

export const finnishPools = [
  jollasrantaPublicHours(),
  lempoistenPublicHours(),
  ...[lehtimakiPublicAccess, ahvenistoSeasonClosure, ...outdoorSeasonClosurePools, ...loylykonttiPools, fitpitLanePool(), apparaBookablePool(), ...currentIndoorRenovationPools, ...currentSpaSaunaClosurePools, ...twoRenovationStatusPools, ...seasonalSaunaClosurePools,
    ...reviewedYearEndSpaPools.map(withSaunatPublic), ...supplementedYearEndSpaPools, poukamaReopened]
    .map(entry => ({ ...entry, reviewedFrom: "2026-12-31" })),
  ...winterAccessPools,
  ...finnishWinterOperatorHours,
  ...finnishSaunaVisitorHours,
  arcticSaunaHours,
  ...finnishYearEndEditions.filter(row => row.first).map(finnishYearEndPool),
  olariClosurePool(), jukuparkCurrentPool(), niskalampiCurrentPool(), koivurantaCurrentPool(), falkinkoskiCurrentPool(), maskuSaunaHours, haikkoCurrentPool, kaihuSaunaPool(), ukkohallaSaunaPool(), satamakonttoriCurrentPool(), ...wildernessSaunaPools, ...saloWinterProgrammes, ...newVenueProgrammes, ...vantaaWinterWaterPools, ...espooWinterWaterPools, ...helsinkiWinterWaterPools, stGeorgeEventPool(), pajulahtiCurrentPool(), furuvikPublicPool(), uunisaariPublicPool(), ...publicSaunaHours.map(route=>{if(route.id==="fi-aurlahden-sauna-lohja")return aurlahdenBookingClock(route);if(route.id==="fi-arctic-forest-spa-rovaniemi")return arcticForestBookablePool(route);const spec=liikuttajatSpecs.find(s=>s.id===route.id);return spec?liikuttajat90Pool(spec,route):withSaunatPublic(route);}),
  ...winterSaunaHours,
  nakkilaPool,
  skyPool,
  ...municipalRefreshPools,
  ...municipalWinterPools,
  ...municipalAdditions, ...publicAdditions.map(route=>route.id==="fi-lainesauna"?lainePublicPool():route), ...spaAdditions.map(route=>route.id==="fi-ametistikylpyla"?ametistiRegionalHours():withSaunatPublic(route)), ...puuharyhmaPools, serenaPool,
  jokihelmiPool,
  ...joensuuPools,
  ...westernInteriorPools,
  ...kurikkaPools,
  ...northernOstrobothniaPools,
  ...southInlandPools,
  aarresaariHoursPool,
  ...southOstrobothniaPools,
  ...lapuaPools,
  // Sataman Viilu seed + collector both 2027-02-28: no-shorten guard.
  ...jyvaskylaLahtiSaunas.map(e => e.id === "fi-sataman-viilu-sauna-jyvaskyla" ? noShorten(e.id, e.url, e.parse) : e),
  single("fi-norrvallan-uimahalli", norrvallaUrl, parseNorrvalla),
  single("fi-mustasaaren-uimahalli", mustasaariHoursUrl, parseMustasaari),
  extra("fi-kristiinankaupungin-uimahalli", kristiinaUrl, kristiinaExceptionsUrl, parseKristiina),
  extra("fi-laihian-uimahalli", laihiaUrl, laihiaExceptionsUrl, parseLaihia),
  single("fi-uintikeskus-vesiveijari", vesiveijariUrl, parseVesiVeijari),
  noShorten("fi-pietarsaaren-uimahalli", pietarsaariUrl, parsePietarsaari),
  jamsaKoskikaraPool,
  leivonmakiPool,
  piispalaHolidayPool,
  ...jyvaskylaKajaaniPools,
  ...mikkeliPools,
  ...pirkanmaaPools,
  ...urheiluhallitPools,
  porvooPool,
  leviWaterWorld,
  ...lappeenrantaPools,
  santasportPool,
  vesihiisiPool,
  saimaaPool,
  ...hameenlinnaPools,
  ...holidayClubPools,
  single(jakomakiId, jakomakiUrl, parseJakomakiPool),
  single(pirkkolaId, pirkkolaUrl, parsePirkkolaPool),
  single(itakeskusPoolId, itakeskusHoursUrl, parseItakeskusPool),
  // Municipal (finnish-municipal-pool-hours.mjs): Lahti, Kuopio, Pori,
  // Tampere, Jyväskylä — 14.
  single("fi-lahden-uimahalli", lahtiPoolUrl("fi-lahden-uimahalli"), parseLahtiPool),
  single("fi-kivimaan-uimahalli", lahtiPoolUrl("fi-kivimaan-uimahalli"), parseLahtiPool),
  single("fi-nastolan-uimahalli", lahtiPoolUrl("fi-nastolan-uimahalli"), parseLahtiPool),
  single("fi-saksalan-uimahalli", lahtiPoolUrl("fi-saksalan-uimahalli"), parseLahtiPool),
  single("fi-kuntolaakson-uimahalli", kuopioPoolUrl("fi-kuntolaakson-uimahalli"), parseKuopioPool),
  single("fi-lippumaen-uimahalli", kuopioPoolUrl("fi-lippumaen-uimahalli"), parseKuopioPool),
  noShorten("fi-porin-keskustan-uimahalli", poriPoolUrl("fi-porin-keskustan-uimahalli"), parsePoriPool),
  noShorten("fi-meri-porin-uimahalli", poriPoolUrl("fi-meri-porin-uimahalli"), parsePoriPool),
  extra("fi-tampereen-uintikeskus", tamperePoolUrl("fi-tampereen-uintikeskus"), tampereChristmasMemoUrl, parseTamperePool),
  single("fi-pyynikin-uimahalli", tamperePoolUrl("fi-pyynikin-uimahalli"), parseTamperePool),
  noShorten("fi-hervannan-uimahalli", tamperePoolUrl("fi-hervannan-uimahalli"), parseTamperePool),
  single("fi-tesoman-uimahalli", tamperePoolUrl("fi-tesoman-uimahalli"), parseTamperePool),
  // Batch 2 (finnish-pool-hours-st.mjs / -uw.mjs): Tuusula, Salo,
  // Siuntio, Suonenjoki, Sysmä, Tornio, Vaasa, Ylivieska, Ylöjärvi,
  // Valkeakoski, Kouvola x3 — 13.
  single("fi-tuusulan-uimahalli", tuusulaPoolUrl("fi-tuusulan-uimahalli"), parseTuusulaPool),
  single("fi-salon-uimahalli", saloPoolUrl("fi-salon-uimahalli"), parseSaloPool),
  single("fi-siuntion-uimahalli", siuntioPoolUrl("fi-siuntion-uimahalli"), parseSiuntioPool),
  single("fi-suonenjoen-uimahalli", suonenjokiPoolUrl("fi-suonenjoen-uimahalli"), parseSuonenjokiPool),
  single("fi-sysman-uimahalli", sysmaPoolUrl("fi-sysman-uimahalli"), parseSysmaPool),
  extra("fi-tornion-uimahalli-kylpyla", tornioPoolUrl("fi-tornion-uimahalli-kylpyla"), tornioExceptionsUrl, parseTornioPool),
  noShorten("fi-vaasan-uimahalli", vaasaPoolUrl("fi-vaasan-uimahalli"), parseVaasaPool),
  single("fi-ylivieskan-liikuntakeskuksen-uimahalli", ylivieskaPoolUrl("fi-ylivieskan-liikuntakeskuksen-uimahalli"), parseYlivieskaPool),
  single("fi-ylojarven-urheilutalon-uimahalli", ylojarviPoolUrl("fi-ylojarven-urheilutalon-uimahalli"), parseYlojarviPool),
  pirkanmaaValkeakoski,
  kouvola("fi-inkeroisten-uimahalli"),
  kouvola("fi-kuusankosken-uimahalli"),
  valkealaRantasaunaRoute(kouvola("fi-valkealatalon-uimahalli")),
  // Round 2 (finnish-pool-hours-r2.mjs): PikkuSaimaa, Seinäjoki, Somero,
  // Wintteri, Savitaipale, Ilomantsi — 6.
  single("fi-uimahalli-pikkusaimaa", pikkuSaimaaPoolUrl("fi-uimahalli-pikkusaimaa"), parsePikkuSaimaaPool),
  { ...extra("fi-someron-uimahalli-loiske", someroPoolUrl("fi-someron-uimahalli-loiske"), someroExceptionsUrl,
    (html,source,id,extraHtml)=>dateIn(source)>="2026-12-31"?parseSomeroCurrent(html,extraHtml,source,id):parseSomeroPool(html,source,id,extraHtml)),
    ownsPrevious:ownsSomeroCurrent },
  single("fi-wintterin-uimahalli", wintteriPoolUrl("fi-wintterin-uimahalli"), parseWintteriPool),
  noShorten("fi-savitaipaleen-uimahalli", savitaipalePoolUrl("fi-savitaipaleen-uimahalli"), parseSavitaipalePool),
  single("fi-ilomantsin-uimahalli", ilomantsiPoolUrl("fi-ilomantsin-uimahalli"), parseIlomantsiPool),
  extra("fi-kiteen-uimahalli-vespeli", kiteePoolUrl("fi-kiteen-uimahalli-vespeli"), kiteeFridayClosureUrl, parseKiteePool),
  single("fi-varkauden-uimahalli-ilopisara", ilopisaraPoolUrl("fi-varkauden-uimahalli-ilopisara"), parseIlopisaraPool),
  extra("fi-vesiliikuntakeskus-sampola", sampolaPoolUrl("fi-vesiliikuntakeskus-sampola"), sampolaHinnastoUrl, parseSampolaPool),
  single("fi-kiuruveden-uimahalli", kiuruvesiPoolUrl("fi-kiuruveden-uimahalli"), parseKiuruvesiPool),
  single("fi-pieksamaen-uimahalli", pieksamakiPoolUrl("fi-pieksamaen-uimahalli"), parsePieksamakiPool),
  single("fi-tanhuvaara-sport-spa", tanhuvaaraPoolUrl("fi-tanhuvaara-sport-spa"), parseTanhuvaaraPool),
single("fi-hyvinkaan-sveitsin-uimala", hyvinkaaPoolUrl("fi-hyvinkaan-sveitsin-uimala"), parseHyvinkaaPool),
single("fi-kirkkonummen-uimahalli", kirkkonummiPoolUrl("fi-kirkkonummen-uimahalli"), parseKirkkonummiPool),
single("fi-rajamaen-uimahalli", rajamakiPoolUrl("fi-rajamaen-uimahalli"), parseRajamakiPool),
single("fi-virkistysuimala-neidonkeidas", neidonkeidasPoolUrl("fi-virkistysuimala-neidonkeidas"), parseNeidonkeidasPool),
  single("fi-vihdin-uimahalli", vihtiPoolUrl("fi-vihdin-uimahalli"), parseVihtiPool),
  single("fi-saukko-iisalmen-uimahalli", saukkoPoolUrl("fi-saukko-iisalmen-uimahalli"), parseSaukkoPool),
  single("fi-hollolan-uimahalli", hollolaPoolUrl("fi-hollolan-uimahalli"), parseHollolaPool),
  single("fi-heinolan-uimahalli", heinolaPoolUrl("fi-heinolan-uimahalli"), parseHeinolaPool),
  single("fi-huittisten-uimahalli", huittinenPoolUrl("fi-huittisten-uimahalli"), parseHuittinenPool),
  single("fi-kokemaen-uimahalli", kokemakiPoolUrl("fi-kokemaen-uimahalli"), parseKokemakiPool),
  single("fi-vapaa-aikakeskus-rysan-uimahalli", merikarviaPoolUrl("fi-vapaa-aikakeskus-rysan-uimahalli"), parseMerikarviaPool),
  single("fi-kitinvaparin-uimahalli", kannusPoolUrl("fi-kitinvaparin-uimahalli"), parseKannusPool),
  single("fi-liperin-uimahalli-liprakka", liperiPoolUrl("fi-liperin-uimahalli-liprakka"), parseLiperiPool),
  single("fi-outokummun-uimahalli", outokumpuPoolUrl("fi-outokummun-uimahalli"), parseOutokumpuPool),
  single("fi-kuortaneen-uintikeskus-oy", kuortanePoolUrl("fi-kuortaneen-uintikeskus-oy"), parseKuortanePool),
  single("fi-virkistyskylpyla-kiannon-kuohut", kiannonPoolUrl("fi-virkistyskylpyla-kiannon-kuohut"), parseKiannonPool),
  single("fi-vetelin-uimahalli", veteliPoolUrl("fi-vetelin-uimahalli"), parseVeteliPool),
  single("fi-siilashallin-uimahalli", siilashalliPoolUrl("fi-siilashallin-uimahalli"), parseSiilashalliPool),
  single("fi-karkolan-uimahalli", karkolaPoolUrl("fi-karkolan-uimahalli"), parseKarkolaPool),
  extra("fi-lieksan-uimahalli", lieksaPoolUrl("fi-lieksan-uimahalli"), lieksaChristmasUrl, parseLieksaPool),
  single("fi-mantan-uimahalli", manttaPoolUrl("fi-mantan-uimahalli"), parseManttaPool),
  extra("fi-vuokatin-uimahalli", vuokattiPoolUrl("fi-vuokatin-uimahalli"), vuokattiHallUrl, parseVuokattiPool),
  extra("fi-kaarinan-uimahalli", kaarinaPoolUrl("fi-kaarinan-uimahalli"), kaarinaExceptionsUrl, parseKaarinaPool),
  single("fi-kangasalan-uimahalli-kuohu", kangasalaPoolUrl("fi-kangasalan-uimahalli-kuohu"), parseKangasalaPool),
  extra("fi-nivalan-uimahalli-uikko", nivalaPoolUrl("fi-nivalan-uimahalli-uikko"), nivalaHallUrl, parseNivalaPool),
  noShorten("fi-orimattilan-uimahalli", orimattilaPoolUrl("fi-orimattilan-uimahalli"), parseOrimattilaPool),
  single("fi-pyhajarven-uimahalli", pyhajarviPoolUrl("fi-pyhajarven-uimahalli"), parsePyhajarviPool),
  single("fi-kuhmon-uimahalli", kuhmoPoolUrl("fi-kuhmon-uimahalli"), parseKuhmoPool),
  single("fi-vesimaailma-louhi", louhiPoolUrl("fi-vesimaailma-louhi"), parseLouhiPool),
  single("fi-uimahalli-lahde", oulainenPoolUrl("fi-uimahalli-lahde"), parseOulainenPool),
  extra("fi-lylyn-pisara", lylynPoolUrl("fi-lylyn-pisara"), lylynExtraUrl, parseLylynPool),
  { ...extra("fi-tropiclandia", tropiclandiaPoolUrl("fi-tropiclandia"), tropiclandiaExtraUrl, parseTropiclandiaPool), ownsPrevious: ownsTropiclandiaPrevious },
  // Ivalo closure still unwired (same hook question as before):
  // single("fi-ivalon-uimahalli", ivaloPoolUrl("fi-ivalon-uimahalli"), parseIvaloClosure),
  // Linnoitus enabled 2026-12-12: PTV "updated" date is a nightly bulk
  // sync (worker-e-linnoitus-kotka-r16); hamina.fi week is authoritative.
  single("fi-linnoituksen-uimahalli", linnoitusPoolUrl("fi-linnoituksen-uimahalli"), parseLinnoitusPool),
  // Round 3 (finnish-pool-hours-r3.mjs): Rauma, Teuva, Vesipekka,
  // Kunnonpaikka, VesiVelho, Suolahti — 7.
  single("fi-rauman-uimahalli", raumaPoolUrl("fi-rauman-uimahalli"), parseRaumaPool),
  single("fi-teuvan-uimahalli", teuvaPoolUrl("fi-teuvan-uimahalli"), parseTeuvaPool),
  single("fi-kuntokeidas-vesipekka", raahePoolUrl("fi-kuntokeidas-vesipekka"), parseRaahePool),
  single("fi-kylpylahotelli-kunnonpaikka", kunnonpaikkaPoolUrl("fi-kylpylahotelli-kunnonpaikka"), parseKunnonpaikkaPool),
  ...aanekoskiPools,
  // Round 4 (finnish-pool-hours-r4.mjs): SaniFani, Heikinhalli,
  // Rautalampi — 3.
  single("fi-kylpyla-sanifani", saniFaniPoolUrl("fi-kylpyla-sanifani"), parseSaniFaniPool),
  single("fi-uimahalli-heikinhalli", kinnulaR4PoolUrl("fi-uimahalli-heikinhalli"), parseKinnulaR4Pool),
  single("fi-rautalammin-uimahalli", rautalampiR4PoolUrl("fi-rautalammin-uimahalli"), parseRautalampiR4Pool),
  single("fi-vierumaen-uimahalli", vierumakiPoolUrl("fi-vierumaen-uimahalli"), parseVierumakiPool),
  // Kotka + Tammisaari (2026-12-12 Lenovo captures): swim-only Kotka
  // (entry model undecided, 1.1/6.1 unconfirmed), Tammisaari swim+entry
  // capped 2027-02-28 (no February exception row; exact row-set pin).
  single("fi-kotkan-uimala-katariina", katariinaPoolUrl("fi-kotkan-uimala-katariina"), parseKatariinaPool),
  single("fi-karhulan-uimahalli", karhulaPoolUrl("fi-karhulan-uimahalli"), parseKarhulaPool),
  noShorten("fi-tammisaaren-uimahalli", tammisaariPoolUrl("fi-tammisaaren-uimahalli"), parseTammisaariPool),
  // Huovinrinne: closed for renovation, public sessions paused
  // 14.12.2025 (Senaatti owner notice); closed programme + visitor
  // scrub so the Retkikohteet tourist URL never returns on refresh.
  huovinrinnePool,
  // Tervakoski reopened 21.11.2026 after the structural repairs. The
  // new route requires both the reopening and current holiday notices.
  tervakoskiReopeningPool(),
  // Keuruu + Simmari: renovation-closed pools (closed swim programme +
  // closure record, Huovinrinne pattern); gym/sauna-evening/card-desk
  // services are never encoded as swim hours.
  ...renovationClosurePools,
];

if (new Set(finnishPools.map(entry => entry.id)).size !== finnishPools.length) {
  throw new Error("Finnish registry contains duplicate catalogue ids");
}
for (const entry of finnishPools) {
  if (typeof entry.url !== "string" || !entry.url.startsWith("https://")) {
    throw new Error(`Finnish registry entry has no source URL: ${entry.id}`);
  }
  if (entry.extraUrl && !entry.extraUrl.startsWith("https://")) {
    throw new Error(`Finnish registry entry has no extra URL: ${entry.id}`);
  }
  if (typeof entry.parse !== "function") {
    throw new Error(`Finnish registry entry has no parser: ${entry.id}`);
  }
  // No double-wiring: venues the pre-existing Finnish-city / Oulu
  // branches already handle must never appear in this registry.
  if (finnishCityPoolUrl(entry.id) || ouluPoolUrl(entry.id)) {
    throw new Error(`Finnish registry double-wires a venue an existing prepare branch handles: ${entry.id}`);
  }
}
