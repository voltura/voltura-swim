// Wired registry — scripts/prepare-nordic-catalogue.mjs refreshes exactly
// these Icelandic venues. Built from the 29 `*VenuesForRefresh()`
// descriptor functions (one per module); each descriptor returns
// [{ slug, url, parse, extraUrl? }] where `parse` dispatches on the SLUG:
// (html, source, slug, extra?) -> { hours, exceptions }.
//
// Slug -> catalogue id is NOT mechanical: only 15 of 61 slugs map as
// "is-"+slug. Every id below was verified by venue NAME against
// public/pilots/is/catalog.v1.json (149 facilities). The registry entry
// keeps both: `id` is the catalogue facility id, `slug` is what the
// parser dispatches on, and `parse` is wrapped so the caller passes the
// catalogue id (Norway's contract) while the slug is translated inside.
//
// NOT wired (6 slugs):
// - siglufjordur, olafsfjordur (Fjallabyggð): Christmas-hours image on the
//   official page still unread — needs a visual read on Lenovo.
// - laugarvatn, laugarvatn-gym (Laugarvatn PDF): the refresh extractor
//   unpdf on Lenovo may lay out the two columns differently from
//   pdftotext — validate before wiring.
// - sundlaugin-i-grimsey (Grímsey): winter hours need phone verification,
//   461 3155.
// - borgarnes-outdoor: same catalogue section as borgarnes-indoor
//   (is-sundlaugin-borgarnesi); both parsers return the identical week
//   (Mon–Fri 06:30–22:00, Sat–Sun 09:00–18:00, see
//   tests/borgarbyggd-pool-hours.test.mjs), so the indoor entry covers
//   both Borgarnes pools. Do not wire the same section twice.
//
// extraUrl: 3 wired entries carry one (gardabaer asgardslaug +
// alftaneslaug share the hub page; laugaskard has the xlsx corroborating
// the PDF's truncated weekend close). The refresh fetches it inside the
// same per-venue try/catch and passes it as the 4th parse argument.
//
// Overlap: the 3 Hafnarfjörður venues (asvallalaug, sudurbaejarlaug,
// sundholl) are also served by the pre-existing hafnarfjordur handler in
// scripts/finnish-icelandic-pool-hours.mjs, which runs first in
// prepare-nordic-catalogue.mjs — the Iceland branch never runs for them,
// so they refresh exactly as before. They are still listed here so the
// registry is the complete record of validated venues; the coverage
// guard's baseline counts them, which only makes the guard slightly
// conservative (it trips if fewer than 75% of 55 refresh).
//
// Laugaskarð caveat: its main source is a PDF. fetchNordicSource returns
// the raw response text, so until a PDF->text extraction step is added
// to the refresh path the parser will fail closed on the live PDF and
// the venue will keep its last-good hours. The xlsx extraUrl alone
// cannot save it — both fetches must succeed inside one try/catch.
import { akureyriVenuesForRefresh } from "./akureyri-pool-hours.mjs";
import { arborgVenuesForRefresh } from "./arborg-pool-hours.mjs";
import { blonduosVenuesForRefresh } from "./blonduos-pool-hours.mjs";
import { bolungarvikVenuesForRefresh } from "./bolungarvik-pool-hours.mjs";
import { borgVenuesForRefresh } from "./borg-pool-hours.mjs";
import { borgarbyggdVenuesForRefresh } from "./borgarbyggd-pool-hours.mjs";
import { fjallabyggdVenuesForRefresh } from "./fjallabyggd-pool-hours.mjs";
import { fjardabyggdVenuesForRefresh } from "./fjardabyggd-pool-hours.mjs";
import { gardabaerVenuesForRefresh } from "./gardabaer-pool-hours.mjs";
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
import { rangarthingYtraVenuesForRefresh } from "./rangarthing-ytra-pool-hours.mjs";
import { reykjanesbaerVenuesForRefresh } from "./reykjanesbaer-pool-hours.mjs";
import { seltjarnarnesVenuesForRefresh } from "./seltjarnarnes-pool-hours.mjs";
import { skagafjordurVenuesForRefresh } from "./skagafjordur-pool-hours.mjs";
import { skeidgnupVenuesForRefresh } from "./skeidgnup-pool-hours.mjs";
import { sudurnesjabaerVenuesForRefresh } from "./sudurnesjabaer-pool-hours.mjs";
import { vesturbyggdVenuesForRefresh } from "./vesturbyggd-pool-hours.mjs";
import { vogarVenuesForRefresh } from "./vogar-pool-hours.mjs";

