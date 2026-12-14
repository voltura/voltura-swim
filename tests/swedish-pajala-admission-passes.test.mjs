import assert from "node:assert/strict";
import test from "node:test";
import rules from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";

const id = "pajala-badhus";
const url = rules[id][0].url;
const date = "2026-12-14";
const stamp = date + "T01:10:00Z";
const template = '<link rel="canonical" href="' + url + '"><main id="article"><table class="table table-bordered">' +
  '<tr><th>Ålder</th><th>Enkel</th><th>10-kort</th><th></th><th>12 mån</th></tr>' +
  '<tr><td>Barn under 7 år</td><td>25 kr</td><td>220 kr</td><td></td><td></td></tr>' +
  '<tr><td>Ungdom</td><td>35 kr</td><td>300 kr</td><td></td><td>1640 kr</td></tr>' +
  '<tr><td>Vuxen</td><td>45 kr</td><td>435 kr</td><td></td><td>2050 kr</td></tr>' +
  '<tr><td>Pensionär</td><td>35 kr</td><td>300 kr</td><td></td><td>1640 kr</td></tr></table></main>';
const attempt = async (_, read) => { try { return await read(); } catch { return undefined; } };
async function replay(read, prior = new Map(), checkedAt = stamp) {
  const section = { id };
  await refreshAdmission([{ name: "Pajala badhus", sections: [section] }], rules, prior, read, attempt, checkedAt, date);
  return section;
}

test("Pajala reads entry separately from seven passes and retains each tariff on failure", async () => {
  const out = await replay(async address => {
    assert.ok(address === url || address === url + "#article");
    return template;
  });
  const [single, passes] = out.admission;
  assert.equal(single.prices.length, 4);
  assert.ok(single.prices.some(line => /^Vuxen \(Enkel\).*45 kr$/u.test(line)));
  assert.equal(passes.prices.length, 7);
  assert.ok(passes.prices.some(line => /^Vuxen \(10-kort\).*435 kr$/u.test(line)));
  assert.ok(passes.prices.some(line => /^Vuxen \(12 mån\).*2050 kr$/u.test(line)));
  assert.equal(passes.prices.some(line => /Enkel|Barn under 7 år \(12 mån\)/u.test(line)), false);
  const outage = await replay(async () => { throw Error("offline"); }, new Map([[id, out]]), date + "T01:40:00Z");
  assert.deepEqual(outage, out);
});
