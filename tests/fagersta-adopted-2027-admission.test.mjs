import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with { type: "json" };
import { fagersta2027Protocol, fagersta2027Tariff, cachedFagerstaApprovedAdmission, collectFagerstaApprovedAdmission } from "../scripts/fagersta-adopted-2027-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const r = rules.fagerstahallen.find(x => x.format === "fagerstaAdopted2027");
const p = new Uint8Array([1]), t = new Uint8Array([2]);
const fingerprint = bytes => bytes === p ? "6eec6c6f567bd24b8b095eaff8e43db0eaa3286da0a36de0997b8dd71cdedc8c" :
  bytes === t ? "f9b25dcc141f3830eb1ef0af5ac7cc647801acaaa90f579f5e58c1794365f25e" : "changed";
const read = async url => { if (url === fagersta2027Protocol) return p; if (url === fagersta2027Tariff) return t; throw Error("unexpected URL"); };
const stamp = "2026-12-31T23:48:00Z";
const soft = async (_label, fn) => { try { return await fn(); } catch { return undefined; } };

test("Adopted Fagerstahallen 2027 tariff proves ordinary indoor tickets only", async () => {
  assert.deepEqual(await collectFagerstaApprovedAdmission(r, read, "2026-12-31", fingerprint), { prices: [], terms: [] });
  const result = await collectFagerstaApprovedAdmission(r, read, "2027-01-01", fingerprint);
  assert.deepEqual(result.prices, ["Vuxen – 80 kr", "Barn och ungdom (7–17 år) – 60 kr", "Barn (3–6 år) – 40 kr", "Pensionär, studerande – 60 kr", "Barn (0–2 år) – 0 kr"]);
  assert.deepEqual(await collectFagerstaApprovedAdmission(r, read, "2028-01-01", fingerprint), { prices: [], terms: [] });
  await assert.rejects(collectFagerstaApprovedAdmission({ ...r, url: r.url + "x" }, read, "2027-01-01", fingerprint), /owner/u);
  await assert.rejects(collectFagerstaApprovedAdmission(r, async () => t, "2027-01-01", fingerprint), /minutes changed/u);
  await assert.rejects(collectFagerstaApprovedAdmission(r, async () => p, "2027-01-01", fingerprint), /attachment changed/u);
  const section = { id: "fagerstahallen-utebad" }, calls = [];
  await refreshAdmission([{ sections: [section] }], { [section.id]: [r] }, new Map(),
    async url => { calls.push(url); return p; }, soft, stamp, "2027-01-01");
  assert.deepEqual(calls, []);
  assert.ok(!section.admission?.some(x => x.prices.length));
});

test("Fagersta exact evidence is not restamped when cached or retained past a failed revalidation", async () => {
  const result = await collectFagerstaApprovedAdmission(r, read, "2027-01-01", fingerprint);
  const previous = { ...result, checkedAt: stamp, title: r.title, scope: r.heading, url: r.url };
  assert.equal(cachedFagerstaApprovedAdmission("fagerstahallen", r, previous, "2027-01-01T20:00:00Z", "2027-01-01"), previous);
  assert.equal(cachedFagerstaApprovedAdmission("fagerstahallen-utebad", r, previous, "2027-01-01T20:00:00Z", "2027-01-01"), undefined);
  assert.equal(cachedFagerstaApprovedAdmission("fagerstahallen", r, previous, "2027-01-02T00:00:00Z", "2027-01-02"), undefined);
  const section = { id: "fagerstahallen" }, calls = [], prior = new Map([[section.id, { admission: [previous] }]]);
  await refreshAdmission([{ sections: [section] }], { [section.id]: [r] }, prior,
    async url => { calls.push(url); throw Error("offline"); }, soft, "2027-01-01T20:00:00Z", "2027-01-01");
  assert.deepEqual(calls, []);
  assert.deepEqual(section.admission, [previous]);
});
