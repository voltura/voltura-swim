// Registry + refresh entry points for the Finnish round-4 gap-fill adapters.
// DRAFT 2026-12-08/09: NOT wired into scripts/prepare-nordic-catalogue.mjs.
// Same shape as the round-3 registry (finnish-pool-hours-r3-registry.mjs):
// one venue at a time, fetch + parse isolated by tryNordicSource, last-good
// section retained verbatim on failure (with its old checkedAt), the whole
// batch never aborts on one venue. See scripts/nordic-source-resilience.mjs
// and ../../resilience-sweden-verified.md.
//
// On merge, copy this file into scripts/ beside finnish-pool-hours-r4.mjs.
// The resilience module in this directory is a verbatim copy of the round-3
// file (same content, 2026-12-08) so this directory is self-contained; do
// not merge two copies into scripts/.
//
// Kinnula and Rautalampi here SUPERSEDE the round-3 entries for the same ids
// (round 3 forced Kinnula Saturdays closed and left Rautalampi 6.1
// unconfirmed; round 4 fixes both). On merge, replace the round-3 entries
// with these two. SaniFani and Ikaalinen are new (no earlier parser).
import { tryNordicSource, fetchNordicSource, nordicFailureCount } from "./nordic-source-resilience.mjs";
import {
  saniFaniPoolUrl, parseSaniFaniPool,
  ikaalinenPoolUrl, ikaalinenChristmasUrl, parseIkaalinenPool,
  kinnulaR4PoolUrl, parseKinnulaR4Pool,
  rautalampiR4PoolUrl, parseRautalampiR4Pool,
} from "./finnish-pool-hours-r4.mjs";

const single = (urlFn, parse) => ({
  urls: id => [urlFn(id)],
  parse: (pages, source, id) => parse(pages[0], source, id),
});
const ikaalinen = (id, urlFn, parse) => ({
  urls: () => [urlFn(id), ikaalinenChristmasUrl],
  parse: (pages, source, id) => parse(pages[0], pages[1], source, id),
});

export const finnishRound4Pools = {
  "fi-kylpyla-sanifani": { name: "Kylpylä SaniFani", ...single(saniFaniPoolUrl, parseSaniFaniPool) },
  "fi-ikaalisten-kylpyla": { name: "Ikaalisten kylpylä", ...ikaalinen("fi-ikaalisten-kylpyla", ikaalinenPoolUrl, parseIkaalinenPool) },
  "fi-uimahalli-heikinhalli": { name: "Uimahalli Heikinhalli", ...single(kinnulaR4PoolUrl, parseKinnulaR4Pool) },
  "fi-rautalammin-uimahalli": { name: "Rautalammin uimahalli", ...single(rautalampiR4PoolUrl, parseRautalampiR4Pool) },
};

export const finnishRound4PoolIds = Object.keys(finnishRound4Pools);
export const finnishRound4PoolUrl = id => finnishRound4Pools[id]?.urls(id)[0];

// Refresh one venue. On any fetch/parse failure the prior section is returned
// verbatim (last-good retained, old checkedAt kept); the failure is logged
// and recorded by tryNordicSource. `checkedAt` is the run stamp, used only
// for the fresh result. `fetchText` defaults to fetchNordicSource (Sweden
// timeout/retry rules) and is injectable for tests.
export async function refreshFinnishRound4Pool({ id, prior, checkedAt, fetchText = fetchNordicSource }) {
  const entry = finnishRound4Pools[id];
  if (!entry) throw new Error(`Not a round-4 Finnish pool: ${id}`);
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
export async function refreshFinnishRound4({ ids = finnishRound4PoolIds, priorsById = new Map(), checkedAt, fetchText = fetchNordicSource }) {
  const results = new Map();
  let refreshed = 0;
  for (const id of ids) {
    const prior = priorsById.get(id);
    const result = await refreshFinnishRound4Pool({ id, prior, checkedAt, fetchText });
    results.set(id, result);
    if (result !== prior) refreshed += 1;
  }
  return { results, refreshed, failed: nordicFailureCount() };
}
