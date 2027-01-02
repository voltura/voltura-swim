import { strandparkPool } from "./danish-strandpark.mjs";
import { solroedPool } from "./solroed-pool-hours.mjs";
import { greveHilleroedPools } from "./greve-hilleroed-pool-hours.mjs";
import { easternMunicipalPools } from "./danish-eastern-municipal-hours.mjs";
import { bornholmPools } from "./bornholm-pool-hours.mjs";
import { holbaekGriffenPools } from "./holbaek-griffen-hours.mjs";
import { hoersholmPool } from "./hoersholm-pool.mjs";
import { hjortespringbadetPool } from "./hjortespringbadet-hours.mjs";
import { bindHorsensProgrammes, horsensId, horsensUrl, parseHorsensPool } from "./horsens-pool-hours.mjs";
import { faaborgPool } from "./faaborg-pool-hours.mjs";
import { danishLocalSwimPools } from "./danish-local-swim-hours.mjs";
import { winterPublicPools } from "./danish-winter-public-hours.mjs";
import { danishOutdoorSeasonStatus } from "./danish-outdoor-season-status.mjs";
import { lyngbyPool } from "./danish-gapfill-round5-pool-hours.mjs";
// Wired registry — scripts/prepare-nordic-catalogue.mjs refreshes exactly
// these Danish venues. One entry per venue: { id, url, parse, extra? } where `id`
// is the catalogue facility id in public/pilots/dk/catalog.v1.json, `url`
// is the source page, and `parse` is (html, source, id, extra?) ->
// { hours, exceptions, closure? }. `extra` can fetch related official
// evidence, for example the original JPEG and rules for Skagen. Other parsers come from
// scripts/danish-municipal-pool-hours.mjs (4), scripts/danish-gapfill-
// pool-hours.mjs (10 of its 13) and scripts/danish-gapfill-round2-
// pool-hours.mjs (Fladså), plus the north-coast batch. The gapfill runners
// (refreshDanishGapfillPools etc.) are NOT this wiring — they are
// standalone runners on the shared resilience helpers; this registry is
// the prepare-nordic-catalogue wiring surface.
//
// Every id below was verified by venue NAME against
// public/pilots/dk/catalog.v1.json (266 facilities, checked 2026-12-09).
// Selectors were rewritten 2026-12-09 against live raw HTML fetched from
// this VM — see ../raw-html-validation-2026-12-09/denmark.md: 24/25
// parsers PASS by live execution. A live run against real HTML on the
// Lenovo publisher is still outstanding before relying on these in
// production (the PR's own rule); a changed page throws, never publishes
// wrong hours.
//
// NOT wired:
// - dk-oerestad-svoemmehal (Ørestad): uses the municipal current-week
//   Copenhagen route from 31 Dec 2026, not the pre-opening English table.
// - dk-soro-svoemmehal (Sorø): PROVISIONAL id, no catalogue entry exists
//   yet — the gapfill module itself says it must not be wired until the
//   venue is added. Do not invent a catalogue entry.
// - dk-aarhus-svoemmestadion (Aarhus next edition): already covered by
//   the pre-existing Aarhus branch in prepare-nordic-catalogue.mjs
//   (parseAarhusPool, validTo 2027-01-03). Do not double-wire; the
//   round-2 edition replaces it only when that edition expires.
// - dk-hvide-sande-svoemmehal (Hvide Sande): UNVERIFIED — only a
//   103-byte 403 page was ever saved; needs a Lenovo browser fetch,
//   and a re-check after the planned 27 Dec 2026 opening.
// - dk-erritsoe-idraetscenter temp conflict: status-only parser
//   (returns { status }, no hours) for the SAME facility as the wired
//   Erritsø hours parser — wire hours only. The 27.5 vs 26.5 °C temp
//   conflict stands unresolved; no single temp may be published.
// - dk-sjoerring-svoemmehal (Sjørring): no catalogue id, watch-only
//   parser that never publishes hours (Thursday free-swim time is
//   unpublished anywhere).
// - dk-hasle-vandland (Hasle Vandland) and dk-borup-varmtvandsbassin
//   (Borup): UNMAPPED — no catalogue facility exists for either venue
//   (checked by name 2026-12-09; Borupgaard Spa and Haslev Svømmehal
//   are different venues). They cannot be wired until seed entries
//   are created; do not guess ids.
//
// Fladså caveat: its hours are transcribed from poster IMAGES on the
// operator front page, not from page text — the parser pins both poster
// URLs (regular + Christmas) and throws if either poster disappears or
// changes, so a changed poster is a re-review signal, never silently
// stale hours.
//
// KCS / Strib / Hasle caveat: their hosts (simply.com) served a JS
// proof-of-work challenge to curl, but a plain Node fetch returned the
// real pages and all three parsers PASS live execution against them.
// If the WAF challenges fetchNordicSource again, the venue fails closed
// and keeps its last-good hours like any other fetch failure.
//
// Spa venues (Alsik, Kurbad Limfjorden) return spa-pool hours labelled
// as such ("Alsik Spa Pool", "Kurbad Limfjorden", kind "swim"); the
// catalogue sections for both are currently empty, so the labels are
// preserved verbatim and spa bathing is not presented as lap swimming.
import { parseEsbjergPool, parseHjoerringPool, parseSonderborgPool, parseViborgPool } from "./danish-municipal-pool-hours.mjs";
import { parseAlsikPool, parseDurupPool, parseErritsoePool, parseFredericiaPool, parseHaderslevPool,
  parseKcsBadeland, parseKurbadLimfjorden, parseMariboPool, retainMariboHoliday, parseStribPool, parseTangsoePool } from "./danish-gapfill-pool-hours.mjs";
