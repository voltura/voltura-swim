import { heydalurForRefresh } from "./heydalur-guest-hours.mjs";
import { bookedSpaVenuesForRefresh } from "./iceland-booked-spa-hours.mjs";
import { bryggjusaunaForRefresh } from "./bryggjusauna-hours.mjs";
import { vikForRefresh } from "./vik-winter-hours.mjs";
import { parliamentSpaForRefresh } from "./parliament-spa-hours.mjs";
import { editionSpaForRefresh } from "./iceland-edition-spa-hours.mjs";
import { akranesHolidayVenues } from "./akranes-holiday-hours.mjs";
import { hreyfingForRefresh } from "./hreyfing-spa-hours.mjs";
// Wired registry — scripts/prepare-nordic-catalogue.mjs refreshes exactly
// these Icelandic venues. Built from the venue-level `*VenuesForRefresh()`
// descriptor functions (one per module); each descriptor returns
// [{ slug, url, parse, extraUrl?, extra?, collect? }] where `parse` dispatches on the SLUG:
// (html, source, slug, extra?) -> { hours, exceptions }.
//
// Slug -> catalogue id is NOT mechanical: only 15 of 63 slugs map as
// "is-"+slug. Every id below was verified by venue NAME against
// public/pilots/is/catalog.v1.json (149 facilities). The registry entry
// keeps both: `id` is the catalogue facility id, `slug` is what the
// parser dispatches on, and `parse` is wrapped so the caller passes the
// catalogue id (Norway's contract) while the slug is translated inside.
//
// Grímsey now uses the newer corroborated municipal operating programme.
// NOT wired:
// - borgarnes-outdoor: same catalogue section as borgarnes-indoor
//   (is-sundlaugin-borgarnesi); both parsers return the identical week
//   (Mon–Fri 06:30–22:00, Sat–Sun 09:00–18:00, see
//   tests/borgarbyggd-pool-hours.test.mjs), so the indoor entry covers
//   both Borgarnes pools. Do not wire the same section twice.
//
// The two Garðabær venues share a holiday notice as extraUrl. The
// collector fetches both pages before it replaces last-good hours.
//
// Overlap: the 3 Hafnarfjörður venues (asvallalaug, sudurbaejarlaug,
// sundholl) are also served by the pre-existing hafnarfjordur handler in
// scripts/finnish-icelandic-pool-hours.mjs, which runs first in
// prepare-nordic-catalogue.mjs — the Iceland branch never runs for them,
// so they refresh exactly as before. They are still listed here so the
// registry is the complete record of validated venues; the 3
// Hafnarfjörður entries refresh via the pre-existing handler, not here.

