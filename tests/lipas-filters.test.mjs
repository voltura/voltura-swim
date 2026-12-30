import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/fi/catalog.v1.json" with { type: "json" };
import { applyLipasPage, applyLipasReviews, lipasPage } from "../scripts/lipas-filters.mjs";
import { lipasReviews } from "../scripts/lipas-reviews.mjs";

const stamp = "2027-01-03T08:30:00.000Z";
const get = id => structuredClone(seed.facilities.find(f => f.id === id));
function eura() {
  const facility = get("fi-euran-uimahalli");
  const page = lipasPage("fi", facility);
  const section = facility.sections[0];
  const response = {
    "lipas-id": 518807, name: "Euran uimahalli", status: "active", "event-date": "2024-09-11T14:35:03Z",
    location: { city: { "city-code": 50 }, geometries: { features: [
      { geometry: { type: "Point", coordinates: [22.1362230113574, 61.1224044662051] } },
    ] } },
    type: { "type-code": 3110 },
    facilities: { "platforms-1m-count": 0, "platforms-3m-count": 0, "platforms-5m-count": 0,
      "platforms-7.5m-count": 0, "platforms-10m-count": 0 },
    pools: [{ type: "main-pool", "depth-max-m": 2 }],
  };
  return { facility, page, section, response };
}

test("LIPAS confirms an absence only for complete platform counts with consistent basin data", () => {
  const { page, section, response } = eura();
  assert.equal(page.url, "https://api.lipas.fi/v2/sports-sites/518807");
  applyLipasPage(page, section, JSON.stringify(response), stamp);
  assert.deepEqual(section.amenities.divingTower, { available: false, source: { url: page.url, checkedAt: stamp } });
  const retained = structuredClone(section);
  for (const change of [
    x => delete x.facilities["platforms-1m-count"], x => delete x.facilities["platforms-7.5m-count"],
    x => { x.facilities["platforms-3m-count"] = 1; }, x => { x.facilities["platforms-5m-count"] = 1; },
    x => { x.pools = []; }, x => x.pools.push({ type: "diving-pool" }), x => { x.pools[0]["depth-max-m"] = 4; },
    x => { x.status = "out-of-service-temporarily"; }, x => { x.name = "Other"; },
    x => { x.location.geometries.features[0].geometry.coordinates.reverse(); }, x => { x["lipas-id"]++; },
  ]) {
    const next = structuredClone(response);
    change(next);
    assert.throws(() => applyLipasPage(page, section, JSON.stringify(next), "2027-01-04T08:30:00Z"));
    assert.deepEqual(section, retained);
  }
});

test("LIPAS matches physical venue and market, preserves operator answers and never future-dates a review", () => {
  const { facility, section } = eura();
  assert.equal(lipasPage("ax", facility), undefined);
  const market = { market: "fi", facilities: [facility] };
  assert.equal(applyLipasReviews(market, "2026-10-10T00:00:00Z"), false);
  assert.equal(applyLipasReviews(market, stamp), true);
  assert.equal(section.amenities.divingTower.source.checkedAt, lipasReviews[facility.id].at);
  assert.equal(applyLipasReviews(market, stamp), false);
  section.amenities.divingTower = { available: true, source: { url: section.website, checkedAt: stamp } };
  assert.equal(applyLipasReviews(market, stamp), false);
  assert.equal(section.amenities.divingTower.available, true);
  delete section.amenities.divingTower;
  section.location[0] += 0.01;
  assert.equal(lipasPage("fi", facility), undefined);
});

test("LIPAS pairs named pool temperatures with the correct basin, without replacing an operator measurement", () => {
  const facility = get("fi-holiday-club-salla");
  const s = facility.sections[0];
  const proof = { url: s.website, checkedAt: "2026-12-10T00:00:00Z" };
  s.pools = [{ name: "Kuntoallas", length: 16 }, { name: "Lastenallas", temperature: [31,31], temperatureSource: proof }];
  const market = { market: "fi", facilities: [facility] };
  assert.equal(applyLipasReviews(market, stamp), true);
  assert.deepEqual(s.pools.map(p => [p.name,p.temperature,p.length]), [
    ["Kuntoallas",[26,26],16], ["Lastenallas",[31,31],undefined], ["Poreallas",[35,35],undefined],
  ]);
  assert.equal(s.pools[1].temperatureSource, proof);
  assert.equal(applyLipasReviews(market, stamp), false);
});

