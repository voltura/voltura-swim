import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with { type: "json" };
import { osthammar2027Tariff, cachedOsthammarApprovedAdmission, collectOsthammarApprovedAdmission } from "../scripts/osthammar-adopted-2027-admission.mjs";
import { readSourceResponse } from "../scripts/source-response.mjs";

const ids = ["alundabadet", "gimo-simhall", "osterbybruks-simhall"];
const rule = id => rules[id].find(x => x.format === "osthammarAdopted2027");
const bytes = new Uint8Array([1]), stamp = "2026-12-31T23:51:00Z";
const fingerprint = value => value === bytes ? "a1ace5dc54171906dfb22697f86017a206f46762efae2fdfe066cb9c0d66cac0" : "changed";
const read = async url => { assert.equal(url, osthammar2027Tariff); return bytes; };

test("One exact signed Östhammar adopted tariff covers three named pools and five explicit categories", async () => {
  for (const [id, adult, reduced] of [[ids[0], 105, 50], [ids[1], 75, 35], [ids[2], 75, 35]]) {
    const r = rule(id), result = await collectOsthammarApprovedAdmission(r, read, "2027-01-01", fingerprint);
    assert.deepEqual(result.prices, [
      `Vuxen (20–69 år) – ${adult} kr`, `Ungdom (11–13 år) – ${reduced} kr`,
      `Ungdom (14–19 år) – ${reduced} kr`, `Student – ${reduced} kr`, `Pensionär – ${reduced} kr`,
    ]);
    assert.deepEqual(await collectOsthammarApprovedAdmission(r, read, "2026-12-31", fingerprint), { prices: [], terms: [] });
    assert.deepEqual(await collectOsthammarApprovedAdmission(r, read, "2028-01-01", fingerprint), { prices: [], terms: [] });
    const previous = { ...result, title: r.title, url: r.url, scope: r.heading, checkedAt: stamp };
    assert.equal(cachedOsthammarApprovedAdmission(id, r, previous, "2027-01-01T20:00:00Z", "2027-01-01"), previous);
    assert.equal(cachedOsthammarApprovedAdmission("wrong-venue", r, previous, "2027-01-01T20:00:00Z", "2027-01-01"), undefined);
    assert.equal(cachedOsthammarApprovedAdmission(id, r, previous, "2027-01-02T00:00:00Z", "2027-01-02"), undefined);
    await assert.rejects(collectOsthammarApprovedAdmission(r, read, "2027-01-01"), /attachment changed/u);
  }
});

test("Only exact newly reviewed municipal PDF can use the existing 12 MB municipal document limit", async () => {
  const make = (url, size) => {
    const r = new Response(new Uint8Array(size), { headers: { "content-type": "application/pdf" } });
    Object.defineProperty(r, "url", { value: url });
    return r;
  };
  assert.equal((await readSourceResponse(make(osthammar2027Tariff, 11_513_961), "bytes")).length, 11_513_961);
  await assert.rejects(readSourceResponse(make(osthammar2027Tariff, 12_000_001), "bytes"), /size limit/u);
  await assert.rejects(readSourceResponse(make(osthammar2027Tariff.replace("2026-12-15.pdf", "2026-12-16.pdf"), 10_000_001), "bytes"), /size limit/u);
});
