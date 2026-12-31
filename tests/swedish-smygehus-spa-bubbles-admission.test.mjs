import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const id = "smygehus-havsbad-spa";
const url = "https://smygehushavsbad.se/paket/spabubbel/";
const page = '<html><head><link rel="canonical" href="' + url + '"></head><body><h1>Spa &amp; Bubbel</h1>' +
  '<div class="elementor-widget-text-editor"><p>I paketet ingår:<br>✅ Spa mellan 14-18<br>✅ 1 glas mousserande med eller utan alkohol<br>✅ Entré till hela vår spaavdelning – varma pooler, bastu, vilolounge och gym</p><p>Tid: kl. 14:00 – 18:00<br>Pris från: 425 kr per person</p></div>' +
  '<div class="elementor-widget-text-editor"><p>Övernattning</p><p>Pris från: 2000 kr per person</p></div></body></html>';
async function get(html = page) {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], { [id]: rules[id].filter(r => r.url === url) }, new Map(),
    async actual => { assert.equal(actual, url); return html; }, async (_key, run) => { try { return await run(); } catch { return undefined; } },
    "2026-12-31T12:00:00Z", "2026-12-31");
  return section.admission?.flatMap(a => a.prices) ?? [];
}
test("Smygehus publishes the scoped day-spa package starting price, not a hotel stay", async () => {
  assert.deepEqual(await get(), ["Pris från: 425 kr per person"]);
  assert.deepEqual(await get(page.replace("425 kr", "475 kr")), ["Pris från: 475 kr per person"]);
  assert.deepEqual(await get(page.replace("Spa &amp; Bubbel", "Övernattning")), []);
  assert.deepEqual(await get(page.replace("Entré till hela vår spaavdelning", "Incheckning på hotell")), []);
  assert.deepEqual(await get(page.replace("spabubbel/", "annat-paket/")), []);
});
