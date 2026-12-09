// Registry + refresh entry points for the Finnish batch-2 adapters.
// Status 2026-12-09: this batch-2 runner is NOT the wiring surface — the
// wired venues from scripts/finnish-pool-hours-st.mjs and
// scripts/finnish-pool-hours-uw.mjs are wired via
// scripts/finnish-pool-hours-registry.mjs. This module remains a standalone
// runner: one venue at a time,
// fetch + parse isolated by tryNordicSource, last-good section retained
// verbatim on failure (with its old checkedAt — checkedAt is stamped on
// success only, so src/availability.ts fresh() keeps working), and the whole
// batch never aborts on one venue. See scripts/nordic-source-resilience.mjs
// and ../resilience-sweden-verified.md.
//
// The Valkeala rantasauna (parseValkealaRantasauna) is NOT in this registry:
// it has no catalogue section id, and the wiring step must decide how to
// publish its kind "sauna" hours. Do not merge them into the pool section.
import { tryNordicSource, fetchNordicSource, nordicFailureCount } from "./nordic-source-resilience.mjs";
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
  valkeakoskiPoolUrl, parseValkeakoskiPool,
  kouvolaPoolUrl, kouvolaExceptionsUrl, parseKouvolaPool,
} from "./finnish-pool-hours-uw.mjs";

const single = (urlFn, parse) => ({
  urls: id => [urlFn(id)],
  parse: (pages, source, id) => parse(pages[0], source, id),
});
const kouvola = {
  urls: id => [kouvolaPoolUrl(id), kouvolaExceptionsUrl],
  parse: (pages, source, id) => parseKouvolaPool(pages[0], pages[1], source, id),
};

export const finnishBatch2Pools = {
  "fi-tuusulan-uimahalli": { name: "Tuusulan uimahalli", ...single(tuusulaPoolUrl, parseTuusulaPool) },
  "fi-salon-uimahalli": { name: "Salon uimahalli", ...single(saloPoolUrl, parseSaloPool) },
  "fi-siuntion-uimahalli": { name: "Siuntion uimahalli", ...single(siuntioPoolUrl, parseSiuntioPool) },
  "fi-suonenjoen-uimahalli": { name: "Suonenjoen uimahalli", ...single(suonenjokiPoolUrl, parseSuonenjokiPool) },
  "fi-sysman-uimahalli": { name: "Sysmän uimahalli", ...single(sysmaPoolUrl, parseSysmaPool) },
  "fi-tornion-uimahalli-kylpyla": { name: "Tornion uimahalli-kylpylä", ...single(tornioPoolUrl, parseTornioPool) },
  "fi-vaasan-uimahalli": { name: "Vaasan uimahalli", ...single(vaasaPoolUrl, parseVaasaPool) },
  "fi-ylivieskan-liikuntakeskuksen-uimahalli": { name: "Ylivieskan uimahalli", ...single(ylivieskaPoolUrl, parseYlivieskaPool) },
  "fi-ylojarven-urheilutalon-uimahalli": { name: "Ylöjärven urheilutalo-uimahalli", ...single(ylojarviPoolUrl, parseYlojarviPool) },
  "fi-valkeakosken-uimahalli": { name: "Valkeakosken uimahalli", ...single(valkeakoskiPoolUrl, parseValkeakoskiPool) },
  "fi-inkeroisten-uimahalli": { name: "Inkeroisten uimahalli", ...kouvola },
  "fi-kuusankosken-uimahalli": { name: "Kuusankosken uimahalli", ...kouvola },
  "fi-valkealatalon-uimahalli": { name: "Valkealatalon uimahalli", ...kouvola },
};

export const finnishBatch2PoolIds = Object.keys(finnishBatch2Pools);
export const finnishBatch2PoolUrl = id => finnishBatch2Pools[id]?.urls(id)[0];

// Refresh one venue. On any fetch/parse failure the prior section is returned
// verbatim (last-good retained, old checkedAt kept); the failure is logged
// and recorded by tryNordicSource. `checkedAt` is the run stamp, used only
// for the fresh result. `fetchText` defaults to fetchNordicSource (Sweden
// timeout/retry rules) and is injectable for tests.
export async function refreshFinnishBatch2Pool({ id, prior, checkedAt, fetchText = fetchNordicSource }) {
  const entry = finnishBatch2Pools[id];
  if (!entry) throw new Error(`Not a batch-2 Finnish pool: ${id}`);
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
export async function refreshFinnishBatch2({ ids = finnishBatch2PoolIds, priorsById = new Map(), checkedAt, fetchText = fetchNordicSource }) {
  const results = new Map();
  let refreshed = 0;
  for (const id of ids) {
    const prior = priorsById.get(id);
    const result = await refreshFinnishBatch2Pool({ id, prior, checkedAt, fetchText });
    results.set(id, result);
    if (result !== prior) refreshed += 1;
  }
  return { results, refreshed, failed: nordicFailureCount() };
}