import { parseFladsaaPool } from "./danish-gapfill-round2-pool-hours.mjs";

import {
  fetchFrederikshavnChristmas, fetchSkagenPoster, frederikshavnHoursUrl, helsingoerStatusUrl, parseFrederikshavnPublishedHours,
  parseHelsingoerStatus, parseSkagenPool, skagenHoursUrl,
} from "./danish-north-coast-hours.mjs";

import { aabenraaPools } from "./aabenraa-pool-hours.mjs";

import { copenhagenOutdoorPools } from "./copenhagen-outdoor-season.mjs";
import { copenhagenHarbourPools } from "./copenhagen-harbour-hours.mjs";

import { lalandiaPools } from "./lalandia-holiday-hours.mjs";

import { aalborgPools } from "./aalborg-pool-hours.mjs";

import { fetchNaestvedRules, naestvedId, naestvedUrl, parseNaestvedPool } from "./naestved-pool-hours.mjs";
import { loekkenId, loekkenUrl, parseLoekkenPool, retainLoekkenHours } from "./loekken-pool-hours.mjs";
import { hirtshalsPool } from "./hirtshals-pool-hours.mjs";
import { denmarkPublicHoursPools } from "./denmark-public-hours.mjs";
import { dgiVejlePool } from "./dgi-vejle-pool-hours.mjs";
import { egtvedId, egtvedUrl, fetchEgtvedPosters, parseEgtvedPool } from "./egtved-pool-hours.mjs";
import { thyregodId, thyregodUrl, parseThyregodHours } from "./thyregod-pool-hours.mjs";
import { fetchThyregodHolidayPosters } from "./thyregod-holiday-poster.mjs";

import { slotsoebadetPool } from "./slotsoebadet-pool-hours.mjs";

import { fetchRoskildeDecember, parseRoskildePublicHours, roskildeId, roskildeUrl } from "./roskilde-pool-hours.mjs";

import { taarnbyPools } from "./taarnby-pool-hours.mjs";

import { jammerbugtPools } from "./jammerbugt-pool-hours.mjs";
import { eastAllerodPools } from "./east-allerod-pool-hours.mjs";

import { rudersdalPools } from "./rudersdal-pool-hours.mjs";
import { koegePools } from "./koege-public-pool-hours.mjs";

import { furesoePools } from "./furesoe-pool-hours.mjs";

import { frederikssundPools } from "./frederikssund-pool-hours.mjs";

import { kildeskovHolidayPool } from "./kildeskovshallen-holiday-hours.mjs";
import { oelstykkePool } from "./oelstykke-pool-hours.mjs";

import { vadumPool } from "./vadum-pool-hours.mjs";
import { boerkopPool } from "./boerkop-pool-hours.mjs";
import { gladsaxeIndoorPools } from "./gladsaxe-indoor-hours.mjs";
import { glostrupPool } from "./glostrup-pool-hours.mjs";
import { odsherredPools } from "./odsherred-pool-hours.mjs";
import { funenPoolHours } from "./funen-pool-hours.mjs";

import { northJutlandPools } from "./north-jutland-swim-hours.mjs";
import { mariagerfjordPools } from "./mariagerfjord-pool-hours.mjs";

import { danish42Pools } from "./danish-42-pool-hours.mjs";
import { nebelVorbassePools } from "./danish-nebel-vorbasse-hours.mjs";
import { westCopenhagenRemainingPools } from "./west-copenhagen-remaining-pool-hours.mjs";
import { westJutlandRemainingPools } from "./west-jutland-remaining-pool-hours.mjs";
import { westAndTilstRemainingPools } from "./danish-west-tilst-remaining-hours.mjs";

export const danish42WiredIds = new Set(danish42Pools.map(entry => entry.id));

import { alhedeHedenstedPools } from './danish-alhede-hedensted-hours.mjs';
import { easternSchoolPools } from './eastern-school-pool-hours.mjs';

import { danishChristmasPools } from "./danish-december-public-hours.mjs";

