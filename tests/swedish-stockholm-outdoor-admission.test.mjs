import test from "node:test";
import assert from "node:assert/strict";
import admission from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";

const venues = [
  ["eriksdalsbadets-utomhusbassanger", "Eriksdalsbadets utomhusbassänger"],
  ["jarvabadet", "Järvabadet"], ["kampementsbadet", "Kampementsbadet"], ["vanadisbadet", "Vanadisbadet"],
];
const prices = ["Vuxna: 95 kronor", "Studerande/pensionärer/arbetslösa: 75 kronor", "Barn/ungdom 4–19 år: 20 kronor"];
const page = (name, rows = prices) => `<main><h1>${name}</h1><h2>Priser</h2><p>${rows.join("<br>")}</p>
 <h3>Sommarkort 2026</h3><p>Vuxna: 850 kronor</p><h3>10-gångerskort</h3><p>Vuxna: 750 kronor</p></main>`;
const safe = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };
const stamp = "2026-12-16T14:00:00Z";
const sections = () => venues.map(([id]) => ({ id, sections: [{ id, admission: [] }] }));
const fetchList = new Map(venues.map(([id, name]) =>
  [admission[id].find(x => x.url.includes("/hitta-utomhusbassang/")).url, page(name)]));

test("Stockholm's four named outdoor pools acquire only their single-visit tariff rows", async () => {
  const before = sections();
  await refreshAdmission(before, admission, new Map(), async url => fetchList.get(url), safe, stamp, "2026-12-16");
  assert.deepEqual(before.map(x => x.sections[0].admission[0].prices), Array(4).fill(prices));
  const prior = new Map(before.map(f => [f.id, f.sections[0]]));
  const after = sections();
  await refreshAdmission(after, admission, prior, async () => page("Eriksdalsbadet", ["Vuxna: 105 kronor"]),
    safe, "2026-12-17T14:00:00Z", "2026-12-17");
  assert.deepEqual(after, before);
});
