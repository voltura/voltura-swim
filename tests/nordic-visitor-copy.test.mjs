import test from "node:test";
import danish from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import assert from "node:assert/strict";
import { applyNordicVisitorCopy } from "../scripts/nordic-visitor-copy.mjs";

const apply = (catalogue, seed = structuredClone(catalogue), when = "2026-12-30T05:30:00Z") =>
  applyNordicVisitorCopy(catalogue, seed, when);

function example(market, id, notes) {
  const seed = danish.facilities.find(f => f.id === id);
  const section = { ...seed?.sections[0], id, visit: { notes, links: [{url: "https://example.org/hours", title: "Åbningstider"}] },
    sources: { visit: { url: "https://example.org/hours", checkedAt: "2026-12-10T12:00:00Z" } } };
  return { section, catalogue: { market, facilities: [{ ...seed, id, sections: [section] }] } };
}

test("visitor copy spells out a raw season object and keeps source provenance and newer text", () => {
  const raw = "Dateret: {'dates': '2026-09-14/2027-04-26', 'intervals': None, 'note': 'MULTIKORT sæson'}";
  const updated = "Se den nye sæson og reglerne på hjemmesiden.";
  const { section, catalogue } = example("dk", "dk-kjellerup-svoemmehal", [raw, updated]);
  const before = structuredClone(section);
  const different = structuredClone(catalogue);
  different.facilities[0].name = "Another venue";
  assert.equal(apply(catalogue, different), false);
  assert.equal(apply(catalogue, catalogue, "2026-12-05T05:00:00Z"), false);
  assert.equal(apply(catalogue), true);
  assert.deepEqual(section.visit.notes, ["Sæsonen for MULTIKORT går fra 14. september 2026 til 26. april 2027.", updated]);
  assert.deepEqual(section.visit.links, before.visit.links);
  assert.deepEqual(section.sources, before.sources);
  assert.equal(apply(catalogue), false);
  assert.equal(apply(example("dk","other",[raw]).catalogue), false);
  assert.equal(apply(example("fi",section.id,[raw]).catalogue), false);
  assert.equal(apply(example("dk",section.id,[raw.replace("2027","2028")]).catalogue), false);
});

test("withdrawn Neslaug winter advice is removed only with other usable information", () => {
  const old = "Winter 1 Sep 2026-31 May 2027: Sat-Sun 10:00-17:00 only. Entry stops 30 min before close.";
  const { section, catalogue } = example("is","is-neslaug", [old, "Heitur pottur."]);
  assert.equal(apply(catalogue), true);
  assert.deepEqual(section.visit.notes, ["Heitur pottur."]);
  assert.equal(apply(example("is","is-neslaug",[old]).catalogue), false);
});
