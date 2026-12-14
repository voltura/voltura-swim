import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url)));
const outside = "midgardsbadet-outdoor";
const inside = "midgardsbadet";
const url = rules[outside][0].url;
const canonical = new URL(url).pathname;
const verifiedScope = "Alla som besöker vårt inne- eller utebad måste betala entréavgift.";
const prices = `<head><link rel="canonical" href="${canonical}"></head><main><h1>Priser på Midgårdsbadet</h1>
   <p>${verifiedScope}</p><h2>Bad</h2>
   <table><tr><th>Biljett</th><th>Reducerat pris*</th><th>Vuxen</th><th>Familj**</th></tr>
   <tr><td>Enkelbiljett</td><td>46</td><td>98</td><td>235</td></tr>
   <tr><td>Årskort</td><td>310</td><td>700</td><td>800</td></tr></table>
   <p>*Gäller barn och studerande.</p><h2>Relaxavdelningen</h2>
   <table><tr><th>Biljett</th><th>Reducerat pris*</th><th>Vuxen</th><th>Familj**</th></tr>
   <tr><td>Enkelbiljett</td><td>130</td><td>150</td><td>335</td></tr></table></main>`;
const now = "2026-12-14T02:49:00Z";
const closure = { text: "Stängt för säsongen" };
const config = () => [{ name: "Midgårdsbadet", sections: [{ id: inside }, { id: outside, environment: "outdoor", closure }] }];
const trySource = async (_, read) => { try { return await read(); } catch { return undefined; } };

async function replay(read, previous = new Map(), stamp = now) {
  const facilities = config();
  await refreshAdmission(facilities, rules, previous, read, trySource, stamp, "2026-12-14");
  return facilities[0].sections[1];
}

test("Midgårdsbadet applies verified indoor/outdoor single-day rates to the real outdoor section only", async () => {
  assert.equal(rules["midgardsbadet-utebad"], undefined);
  const section = await replay(async () => prices);
  assert.deepEqual(section.closure, closure);
  assert.equal(section.admission.length, 1);
  assert.deepEqual(section.admission[0].prices.map(price => price.replaceAll("–", "-")), [
    "Enkelbiljett (Reducerat pris*) - 46 kr", "Enkelbiljett (Vuxen) - 98 kr", "Enkelbiljett (Familj**) - 235 kr",
  ]);
  assert.equal(section.admission[0].checkedAt, now);
  const withdrawn = await replay(async () => prices.replace(verifiedScope, "Endast inomhusbad."));
  assert.equal(withdrawn.admission, undefined);
  const wrongPage = await replay(async () => prices.replace(canonical, "/annat-bad"));
  assert.equal(wrongPage.admission, undefined);
  const outage = await replay(async () => { throw new Error("offline"); }, new Map([[outside, section]]), "2026-12-14T03:49:00Z");
  assert.deepEqual(outage, section);
});