import { grimseyCurrentRoute } from "./iceland-grimsey-current-hours.mjs";
import { akureyriVenuesForRefresh } from "./akureyri-pool-hours.mjs";
import { icelandWinterPools } from "./iceland-winter-hours.mjs";
import { partialWinterPools } from "./iceland-partial-winter-hours.mjs";
import { nautholsvik } from "./nautholsvik-hours.mjs";
import { selfossSpa } from "./selfoss-spa-hours.mjs";
import { skyLagoon } from "./sky-lagoon-hours.mjs";
import { arborgVenuesForRefresh } from "./arborg-pool-hours.mjs";
import { blonduosVenuesForRefresh } from "./blonduos-pool-hours.mjs";
import { bolungarvikVenuesForRefresh } from "./bolungarvik-pool-hours.mjs";
import { borgVenuesForRefresh } from "./borg-pool-hours.mjs";
import { borgarbyggdVenuesForRefresh } from "./borgarbyggd-pool-hours.mjs";
import { fjallabyggdVenuesForRefresh } from "./fjallabyggd-pool-hours.mjs";
import { fjardabyggdVenuesForRefresh } from "./fjardabyggd-pool-hours.mjs";
import { gardabaerVenuesForRefresh, urridaholtsForRefresh } from "./gardabaer-pool-hours.mjs";
import { grundarfjordurVenuesForRefresh } from "./grundarfjordur-pool-hours.mjs";
import { grindavikVenuesForRefresh } from "./grindavik-pool-hours.mjs";
import { hafnarfjordurVenuesForRefresh } from "./hafnarfjordur-pool-hours.mjs";
import { hvolsvollurVenuesForRefresh } from "./hvolsvollur-pool-hours.mjs";
import { isafjardarbaerVenuesForRefresh } from "./isafjardarbaer-pool-hours.mjs";
import { jadarsbakkiVenuesForRefresh } from "./jadarsbakki-pool-hours.mjs";
import { kirkjubaejarklausturVenuesForRefresh } from "./kirkjubaejarklaustur-pool-hours.mjs";
import { laugarvatnVenuesForRefresh } from "./laugarvatn-pool-hours.mjs";
import { laugaskardVenuesForRefresh } from "./laugaskard-pool-hours.mjs";
import { mosfellsbaerVenuesForRefresh } from "./mosfellsbaer-pool-hours.mjs";
import { mulathingVenuesForRefresh } from "./mulathing-pool-hours.mjs";
import { nordurthingVenuesForRefresh } from "./nordurthing-pool-hours.mjs";
import { olfusVenuesForRefresh } from "./olfus-pool-hours.mjs";
import { outdoorBathingVenuesForRefresh } from "./iceland-outdoor-bathing-hours.mjs";
import { icelandSpaVenuesForRefresh } from "./iceland-spa-hours.mjs";
import { sjalfsbjorgForRefresh } from "./iceland-sjalfsbjorg-hours.mjs";
import { bodathingiForRefresh } from "./iceland-bodathingi-hours.mjs";
import { newIcelandSpaVenuesForRefresh } from "./iceland-new-spa-hours.mjs";
import { rangarthingYtraVenuesForRefresh } from "./rangarthing-ytra-pool-hours.mjs";
import { reykjanesbaerVenuesForRefresh } from "./reykjanesbaer-pool-hours.mjs";
import { seltjarnarnesVenuesForRefresh } from "./seltjarnarnes-pool-hours.mjs";
import { skagafjordurVenuesForRefresh } from "./skagafjordur-pool-hours.mjs";
import { skeidgnupVenuesForRefresh } from "./skeidgnup-pool-hours.mjs";
import { grettislaugForRefresh } from "./grettislaug-pool-hours.mjs";
import { stykkisholmurVenuesForRefresh } from "./stykkisholmur-pool-hours.mjs";
import { sudurnesjabaerVenuesForRefresh } from "./sudurnesjabaer-pool-hours.mjs";
import { vestmannaeyjarVenuesForRefresh } from "./vestmannaeyjar-pool-hours.mjs";
import { vesturbyggdVenuesForRefresh } from "./vesturbyggd-pool-hours.mjs";
import { thingeyjarsveitVenuesForRefresh } from "./thingeyjarsveit-pool-hours.mjs";
import { fludirPoolForRefresh } from "./fludir-pool-hours.mjs";
import { southIcelandLagoonVenuesForRefresh } from "./south-iceland-lagoon-hours.mjs";
import { selarlaugPoolForRefresh } from "./selarlaug-pool-hours.mjs";
import { heidarborgAndHvammstangiForRefresh } from "./heidarborg-hvammstangi-hours.mjs";
import { kraumaAndVokForRefresh } from "./krauma-vok-pool-hours.mjs";
import { hofnForRefresh } from "./hofn-pool-hours.mjs";
import { budardalurForRefresh } from "./budardalur-pool-hours.mjs";
import { hoffellAndSolgardarForRefresh } from "./hoffell-solgardar-pool-hours.mjs";
import { gudrunarlaugForRefresh } from "./gudrunarlaug-hours.mjs";
import { northIcelandVenuesForRefresh } from "./north-iceland-pool-hours.mjs";
import { centerHotelsSpasForRefresh } from "./centerhotels-spa-hours.mjs";
import { vogarVenuesForRefresh } from "./vogar-pool-hours.mjs";

