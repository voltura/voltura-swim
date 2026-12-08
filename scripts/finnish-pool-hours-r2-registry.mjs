// Registry + refresh entry points for the Finnish round-2 gap-fill adapters.
// DRAFT 2026-12-08/09: NOT wired into scripts/prepare-nordic-catalogue.mjs.
// Same shape as the batch-2 registry (finnish-pool-hours-2.mjs): one venue
// at a time, fetch + parse isolated by tryNordicSource, last-good section
// retained verbatim on failure (with its old checkedAt), the whole batch
// never aborts on one venue. See scripts/nordic-source-resilience.mjs and
// ../resilience-sweden-verified.md.
//
// On merge, copy this file into scripts/ beside finnish-pool-hours-r2.mjs.
// The resilience module in this directory is a verbatim copy of the round-1
// file (same content, 2026-12-08) so this directory is self-contained; do
// not merge two copies into scripts/.
import { tryNordicSource, fetchNordicSource, nordicFailureCount } from "./nordic-source-resilience.mjs";
import {
  katariinaPoolUrl, parseKatariinaPool,
  karhulaPoolUrl, karhulaRulesUrl, parseKarhulaPool,
  pikkuSaimaaPoolUrl, parsePikkuSaimaaPool,
  seinajokiPoolUrl, parseSeinajokiPool,
  someroPoolUrl, parseSomeroPool,
  wintteriPoolUrl, parseWintteriPool,
  savitaipalePoolUrl, parseSavitaipalePool,
  vesiVelhoPoolUrl, parseVesiVelhoPool,
  suolahtiPoolUrl, parseSuolahtiPool,
  kiteePoolUrl, parseKiteePool,
  ilomantsiPoolUrl, parseIlomantsiPool,
  ikaalinenPoolUrl, ikaalinenChristmasUrl, parseIkaalinenPool,
  luumakiPoolUrl, parseLuumakiPool,
} from "./finnish-pool-hours-r2.mjs";

const single = (urlFn, parse) => ({
  urls: id => [urlFn(id)],
  parse: (pages, source, id) => parse(pages[0], source, id),
});
const karhula = {
  urls: () => [karhulaPoolUrl("fi-karhulan-uimahalli"), karhulaRulesUrl],
  parse: (pages, source, id) => parseKarhulaPool(pages[0], pages[1], source, id),
};
const ikaalinen = {
  urls: () => [ikaalinenPoolUrl("fi-ikaalisten-kylpyla"), ikaalinenChristmasUrl],
  parse: (pages, source, id) => parseIkaalinenPool(pages[0], pages[1], source, id),
};

export const finnishRound2Pools = {
  "fi-kotkan-uimala-katariina": { name: "Kotkan uimala Katariina", ...single(katariinaPoolUrl, parseKatariinaPool) },
  "fi-karhulan-uimahalli": { name: "Karhulan uimahalli", ...karhula },
  "fi-uimahalli-pikkusaimaa": { name: "Uimahalli PikkuSaimaa", ...single(pikkuSaimaaPoolUrl, parsePikkuSaimaaPool) },
  "fi-seinajoen-uimahalli": { name: "Seinäjoen uimahalli", ...single(seinajokiPoolUrl, parseSeinajokiPool) },
  "fi-someron-uimahalli-loiske": { name: "Someron uimahalli Loiske", ...single(someroPoolUrl, parseSomeroPool) },
  "fi-wintterin-uimahalli": { name: "Wintterin uimahalli", ...single(wintteriPoolUrl, parseWintteriPool) },
  "fi-savitaipaleen-uimahalli": { name: "Savitaipaleen uimahalli", ...single(savitaipalePoolUrl, parseSavitaipalePool) },
  "fi-aanekosken-uimahalli-vesivelho": { name: "Äänekosken uimahalli VesiVelho", ...single(vesiVelhoPoolUrl, parseVesiVelhoPool) },
  "fi-suolahden-uimahalli": { name: "Suolahden uimahalli", ...single(suolahtiPoolUrl, parseSuolahtiPool) },
  "fi-kiteen-uimahalli-vespeli": { name: "Kiteen uimahalli VesPeli", ...single(kiteePoolUrl, parseKiteePool) },
  "fi-ilomantsin-uimahalli": { name: "Ilomantsin uimahalli", ...single(ilomantsiPoolUrl, parseIlomantsiPool) },
  "fi-ikaalisten-kylpyla": { name: "Ikaalisten kylpylä", ...single(ikaalinenPoolUrl, parseIkaalinenPool) },
  "fi-luumaen-palvelukeskuksen-allasosasto": { name: "Luumäen palvelukeskuksen allasosasto", ...single(luumakiPoolUrl, parseLuumakiPool) },
};

export const finnishRound2PoolIds = Object.keys(finnishRound2Pools);
export const finnishRound2PoolUrl = id => finnishRound2Pools[id]?.urls(id)[0];

// Refresh one venue. On any fetch/parse failure the prior section is returned
// verbatim (last-good retained, old checkedAt kept); the failure is logged
// and recorded by tryNordicSource. `checkedAt` is the run stamp, used only
// for the fresh result. `fetchText` defaults to fetchNordicSource (Sweden
// timeout/retry rules) and is injectable for tests.
export async function refreshFinnishRound2Pool({ id, prior, checkedAt, fetchText = fetchNordicSource }) {
  const entry = finnishRound2Pools[id];
  if (!entry) throw new Error(`Not a round-2 Finnish pool: ${id}`);
  const urls = entry.urls(id);
  const source = { url: urls[0], checkedAt };
  const result = await tryNordicSource(entry.name, urls[0], async () => {
    const pages = [];
    for (const url of urls) pages.push(await fetchText(url));
    const { hours, exceptions } = entry.parse(pages, source, id);
    return { hours, exceptions, source };
  });
  return result ?? prior;
}

// Refresh a batch, one venue at a time (prepare-nordic-catalogue.mjs is
// sequential per facility). One venue's failure never stops the batch.
// Returns { results, refreshed, failed } where results maps id → the fresh
// section or the retained prior section. Callers apply assertNordicCoverage
// with the refreshed count, the failure count and the previous baseline
// before publishing.
export async function refreshFinnishRound2({ ids = finnishRound2PoolIds, priorsById = new Map(), checkedAt, fetchText = fetchNordicSource }) {
  const results = new Map();
  let refreshed = 0;
  for (const id of ids) {
    const prior = priorsById.get(id);
    const result = await refreshFinnishRound2Pool({ id, prior, checkedAt, fetchText });
    results.set(id, result);
    if (result !== prior) refreshed += 1;
  }
  return { results, refreshed, failed: nordicFailureCount() };
}
