import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const select = id => structuredClone({ ...seed, cardThumbnails: undefined, facilities: seed.facilities.filter(f => f.id === id) });
const section = catalogue => catalogue.facilities[0].sections[0];
const replay = (live, reviewedSeed, now = "2026-12-13T10:00:00Z") => refreshNordicCatalogue(live, {
  reviewedSeed, now: new Date(now), canStartSource: () => false, report() {},
});

test("Danish operator pin review restores Seawest's missing address and preserves the original review on replay", async () => {
  const review = select("dk-landal-seawest");
  const live = structuredClone(review);
  const old = section(live);
  delete old.location;
  delete old.address;
  delete old.sources.location;
  const first = await replay(live, review);
  const pin = section(first);
  assert.deepEqual(pin.location, [55.787794, 8.2460973]);
  assert.equal(pin.address, "Vesterhavsvej 81, 6830 Nørre Nebel");
  assert.equal(pin.sources.location.url, "https://www.landal.dk/park/seawest");
  assert.deepEqual(pin.sources.location, section(review).sources.location);
  assert.equal(old.location, undefined);
  const second = await replay(first, review, "2026-12-14T10:00:00Z");
  assert.deepEqual(section(second).sources.location, pin.sources.location);
  assert.deepEqual(section(second).location, pin.location);
});

test("Danish operator pins preserve manual locations, existing proof and moved venues", async () => {
  const review = select("dk-landal-ronbjerg");
  for (const patch of [
    { location: [56.893, 9.168] },
    { address: "Livøvej 81, 9681 Ranum" },
    { website: "https://www.landal.dk/park/seawest/dagsgaester" },
    { name: "Another venue" },
    { sources: section(review).sources },
  ]) {
    const live = structuredClone(review);
    const current = section(live);
    delete current.location;
    delete current.sources.location;
    Object.assign(current, patch);
    const result = section(await replay(live, review));
    assert.deepEqual(result.location, current.location);
    assert.deepEqual(result.sources.location, current.sources.location);
    assert.equal(result.address, current.address);
  }
});

test("Danish location review rejects foreign coordinates and mismatched or future evidence", async () => {
  const live = select("dk-lalandia-billund");
  const current = section(live);
  delete current.location;
  delete current.sources.location;
  for (const alter of [
    s => { s.location = [52.35, 4.9175]; },
    s => { s.sources.location.url = "https://example.org/park"; },
    s => { s.sources.location.url = "https://www.lalandia.dk/da-dk/rodby"; },
    s => { s.sources.location.checkedAt = "2026-12-15T00:00:00Z"; },
    s => { delete s.sources.location; },
  ]) {
    const review = select("dk-lalandia-billund");
    alter(section(review));
    const result = section(await replay(live, review));
    assert.equal(result.location, undefined);
    assert.equal(result.sources.location, undefined);
  }
});