// Slug -> catalogue facility id, verified by venue name against
// public/pilots/is/catalog.v1.json. Brattahlíð is the Patreksfjörður pool
// (the catalogue facility carries the Brattahlíð page as its website).
const slugToId = {
  "heydalur":"is-heydalur",
  "meisauna-akureyri":"is-meisauna-akureyri",
  "laugar-spa":"is-laugar-spa",
  "bryggjusauna":"is-bryggjusauna",
  "parliament-spa": "is-parliament-spa",
  "reykjavik-edition-spa":"is-reykjavik-edition-spa",
  "hreyfing-spa": "is-hreyfing-spa",
  ...Object.fromEntries(icelandWinterPools.map(({slug}) => [slug, "is-" + slug])),
  ...Object.fromEntries(partialWinterPools.map(({slug}) => [slug, "is-" + slug])),
  "nautholsvik": "is-nautholsvik",
  "riverside-spa-selfoss": "is-riverside-spa-selfoss",
  "sky-lagoon": "is-sky-lagoon",
  "sundlaug-akureyrar": "is-sundlaug-akureyrar",
  "glerarlaug": "is-glerarlaug",
  "sundlaugin-i-hrisey": "is-sundlaugin-hrisey",
  "sundlaugin-i-grimsey": "is-sundlaugin-i-grimsey",
  "sundholl-selfoss": "is-sundholl-selfoss",
  "sundlaug-stokkseyrar": "is-sundlaugin-stokkseyri",
  "blonduos": "is-sundlaugin-blonduosi",
  "bolungarvik": "is-sundlaug-bolungarvikur",
  "borg": "is-sundlaugin-borg",
  "borgarnes-indoor": "is-sundlaugin-borgarnesi",
  "borgarnes-outdoor": "is-sundlaugin-borgarnesi",
  "kleppjarnsreykir": "is-sundlaugin-kleppjarnsreykjum",
  "varmaland": "is-sundlaugin-varmalandi",
  "siglufjordur": "is-sundlaug-siglufjardar",
  "olafsfjordur": "is-sundlaug-olafsfjardar",
  "stefanslaug-nordfjordur": "is-stefanslaug",
  "eskifjordur": "is-sundlaug-eskifjardar",
  "faskrudsfjordur": "is-sundlaugin-faskrudsfirdi",
  "stodvarfjordur": "is-sundlaug-stodvarfjardar",
  "breiddalur": "is-sundlaugin-breiddalsvik",
  "asgardslaug": "is-asgardslaug",
  "alftaneslaug": "is-alftaneslaug",
  urridaholtslaug: "is-urridaholtslaug",
  "grundarfjordur": "is-sundlaug-grundarfjardar",
  "grindavik": "is-sundlaug-grindavikur",
  "asvallalaug": "is-asvallalaug",
  "sudurbaejarlaug": "is-sudurbaejarlaug",
  "sundholl": "is-sundholl-hafnarfjardar",
  "hvolsvollur": "is-sundlaugin-hvolsvelli",
  "sundlaugin-a-flateyri": "is-sundlaugin-flateyri",
  "sundlaugin-a-sudureyri": "is-sundlaugin-sudureyri",
  "sundholl-isafjardar": "is-sundholl-isafjardar",
  "sundlaugin-a-thingeyri": "is-sundlaugin-thingeyri",
  "jadarsbakki": "is-jadarsbakkalaug",
  "bjarnalaug": "is-bjarnalaug",
  "gudlaug": "is-gudlaug",
  "kirkjubaejarklaustur": "is-sundlaugin-kirkjubaejarklaustri",
  "laugarvatn": "is-sundlaugin-laugarvatni",
  "laugaskard": "is-sundlaugin-laugaskardi",
  "lagafellslaug": "is-lagafellslaug",
  "varmarlaug": "is-varmarlaug",
  "djupivogur": "is-sundlaugin-djupavogi",
  "egilsstadir": "is-sundlaug-egilsstada",
  "seydisfjordur-sundholl": "is-sundholl-seydisfjardar",
  "husavik": "is-sundlaug-husavikur",
  "raufarhofn": "is-sundlaug-raufarhafnar",
  "thorlakshofn": "is-sundlaug-thorlakshafnar",
  skogarbod: "is-skogarbod",
  olafsvik: "is-sundlaug-olafsvikur",
  dalvik: "is-sundlaug-dalvikur",
  hvammsvik: "is-hvammsvik",
  reykjabod: "is-reykjabod",
  "kef-spa": "is-kef-spa",
  "fosshotel-reykholt-spa":"is-fosshotel-reykholt-spa",
  "silfra-spa":"is-silfra-spa",
  "sundlaugin-bodathingi":"is-sundlaugin-bodathingi",
  "sjalfsbjorg-sundlaug":"is-sjalfsbjorg-sundlaug",
  lindin: "is-husafell",
  "hella": "is-sundlaugin-hellu",
  "laugaland": "is-sundlaugin-laugalandi",
  "vatnaverold": "is-vatnaverold-reykjanesbae",
  "stapalaug": "is-stapalaug",
  "njardevikur": "is-sundlaug-njardvikur",
  "seltjarnarneslaug": "is-seltjarnarneslaug",
  "saudarkrokur": "is-sundlaug-saudarkroks",
  "hofsos": "is-sundlaugin-hofsosi",
  "varmahlid": "is-sundlaugin-varmahlid",
  "neslaug": "is-neslaug",
  "skeidalaug": "is-skeidalaug",
  "grettislaug": "is-grettislaug",
  "gardur": "is-sundlaugin-gardi",
  "sandgerdi": "is-sundlaug-sandgerdis",
  "stykkisholmur": "is-sundlaug-stykkisholms",
  "vestmannaeyjar": "is-sundlaug-vestmannaeyja",
  "brattahlid": "is-sundlaug-patreksfjardar",
  "bylta": "is-bylta",
  "talknafjordur": "is-sundlaug-talknafjardar",
  "thingeyjarsveit-laugum": "is-sundlaugin-laugum",
  "thingeyjarsveit-storutjornum": "is-sundlaugin-storutjornum",
  "thelamork": "is-thelamork",
  "myvatn-nature-baths": "is-myvatn-nature-baths",
  "laugaras-lagoon": "is-laugaras-lagoon",
  hrunalaug: "is-hrunalaug",
  selarlaug: "is-selarlaug",
  geosea: "is-geosea",
  fjorubodin: "is-fjorubodin",
  heidarborg: "is-heidarborg",
  hvammstangi: "is-sundlaugin-a-hvammstanga",
  krauma: "is-krauma",
  "vok-baths": "is-vok-baths",
  "sundlaug-hafnar-i-hornafirdi": "is-sundlaug-hafnar-i-hornafirdi",
  "sundlaug-budardals": "is-sundlaug-budardals",
  hoffellsbod: "is-hoffellsbod",
  bardslaug: "is-sundlaugin-solgordum",
  gudrunarlaug: "is-gudrunarlaug",
  "secret-lagoon": "is-secret-lagoon",
  "laugarvatn-fontana": "is-laugarvatn-fontana",
  "fludir": "is-sundlaugin-a-fludum",
  "vogar": "is-sundlaugin-i-vogum",
  "vik": "is-sundlaugin-vik",
  "grandi-spa":"is-grandi-spa", "midgardur-spa":"is-midgardur-spa", "thingholt-spa":"is-thingholt-spa",
};

