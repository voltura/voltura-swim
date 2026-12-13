import test from "node:test";
import assert from "node:assert/strict";
import { collectHakkasSauna, hakkasClosureSource } from "../scripts/hakkas-closure-sauna.mjs";
import { sectionAmenity } from "../src/model.ts";

const directory = "https://gallivare.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-och-badhus";
const html = '<link rel="canonical" href="' + new URL(hakkasClosureSource).pathname + '">'
  + '<main><h1>Hakkas badhus stängt</h1><p>Hakkas badhus håller stängt från och med tisdag 3 november på grund av tekniska problem. Stängningen gäller tills vidare.</p>'
  + '<p>Bastu och omklädning är öppet som vanligt.</p></main>';
const today = "2026-12-13", stamp = today + "T12:00:00Z";
const fixture = () => ({ closure: { text: "Stängt tillsvidare.", url: directory, unavailableAmenities: ["sauna", "gym"] },
  hours: [], amenities: { sauna: { available: true }, gym: { available: true } }, pools: [], notices: [] });
const use = async (url, fn) => { assert.equal(url, hakkasClosureSource); try { return await fn(); } catch { return undefined; } };

test("Hakkas proves sauna access without reopening swimming or gym", async () => {
  const section = fixture();
  await collectHakkasSauna(section, undefined, today, stamp, async () => html, use);
  assert.deepEqual(section.closure, { text: "Stängt tillsvidare.", url: directory, unavailableAmenities: ["gym"] });
  assert.deepEqual(section.hours, []);
  assert.equal(sectionAmenity(section, "sauna", today).available, true);
  assert.equal(sectionAmenity(section, "gym", today).available, false);
  assert.deepEqual(sectionAmenity(section, "sauna", today).source, { url: hakkasClosureSource, checkedAt: stamp });
  assert.ok(section.visit.notes.some(n => n.includes("separata tider anges inte")));
});

test("Hakkas retains the correct source stamp during an outage, not after a contrary notice", async () => {
  const prior = fixture();
  await collectHakkasSauna(prior, undefined, today, stamp, async () => html, use);
  const next = fixture();
  await collectHakkasSauna(next, prior, "2026-12-14", "2026-12-14T12:00:00Z", async () => { throw Error("offline"); }, use);
  assert.deepEqual(next.amenities.sauna, prior.amenities.sauna);
  const current = fixture();
  await collectHakkasSauna(current, prior, today, stamp, async () => html.replace("är öppet som vanligt", "är också stängd"), use);
  assert.deepEqual(current.closure.unavailableAmenities, ["sauna", "gym"]);
  assert.equal(sectionAmenity(current, "sauna", today).available, false);
});

