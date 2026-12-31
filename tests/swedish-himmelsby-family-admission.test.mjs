import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const id = "himmelsby-spa";
const url = rules[id][0].url;
const card = '<div><div>FamiljeMYS – priser</div><div>795:- vuxen &nbsp; | &nbsp; 395:- barn</div><div>Barn 6–15 år. Max 2 barn per betalande vuxen.</div></div>';
const page = '<html><head><link rel="canonical" href="' + url + '"></head><body><div><h1>FamiljeMYS | SPA med barn | Söndagar &amp; utvalda lov</h1>' +
  '<div>Söndagar 14.00–17.00 &amp; utvalda lov' + card + '<div>Fiskpedikyr endast 200:-/person!</div></div></div><p>Totalpris: 0 SEK</p></body></html>';
async function get(html = page) {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async actual => {
    assert.equal(actual, url); return html;
  }, async (_key, run) => { try { return await run(); } catch { return undefined; } }, "2026-12-31T12:00:00Z", "2026-12-31");
  return section.admission?.flatMap(a => a.prices) ?? [];
}
test("Himmelsby price card gives actual adult and child day-spa prices with exact age and supervision terms", async () => {
  assert.deepEqual(await get(), ["Vuxen – 795 kr", "Barn 6–15 år – 395 kr"]);
  assert.deepEqual(await get(page.replace("395:-", "425:-")), ["Vuxen – 795 kr", "Barn 6–15 år – 425 kr"]);
  assert.deepEqual(await get(page.replace("6–15 år", "3–15 år")), []);
  assert.deepEqual(await get(page.replace(card, card + card)), []);
  assert.deepEqual(await get(page.replace(card, '<div hidden>' + card + '</div>')), []);
  assert.deepEqual(await get(page.replace(url, url + "-other")), []);
});