const excludedSlugs = new Set([
  "borgarnes-outdoor",
  "solgardar", // Barðslaug's contract-aware source supplies this venue.
]);

const descriptors = [
  heydalurForRefresh(),
  ...bookedSpaVenuesForRefresh(),
  bryggjusaunaForRefresh(),
  ...icelandWinterPools,
  ...partialWinterPools,
  nautholsvik,
  selfossSpa,
  skyLagoon,
  ...akureyriVenuesForRefresh().map(entry=>entry.slug==="sundlaugin-i-grimsey"?grimseyCurrentRoute():entry),
  ...arborgVenuesForRefresh(),
  ...blonduosVenuesForRefresh(),
  ...bolungarvikVenuesForRefresh(),
  ...borgVenuesForRefresh(),
  ...borgarbyggdVenuesForRefresh(),
  ...fjallabyggdVenuesForRefresh(),
  ...fjardabyggdVenuesForRefresh(),
  ...gardabaerVenuesForRefresh(),
  urridaholtsForRefresh(),
  ...grundarfjordurVenuesForRefresh(),
  ...grindavikVenuesForRefresh(),
  ...hafnarfjordurVenuesForRefresh(),
  ...hvolsvollurVenuesForRefresh(),
  ...isafjardarbaerVenuesForRefresh(),
  ...jadarsbakkiVenuesForRefresh(),
  ...akranesHolidayVenues(),
  ...kirkjubaejarklausturVenuesForRefresh(),
  ...laugarvatnVenuesForRefresh(),
  ...laugaskardVenuesForRefresh(),
  ...mosfellsbaerVenuesForRefresh(),
  ...mulathingVenuesForRefresh(),
  ...nordurthingVenuesForRefresh(),
  ...olfusVenuesForRefresh(),
  ...outdoorBathingVenuesForRefresh(),
  ...icelandSpaVenuesForRefresh(),
  ...newIcelandSpaVenuesForRefresh(),
  ...bodathingiForRefresh(),
  ...sjalfsbjorgForRefresh(),
  hreyfingForRefresh(),
  parliamentSpaForRefresh(),
  editionSpaForRefresh(),
  ...rangarthingYtraVenuesForRefresh(),
  ...reykjanesbaerVenuesForRefresh(),
  ...seltjarnarnesVenuesForRefresh(),
  ...skagafjordurVenuesForRefresh(),
  ...skeidgnupVenuesForRefresh(),
  grettislaugForRefresh(),
  ...stykkisholmurVenuesForRefresh(),
  ...sudurnesjabaerVenuesForRefresh(),
  ...vestmannaeyjarVenuesForRefresh(),
  ...vesturbyggdVenuesForRefresh(),
  ...thingeyjarsveitVenuesForRefresh(),
  ...vogarVenuesForRefresh(),
  vikForRefresh(),
  ...northIcelandVenuesForRefresh(),
  ...southIcelandLagoonVenuesForRefresh(),
  fludirPoolForRefresh(),
  selarlaugPoolForRefresh(),
  ...heidarborgAndHvammstangiForRefresh(),
  ...kraumaAndVokForRefresh(),
  hofnForRefresh(),
  budardalurForRefresh(),
  ...hoffellAndSolgardarForRefresh(),
  gudrunarlaugForRefresh(),
  ...centerHotelsSpasForRefresh(),
];