test("LIPAS makes all reviewed resources discoverable, with at most one scheduled update per half hour", () => {
  // Model the retained LIPAS-only profiles. Two newer operator profiles
  // in the checked-in seed must keep their own measurement sources.
  assert.equal(lipasPage("fi", get("fi-imatran-kylpyla")), undefined);
  assert.equal(lipasPage("fi", get("fi-holiday-club-salla")), undefined);
  const reviewed = Object.keys(lipasReviews).map(id => {
    const f = get(id);
    if (lipasReviews[id].temperatures) {
      f.sections[0].pools = [];
      f.sections[0].sources.facts.url = "https://api.lipas.fi/v1/sports-places/" + lipasReviews[id].id;
    }
    return f;
  });
  const all = new Set(reviewed.map(f => lipasPage("fi", f)?.url));
  assert.equal(all.has(undefined), false);
  const seen = new Set();
  for (let slot = 0; slot < 336; slot++) {
    const now = new Date(Date.parse(stamp) + slot * 1_800_000).toISOString();
    const planned = reviewed.map(f => lipasPage("fi", f, now)).filter(Boolean);
    assert.ok(planned.length <= 1);
    for (const page of planned) seen.add(page.url);
  }
  assert.deepEqual(seen, all);
});

test("a municipal LIPAS cross-reference must match the specific indoor address and pool article", () => {
  const f = get("fi-isonkyron-uimahalli");
  const section = f.sections[0];
  const page = lipasPage("fi", f);
  assert.equal(page.url, "https://api.lipas.fi/v2/sports-sites/505824");
  const { response } = eura();
  response.name = "Isonkyrön uimahalli";
  response["lipas-id"] = 505824;
  response.location.city["city-code"] = 152;
  response.location.address = "Knaapilantie 8";
  response.location.geometries.features[0].geometry.coordinates = [22.3195232314172, 62.9984171164904];
  response.facilities["kiosk?"] = true;
  const other = structuredClone(response);
  other.location.address = "Knaapilantie 1";
  assert.throws(() => applyLipasPage(page, section, JSON.stringify(other), stamp));
  assert.ok(applyLipasPage(page, section, JSON.stringify(response), stamp));
  assert.equal(section.amenities.cafe.available, true);
  assert.equal(section.amenities.divingTower.available, false);
  for (const change of [{ website: "https://example.org/" }, { address: "Other site" },
    { environment: "outdoor" }, { reservationOnly: true }]) {
    const swapped = { ...f, sections: [{ ...section, ...change }] };
    assert.equal(lipasPage("fi", swapped), undefined);
  }
});

test("weekly LIPAS slot reaches the actual filter refresh and leaves a rejected response untouched", async () => {
  const { refreshNordicFilters } = await import("../scripts/nordic-filters.mjs");
  const { facility, page, response } = eura();
  const candidate = { ...seed, facilities: [facility] };
  let checkedAt;
  for (let slot = 0; slot < 336; slot++) {
    checkedAt = new Date(Date.parse(stamp) + slot * 1_800_000).toISOString();
    if (lipasPage("fi", facility, checkedAt)) break;
  }
  const run = async (when, reply) => {
    const calls = [];
    await refreshNordicFilters({
      independentOnly: true, candidate, facility, index: 0, checkedAt: when,
      canStartSource: () => true, finnishFailures: [], report: () => {},
      sharedDownload: async url => {
        if (url !== page.url) throw new Error("Unrelated source");
        calls.push(url);
        return JSON.stringify(reply);
      },
    });
    return calls;
  };
  assert.deepEqual(await run(new Date(Date.parse(checkedAt) - 1_800_000).toISOString(), response), []);
  assert.deepEqual(await run(checkedAt, response), [page.url]);
  const actual = candidate.facilities[0].sections[0].amenities.divingTower;
  assert.deepEqual(actual, { available: false, source: { url: page.url, checkedAt } });
  const retained = structuredClone(candidate);
  const next = new Date(Date.parse(checkedAt) + 7 * 86400000).toISOString();
  assert.deepEqual(await run(next, { ...response, status: "inactive" }), [page.url]);
  assert.deepEqual(candidate, retained);
});
