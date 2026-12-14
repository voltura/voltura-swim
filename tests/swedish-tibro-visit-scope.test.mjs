import assert from "node:assert/strict";
import test from "node:test";
import { importRegistered } from "../scripts/registered.mjs";
import fixtures from "../public/data/catalog.v1.json" with { type: "json" };

const ids = ["tibro-badhus", "tibro-varmbadhus"];
const prior = fixtures.facilities.filter(facility => facility.sections.some(section => ids.includes(section.id)));
const neither = async () => { throw Error("Source unavailable"); };
const safe = async (label, run) => {
  if (!/tibro/iu.test(label)) return;
  try { return await run(); } catch { return; }
};

test("Tibro corrects the old department address and pin without moving the other baths or touching hours", async () => {
  const warm = structuredClone(prior.find(f => f.sections[0].id === "tibro-varmbadhus"));
  const main = prior.find(f => f.sections[0].id === "tibro-badhus");
  assert.ok(warm && main);
  const section = warm.sections[0];
  section.address = "Gymnasiegatan 29";
  section.location = [58.418293, 14.168235];
  const scan = last => importRegistered(neither, safe, { facilities: [last, main] }, "2026-12-14T01:10:00Z", "2026-12-14");
  const result = await scan(warm);
  const corrected = result.find(f => f.sections[0].id === section.id).sections[0];
  assert.equal(corrected.address, "Fredsgatan 38");
  assert.deepEqual(corrected.location, [58.426, 14.1672]);
  assert.deepEqual(corrected.hours, section.hours);
  assert.deepEqual(corrected.sources, section.sources);
  assert.deepEqual(result.find(f => f.sections[0].id === main.sections[0].id).sections[0].location, main.sections[0].location);
  const fresh = structuredClone(warm);
  fresh.sections[0].address = "Annan verifierad adress";
  fresh.sections[0].location = [58.4261, 14.1673];
  const later = (await scan(fresh)).find(f => f.sections[0].id === section.id).sections[0];
  assert.equal(later.address, fresh.sections[0].address);
  assert.deepEqual(later.location, fresh.sections[0].location);
});