export const danishPools = [
  strandparkPool,
  ...danishChristmasPools,
  ...danishOutdoorSeasonStatus,
  ...danishLocalSwimPools,
    ...winterPublicPools,
  faaborgPool,
  hjortespringbadetPool,
  { id: horsensId, url: horsensUrl, parse: parseHorsensPool, applyDetails: bindHorsensProgrammes },
  hoersholmPool,
  lyngbyPool,
  solroedPool,
  ...denmarkPublicHoursPools,
  dgiVejlePool,
  ...alhedeHedenstedPools,
  ...easternSchoolPools,
  ...danish42Pools,
  ...nebelVorbassePools,
  ...westCopenhagenRemainingPools,
  ...westJutlandRemainingPools,
  // Tilst's publisher currently returns an empty closure calendar.
  ...westAndTilstRemainingPools.filter(entry => entry.id !== "dk-tilst-skole-svoemmehal"),
  ...holbaekGriffenPools,
  ...greveHilleroedPools,
  ...easternMunicipalPools,
  ...northJutlandPools,
  ...bornholmPools,
  ...mariagerfjordPools,
  ...odsherredPools,
  ...funenPoolHours,
  boerkopPool,
  ...gladsaxeIndoorPools,
  glostrupPool,
  vadumPool,
  kildeskovHolidayPool,
  oelstykkePool,
  ...frederikssundPools,
  ...furesoePools,
  ...koegePools,
  ...rudersdalPools,
  ...jammerbugtPools,
  ...eastAllerodPools,
  ...taarnbyPools,
  { id: roskildeId, url: roskildeUrl, parse: parseRoskildePublicHours, extra: fetchRoskildeDecember },
  slotsoebadetPool,
  { id: naestvedId, url: naestvedUrl, parse: parseNaestvedPool, extra: fetchNaestvedRules },
  { id: loekkenId, url: loekkenUrl, parse: parseLoekkenPool, retainRegular: retainLoekkenHours },
  hirtshalsPool,
  { id: thyregodId, url: thyregodUrl, parse: parseThyregodHours, extra: fetchThyregodHolidayPosters },
  { id: egtvedId, url: egtvedUrl, parse: parseEgtvedPool, extra: fetchEgtvedPosters },
  ...aalborgPools,
  ...lalandiaPools,
  ...copenhagenOutdoorPools,
  ...copenhagenHarbourPools,
  ...aabenraaPools,
  { id: "dk-frederikshavn-svoemmehal", url: frederikshavnHoursUrl, parse: parseFrederikshavnPublishedHours, extra: fetchFrederikshavnChristmas },
  { id: "dk-skagen-kultur-og-fritidscenter", url: skagenHoursUrl, parse: parseSkagenPool, extra: fetchSkagenPoster },
  { id: "dk-helsingoer-svoemmearena", url: helsingoerStatusUrl, parse: parseHelsingoerStatus },
  { id: "dk-humlehoej-svoemmehal", url: "https://sonderborg.dk/kultur/svoemmehal/", parse: parseSonderborgPool },
  { id: "dk-svoemmestadion-danmark", url: "https://svdk.dk/aabningstider-svdk/", parse: parseEsbjergPool },
  { id: "dk-vandhuset-hjoerring", url: "https://hjoerringhallerne.hjoerring.dk/vandhuset/aabningstider-and-priser", parse: parseHjoerringPool },
  { id: "dk-viborg-svoemmehal", url: "https://viborgsvoemmehal.viborg.dk/aabningstider-for-svoemmehallen-og-varmtvandsbassin/", parse: parseViborgPool },
  { id: "dk-durup-svoemmehal", url: "https://durup-hallen.dk/svommehal", parse: parseDurupPool },
  { id: "dk-erritsoe-idraetscenter", url: "https://eic.dk/svoemmehal-aabningstider/", parse: parseErritsoePool },
  { id: "dk-fredericia-idraetscenter", url: "https://www.fic.dk/da/aabningstider", parse: parseFredericiaPool },
  { id: "dk-kurbad-limfjorden", url: "https://kurbadlimfjorden.dk/abningstider/", parse: parseKurbadLimfjorden },
  { id: "dk-skive-badeland", url: "https://kcskive.dk/badeland/", parse: parseKcsBadeland },
  { id: "dk-tangsoe-idraetscenter-svoemmehal", url: "https://tangsoecentret.dk/aabningstider/", parse: parseTangsoePool },
  { id: "dk-strib-svoemme-og-motionscenter", url: "https://lsok.dk/lsok-sport-kultur/organisation/aabningstider/", parse: parseStribPool },
  { id: "dk-alsik", url: "https://alsik.dk/alsik-spa/aabningstider/", parse: parseAlsikPool },
  { id: "dk-haderslev-svoemmehal", url: "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal", parse: parseHaderslevPool },
  { id: "dk-maribo-svoemmehal", url: "https://maribohallerne.dk/svoemmehallen/", parse: parseMariboPool, retainRegular: retainMariboHoliday },
  { id: "dk-fladsaa-svoemmehal", url: "https://fladsaahallen.dk/", parse: parseFladsaaPool },
];
