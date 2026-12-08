// Registry + refresh entry points for the Finnish round-3 gap-fill adapters.
// DRAFT 2026-12-08/09: NOT wired into scripts/prepare-nordic-catalogue.mjs.
// Same shape as the round-2 registry (finnish-pool-hours-r2-registry.mjs):
// one venue at a time, fetch + parse isolated by tryNordicSource, last-good
// section retained verbatim on failure (with its old checkedAt), the whole
// batch never aborts on one venue. See scripts/nordic-source-resilience.mjs
// and ../resilience-sweden-verified.md.
//
// On merge, copy this file into scripts/ beside finnish-pool-hours-r3.mjs.
// The resilience module in this directory is a verbatim copy of the round-2
// file (same content, 2026-12-08) so this directory is self-contained; do
// not merge two copies into scripts/.
//
// VesiVelho and Suolahti here SUPERSEDE the round-2 entries for the same
// ids (the round-2 parsers had 26.12 unconfirmed / all holidays unconfirmed;
// round 3 has the dated 23.12–6.1 schedule from the Äänekoski news page).
// On merge, replace the round-2 entries with these two.
import { tryNordicSource, fetchNordicSource, nordicFailureCount } from "./nordic-source-resilience.mjs";
import {
  raumaPoolUrl, parseRaumaPool,
  kuhmoPoolUrl, parseKuhmoPool,
  virkkuPoolUrl, parseVirkkuPool,
  kinnulaPoolUrl, parseKinnulaPool,
  teuvaPoolUrl, parseTeuvaPool,
  raahePoolUrl, parseRaahePool,
  rautalampiPoolUrl, parseRautalampiPool,
  kunnonpaikkaPoolUrl, parseKunnonpaikkaPool,
  vesiVelhoR3PoolUrl, aanekoskiNewsUrl, parseVesiVelhoR3Pool,
  suolahtiR3PoolUrl, parseSuolahtiR3Pool,
} from "./finnish-pool-hours-r3.mjs";

const single = (urlFn, parse) => ({
  urls: id => [urlFn(id)],
  parse: (pages, source, id) => parse(pages[0], source, id),
});
const aanekoski = (id, urlFn, parse) => ({
  urls: () => [urlFn(id), aanekoskiNewsUrl],
  parse: (pages, source, id) => parse(pages[0], pages[1], source, id),
});

export const finnishRound3Pools = {
  "fi-rauman-uimahalli": { name: "Rauman uimahalli", ...single(raumaPoolUrl, parseRaumaPool) },
  "fi-kuhmon-uimahalli": { name: "Kuhmon uimahalli", ...single(kuhmoPoolUrl, parseKuhmoPool) },
  "fi-virkistysuimala-virkku": { name: "Virkistysuimala Virkku", ...single(virkkuPoolUrl, parseVirkkuPool) },
  "fi-uimahalli-heikinhalli": { name: "Uimahalli Heikinhalli", ...single(kinnulaPoolUrl, parseKinnulaPool) },
  "fi-teuvan-uimahalli": { name: "Teuvan uimahalli", ...single(teuvaPoolUrl, parseTeuvaPool) },
  "fi-kuntokeidas-vesipekka": { name: "Kuntokeidas Vesipekka", ...single(raahePoolUrl, parseRaahePool) },
  "fi-rautalammin-uimahalli": { name: "Rautalammin uimahalli", ...single(rautalampiPoolUrl, parseRautalampiPool) },
  "fi-kylpylahotelli-kunnonpaikka": { name: "Kylpylähotelli Kunnonpaikka", ...single(kunnonpaikkaPoolUrl, parseKunnonpaikkaPool) },
  "fi-aanekosken-uimahalli-vesivelho": { name: "Äänekosken uimahalli VesiVelho", ...aanekoski("fi-aanekosken-uimahalli-vesivelho", vesiVelhoR3PoolUrl, parseVesiVelhoR3Pool) },
  "fi-suolahden-uimahalli": { name: "Suolahden uimahalli", ...aanekoski("fi-suolahden-uimahalli", suolahtiR3PoolUrl, parseSuolahtiR3Pool) },
};

export const finnishRound3PoolIds = Object.keys(finnishRound3Pools);
export const finnishRound3PoolUrl = id => finnishRound3Pools[id]?.urls(id)[0];

// Refresh one venue. On any fetch/parse failure the prior section is returned
// verbatim (last-good retained, old checkedAt kept); the failure is logged
// and recorded by tryNordicSource. `checkedAt` is the run stamp, used only
// for the fresh result. `fetchText` defaults to fetchNordicSource (Sweden
// timeout/retry rules) and is injectable for tests.
export async function refreshFinnishRound3Pool({ id, prior, checkedAt, fetchText = fetchNordicSource }) {
  const entry = finnishRound3Pools[id];
  if (!entry) throw new Error(`Not a round-3 Finnish pool: ${id}`);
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
export async function refreshFinnishRound3({ ids = finnishRound3PoolIds, priorsById = new Map(), checkedAt, fetchText = fetchNordicSource }) {
  const results = new Map();
  let refreshed = 0;
  for (const id of ids) {
    const prior = priorsById.get(id);
    const result = await refreshFinnishRound3Pool({ id, prior, checkedAt, fetchText });
    results.set(id, result);
    if (result !== prior) refreshed += 1;
  }
  return { results, refreshed, failed: nordicFailureCount() };
}