// Slug -> catalogue facility id, verified by venue name against
// public/pilots/is/catalog.v1.json. Brattahlíð is the Patreksfjörður pool
// (the catalogue facility carries the Brattahlíð page as its website).
const slugToId = {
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
  "kirkjubaejarklaustur": "is-sundlaugin-kirkjubaejarklaustri",
  "laugarvatn": "is-sundlaugin-laugarvatni",
  "laugarvatn-gym": "is-sundlaugin-laugarvatni",
  "laugaskard": "is-sundlaugin-laugaskardi",
  "lagafellslaug": "is-lagafellslaug",
  "varmarlaug": "is-varmarlaug",
  "djupivogur": "is-sundlaugin-djupavogi",
  "egilsstadir": "is-sundlaug-egilsstada",
  "seydisfjordur-sundholl": "is-sundholl-seydisfjardar",
  "husavik": "is-sundlaug-husavikur",
  "raufarhofn": "is-sundlaug-raufarhafnar",
  "thorlakshofn": "is-sundlaug-thorlakshafnar",
  "hella": "is-sundlaugin-hellu",
  "laugaland": "is-sundlaugin-laugalandi",
  "vatnaverold": "is-vatnaverold-reykjanesbae",
  "stapalaug": "is-stapalaug",
  "njardevikur": "is-sundlaug-njardvikur",
  "seltjarnarneslaug": "is-seltjarnarneslaug",
  "saudarkrokur": "is-sundlaug-saudarkroks",
  "hofsos": "is-sundlaugin-hofsosi",
  "varmahlid": "is-sundlaugin-varmahlid",
  "solgardar": "is-sundlaugin-solgordum",
  "neslaug": "is-neslaug",
  "skeidalaug": "is-skeidalaug",
  "gardur": "is-sundlaugin-gardi",
  "sandgerdi": "is-sundlaug-sandgerdis",
  "brattahlid": "is-sundlaug-patreksfjardar",
  "talknafjordur": "is-sundlaug-talknafjardar",
  "vogar": "is-sundlaugin-i-vogum",
};

const excludedSlugs = new Set([
  "siglufjordur",
  "olafsfjordur",
  "laugarvatn",
  "laugarvatn-gym",
  "sundlaugin-i-grimsey",
  "borgarnes-outdoor",
]);

const descriptors = [
  ...akureyriVenuesForRefresh(),
  ...arborgVenuesForRefresh(),
  ...blonduosVenuesForRefresh(),
  ...bolungarvikVenuesForRefresh(),
  ...borgVenuesForRefresh(),
  ...borgarbyggdVenuesForRefresh(),
  ...fjallabyggdVenuesForRefresh(),
  ...fjardabyggdVenuesForRefresh(),
  ...gardabaerVenuesForRefresh(),
  ...grindavikVenuesForRefresh(),
  ...hafnarfjordurVenuesForRefresh(),
  ...hvolsvollurVenuesForRefresh(),
  ...isafjardarbaerVenuesForRefresh(),
  ...jadarsbakkiVenuesForRefresh(),
  ...kirkjubaejarklausturVenuesForRefresh(),
  ...laugarvatnVenuesForRefresh(),
  ...laugaskardVenuesForRefresh(),
  ...mosfellsbaerVenuesForRefresh(),
  ...mulathingVenuesForRefresh(),
  ...nordurthingVenuesForRefresh(),
  ...olfusVenuesForRefresh(),
  ...rangarthingYtraVenuesForRefresh(),
  ...reykjanesbaerVenuesForRefresh(),
  ...seltjarnarnesVenuesForRefresh(),
  ...skagafjordurVenuesForRefresh(),
  ...skeidgnupVenuesForRefresh(),
  ...sudurnesjabaerVenuesForRefresh(),
  ...vesturbyggdVenuesForRefresh(),
  ...vogarVenuesForRefresh(),
];

if (descriptors.length !== 61) {
  throw new Error(`Iceland descriptors changed: expected 61, found ${descriptors.length}`);
}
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
      ...(entry.extraUrl ? { extraUrl: entry.extraUrl } : {}),
      parse,
    };
  });

if (new Set(icelandPools.map(entry => entry.id)).size !== icelandPools.length) {
  throw new Error("Iceland registry contains duplicate catalogue ids");
}
if (icelandPools.length !== 55) {
  throw new Error(`Iceland registry changed: expected 55 wired venues, found ${icelandPools.length}`);
}