if (new Set(descriptors.map(entry => entry.slug)).size !== descriptors.length) {
  throw new Error("Iceland descriptors contain duplicate slugs");
}

export const icelandPools = descriptors
  .filter(entry => !excludedSlugs.has(entry.slug))
  .map(entry => {
    const id = slugToId[entry.slug];
    if (!id) throw new Error(`No catalogue id mapped for Iceland slug: ${entry.slug}`);
    // The descriptor parse dispatches on the slug; wrap it so callers
    // pass the catalogue id (Norway's contract) and the slug is
    // translated here. The 4th argument is the extraUrl content.
    const parse = (html, source, _id, extra) => entry.parse(html, source, entry.slug, extra);
    return {
      id,
      slug: entry.slug,
      url: entry.url,
      ...(entry.through ? { through: entry.through } : {}),
      ...(entry.extraUrl ? { extraUrl: entry.extraUrl } : {}),
      ...(entry.destination || entry.matches ? { destination: entry.destination ?? entry.matches } : {}),
      ...(entry.reviewedDestination ? { reviewedDestination: entry.reviewedDestination } : {}),
      ...(entry.owns ? { owns: entry.owns } : {}),
      ...(entry.retainPriorExceptions ? { retainPriorExceptions:entry.retainPriorExceptions } : {}),
      ...(entry.extra ? { extra: entry.extra } : {}),
      ...(entry.collect ? { collect: (source, options) => entry.collect(source, entry.slug, options) } : {}),
      parse,
    };
  });

if (new Set(icelandPools.map(entry => entry.id)).size !== icelandPools.length) {
  throw new Error("Iceland registry contains duplicate catalogue ids");
}
