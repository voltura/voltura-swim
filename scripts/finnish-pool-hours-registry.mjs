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
// NOT wired (7):
// - fi-kotkan-uimala-katariina (Katariina) and fi-karhulan-uimahalli
//   (Karhula): UNVALIDATED — kotka.fi drops connections from this VM, no
//   saved raw HTML; Karhula's hyvinvointia mirror alone is not enough
//   for its two-source parser. Needs a fetch from Lenovo or another
//   network.
// - fi-kiteen-uimahalli-vespeli (Kitee): JS shell — a plain fetch returns
//   200 with no hours in the HTML, so wiring must trigger on a content
//   check, not only on a fetch error. A browser source module exists
//   (scripts/finnish-kitee-browser-source.mjs) but is unwired and unrun.
// - fi-luumaen-palvelukeskuksen-allasosasto (Luumäki allasosasto): left
//   unwired per the wiring brief (no LIPAS match / no catalogue id to
//   invent). NOTE: public/pilots/fi/catalog.v1.json does in fact contain
//   an entry with that id and the matching luumaki.fi website — the
//   brief's premise looks outdated, but the venue stays unwired until
//   the parent confirms the id is the right one; do not wire it on the
//   strength of this note alone.
// - fi-kuhmon-uimahalli (Kuhmo) and fi-ikaalisten-kylpyla (Ikaalinen):
//   their round-5 parsers return dated-record arrays over plain-text
//   input, not { hours, exceptions } over HTML, and there is no
//   HTML -> records path in the refresh — wiring them would need a new
//   text-extraction + record -> exceptions conversion layer, unvalidated.
//   Kuhmo's records also cover only the 21–27 Dec week, not an ordinary
//   week. Leave unwired until that conversion is built and validated.
// - Valkeala rantasauna: parseValkealaRantasauna returns kind "sauna"
//   hours and has no catalogue section id — the batch-2 registry already
//   excludes it; do not merge its hours into the pool section.
//
// Shared-facility collisions: none. The three Kouvola halls share one
// exceptions URL and the two Äänekoski halls share one cashier URL, but each
// is a distinct catalogue facility with its own hall page, so each is
// wired separately with its own entry and extraUrl.
import { finnishCityPoolUrl, ouluPoolUrl } from "./finnish-icelandic-pool-hours.mjs";
import {
  lahtiPoolUrl, parseLahtiPool,
  kuopioPoolUrl, parseKuopioPool,
  poriPoolUrl, parsePoriPool,
  tamperePoolUrl, parseTamperePool,
} from "./finnish-municipal-pool-hours.mjs";
import {
  tuusulaPoolUrl, parseTuusulaPool,
  saloPoolUrl, parseSaloPool,
  siuntioPoolUrl, parseSiuntioPool,
  suonenjokiPoolUrl, parseSuonenjokiPool,
  sysmaPoolUrl, parseSysmaPool,
  tornioPoolUrl, parseTornioPool,
} from "./finnish-pool-hours-st.mjs";
import {
  vaasaPoolUrl, parseVaasaPool,
  ylivieskaPoolUrl, parseYlivieskaPool,
  ylojarviPoolUrl, parseYlojarviPool,
  kouvolaPoolUrl, kouvolaExceptionsUrl, parseKouvolaPool,
} from "./finnish-pool-hours-uw.mjs";
import {
  pikkuSaimaaPoolUrl, parsePikkuSaimaaPool,
  someroPoolUrl, parseSomeroPool,
  wintteriPoolUrl, parseWintteriPool,
  savitaipalePoolUrl, parseSavitaipalePool,
  ilomantsiPoolUrl, parseIlomantsiPool,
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
import { jamsaKoskikaraPool } from "./jamsa-koskikara-pool-hours.mjs";
import { leivonmakiPool } from "./finnish-joutsa-leivonmaki-hours.mjs";
import { piispalaHolidayPool } from "./piispala-holiday-pool-hours.mjs";

import { aarresaariHoursPool } from "./aarresaari-pool-hours.mjs";

import { northernOstrobothniaPools } from "./northern-ostrobothnia-pool-hours.mjs";
import { southInlandPools } from "./alavus-ahtari-pool-hours.mjs";

import { westernInteriorPools } from "./ulvila-virkku-pool-hours.mjs";
import { kurikkaPools } from "./kurikka-municipal-pool-hours.mjs";

import { joensuuPools } from "./joensuu-pool-hours.mjs";

import { jokihelmiPool } from "./padasjoki-jokihelmi-pool-hours.mjs";
import { municipalRefreshPools } from "./fi-municipal-refresh.mjs";

export const finnishPools = [
  ...municipalRefreshPools,
  jokihelmiPool,
  ...joensuuPools,
  ...westernInteriorPools,
  ...kurikkaPools,
  ...northernOstrobothniaPools,
  ...southInlandPools,
  aarresaariHoursPool,
  ...southOstrobothniaPools,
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
  single("fi-porin-keskustan-uimahalli", poriPoolUrl("fi-porin-keskustan-uimahalli"), parsePoriPool),
  single("fi-meri-porin-uimahalli", poriPoolUrl("fi-meri-porin-uimahalli"), parsePoriPool),
  single("fi-tampereen-uintikeskus", tamperePoolUrl("fi-tampereen-uintikeskus"), parseTamperePool),
  single("fi-pyynikin-uimahalli", tamperePoolUrl("fi-pyynikin-uimahalli"), parseTamperePool),
  single("fi-hervannan-uimahalli", tamperePoolUrl("fi-hervannan-uimahalli"), parseTamperePool),
  single("fi-tesoman-uimahalli", tamperePoolUrl("fi-tesoman-uimahalli"), parseTamperePool),
  // Batch 2 (finnish-pool-hours-st.mjs / -uw.mjs): Tuusula, Salo,
  // Siuntio, Suonenjoki, Sysmä, Tornio, Vaasa, Ylivieska, Ylöjärvi,
  // Valkeakoski, Kouvola x3 — 13.
  single("fi-tuusulan-uimahalli", tuusulaPoolUrl("fi-tuusulan-uimahalli"), parseTuusulaPool),
  single("fi-salon-uimahalli", saloPoolUrl("fi-salon-uimahalli"), parseSaloPool),
  single("fi-siuntion-uimahalli", siuntioPoolUrl("fi-siuntion-uimahalli"), parseSiuntioPool),
  single("fi-suonenjoen-uimahalli", suonenjokiPoolUrl("fi-suonenjoen-uimahalli"), parseSuonenjokiPool),
  single("fi-sysman-uimahalli", sysmaPoolUrl("fi-sysman-uimahalli"), parseSysmaPool),
  single("fi-tornion-uimahalli-kylpyla", tornioPoolUrl("fi-tornion-uimahalli-kylpyla"), parseTornioPool),
  single("fi-vaasan-uimahalli", vaasaPoolUrl("fi-vaasan-uimahalli"), parseVaasaPool),
  single("fi-ylivieskan-liikuntakeskuksen-uimahalli", ylivieskaPoolUrl("fi-ylivieskan-liikuntakeskuksen-uimahalli"), parseYlivieskaPool),
  single("fi-ylojarven-urheilutalon-uimahalli", ylojarviPoolUrl("fi-ylojarven-urheilutalon-uimahalli"), parseYlojarviPool),
  pirkanmaaValkeakoski,
  kouvola("fi-inkeroisten-uimahalli"),
  kouvola("fi-kuusankosken-uimahalli"),
  kouvola("fi-valkealatalon-uimahalli"),
  // Round 2 (finnish-pool-hours-r2.mjs): PikkuSaimaa, Seinäjoki, Somero,
  // Wintteri, Savitaipale, Ilomantsi — 6.
  single("fi-uimahalli-pikkusaimaa", pikkuSaimaaPoolUrl("fi-uimahalli-pikkusaimaa"), parsePikkuSaimaaPool),
  single("fi-someron-uimahalli-loiske", someroPoolUrl("fi-someron-uimahalli-loiske"), parseSomeroPool),
  single("fi-wintterin-uimahalli", wintteriPoolUrl("fi-wintterin-uimahalli"), parseWintteriPool),
  single("fi-savitaipaleen-uimahalli", savitaipalePoolUrl("fi-savitaipaleen-uimahalli"), parseSavitaipalePool),
  single("fi-ilomantsin-uimahalli", ilomantsiPoolUrl("fi-ilomantsin-uimahalli"), parseIlomantsiPool),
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
];

if (new Set(finnishPools.map(entry => entry.id)).size !== finnishPools.length) {
  throw new Error("Finnish registry contains duplicate catalogue ids");
}
if (finnishPools.length !== 88) {
  throw new Error(`Finnish registry changed: expected 88 wired venues, found ${finnishPools.length}`);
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
