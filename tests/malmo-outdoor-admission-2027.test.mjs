import assert from "node:assert/strict";
import test from "node:test";
import rules from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";

const stamp = "2026-12-31T23:19:40.149Z", today = "2027-01-01";
const ids = ["lindangsbadet", "rosengardsbadet"];
const tierRows = [["Vuxen (från 18 år)", "45 kr"], ["Ungdom (12–17 år)", "20 kr"], ["Barn (4–11 år)", "15 kr"]];
const table = rows => "<table>" + rows.map(row => "<tr><td>" + row.join("</td><td>") + "</td></tr>").join("") + "</table>";
const document = (url, rows = tierRows) => "<html><head><link rel='canonical' href='" + url + "'></head><body><main><h1>Priser</h1><h2>Engångsentré</h2>" +
  table([...rows, ["Barn 0–3 år", "gratis"]]) + "<h2>Gruppentré</h2>" + table([["1 vuxen + 1 barn/ungdom", "50 kr"]]) +
  "<h2>Badkort</h2>" + table([["10 gånger", "340 kr"]]) + "</main></body></html>";
const soft = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };
async function run(id, html) {
  const section = { id, environment: "outdoor", closure: { from: today, to: "2027-05-31" } };
  const fetched = [];
  await refreshAdmission([{ sections: [section] }], rules, new Map(), async url => { fetched.push(url); return html; }, soft, stamp, today);
  assert.deepEqual(fetched, [rules[id][0].url]);
  assert.deepEqual(section.closure, { from: today, to: "2027-05-31" });
  return section.admission?.[0];
}

test("Malmö outdoor tariffs scope current ordinary three tiers, not group/card or unreviewed childcare rates", async () => {
  for (const id of ids) {
    const offer = await run(id, document(rules[id][0].url));
    assert.deepEqual(offer.prices, tierRows.map(([name, amount]) => name + " – " + amount));
    assert.equal(offer.scope, "Engångsentré");
    assert.equal(offer.checkedAt, stamp);
    assert.deepEqual(offer.terms, []);
  }
});

test("Malmö outdoor tariffs fail closed for wrong venue, omitted or conflicting tier", async () => {
  for (const id of ids) {
    const url = rules[id][0].url;
    for (const html of [document(rules[ids.find(other => other !== id)][0].url),
      document(url, tierRows.slice(0, 2)), document(url, [tierRows[0], ["Vuxen (från 18 år)", "46 kr"], tierRows[1]])]) {
      const offer = await run(id, html);
      assert.deepEqual(offer?.prices ?? [], []);
    }
  }
});
