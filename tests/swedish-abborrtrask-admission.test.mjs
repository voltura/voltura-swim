import assert from "node:assert/strict";
import test from "node:test";
import sources from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";

const id = "abborrtrask-utebad";
const [rule] = sources[id];
const stamp = "2026-12-31T17:01:00Z";
const card = (name, text) => '<div class="info-element-text"><div class="info-element-title"><span>' + name +
  '</span></div><div class="info-element-description"><span>' + text + '</span></div></div>';
const document = body => '<link rel="canonical" href="https://www.visitarvidsjaur.se/se-g%c3%b6ra"><main>' + body + '</main>';
async function read(html) {
  const section = { id };
  await refreshAdmission([{ name: "Abborrträsk utebad", sections: [section] }], { [id]: [rule] }, new Map(),
    async url => { assert.equal(url,rule.url);return html; }, async (_, run) => { try { return await run(); } catch { return undefined; } }, stamp, stamp.slice(0,10));
  return section.admission?.[0]?.prices ?? [];
}
test("Abborrträsk exposes the verified free outdoor-pool admission, not a sibling or concession", async () => {
  const same = card("Abborrträsk utebad",Object.keys(rule.exactPriceRows)[0]);
  assert.deepEqual(await read(document(card("Ett annat bad","Barn badar gratis.")+same)),["Fri entré"]);
  assert.deepEqual(await read(document(card("Ett annat bad",Object.keys(rule.exactPriceRows)[0]))),[]);
  assert.deepEqual(await read(document(same.replace("Bada gratis i poolen", "Barn badar gratis i poolen"))),[]);
  assert.deepEqual(await read(document(same.replace("Bada gratis i poolen", "Bada för 40 kr i poolen"))),[]);
  assert.deepEqual(await read(document(same+same)),[]);
});
