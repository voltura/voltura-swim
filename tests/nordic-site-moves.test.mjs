import assert from "node:assert/strict";
import test from "node:test";
import norway from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import denmark from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import { migrateNordicSite } from "../scripts/nordic-site-moves.mjs";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";
import { fetchNorwegianArticle } from "../scripts/nordic-html-source.mjs";

const at = "2026-12-30T08:18:00.000Z";
test("Barduhallen and Jetsmark navigation moves preserve the timestamps and ownership of prices and hours", () => {
  for (const [seed, id, url] of [
    [norway, "no-barduhallen-svommehall", "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/"],
    [denmark, "dk-jetsmark-svoemmehal", "https://jic.dk/svoemmehal.html"],
  ]) {
    const facility = seed.facilities.find(f => f.id === id);
    const section = facility.sections[0], entry = { facility, section };
    const f = structuredClone(facility), s = f.sections[0];
    const migrate = () => migrateNordicSite(seed.market, f, s, entry, at);
    s.address += " 2";
    assert.equal(migrate(), false);
    s.address = section.address;
    assert.equal(migrate(), true);
    assert.equal(s.website, url);
    assert.equal(migrate(), false);
    assert.deepEqual(s.sources, section.sources);
    assert.deepEqual(s.admission, section.admission);
    assert.deepEqual(s.hours, section.hours);
    assert.ok(amenityPages(seed.market, f).some(p => p.replaces === section.website));
  }
});

test("a relocated article can only replace matching prior evidence after checking the whole visible page", () => {
  const f = structuredClone(denmark.facilities.find(v => v.id === "dk-jetsmark-svoemmehal"));
  const s = f.sections[0], page = amenityPages("dk", f)[0];
  const html = "<title>Faciliteter &amp; mødelokaler | Jetsmark Idrætscenter</title><main>" +
    "<h1>Faciliteter &amp;mødelokaler.</h1><p>Fitnesscenter 1. sal · PGU Fitness Træningscenter med maskiner og hold.</p>" +
    "<p>Café Norma Mad &amp; forplejning Cafémad, mødeforplejning og mad til grupper og selskaber.</p></main>";
  for (const [available, url, checkedAt] of [[false, page.replaces, at], [true, "https://jic.dk/other", at],
    [true, page.replaces, "2026-12-31T09:00:00Z"]]) {
    const prior = { available, source: { url, checkedAt } };
    s.amenities.gym = structuredClone(prior);
    applyAmenityPage(page, s, html, at);
    assert.deepEqual(s.amenities.gym, prior);
  }
  s.amenities.gym = { available: true, source: { url: page.replaces, checkedAt: "2026-12-11T00:00:00Z" } };
  const old = structuredClone(s);
  assert.throws(() => applyAmenityPage(page, s, html.replace("<p>Café", "<p hidden>Café"), at), /proof/u);
  assert.deepEqual(s, old);
  applyAmenityPage(page, s, html, at);
  assert.deepEqual(s.amenities.gym, { available: true, source: { url: page.url, checkedAt: at } });
});

test("Hotel Norge retries only the exact refused article and checks its final HTML response", async () => {
  const url = "https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa";
  const run = async (target, status, destination = url, headers = { "content-type": "text/html" }) => {
    let count = 0;
    const fetchImpl = async (input, init) => {
      assert.equal(input, target);
      if (++count === 1) return new Response("No article", { status });
      assert.match(new Headers(init.headers).get("accept-language"), /^en-GB/u);
      return Object.defineProperty(new Response("The Pool & Spa", { headers }), "url", { value: destination });
    };
    try { return await fetchNorwegianArticle(target, { fetchImpl, retries: 0 }); }
    finally { assert.equal(count, target === url && status === 403 ? 2 : 1); }
  };
  assert.equal(await run(url, 403), "The Pool & Spa");
  await assert.rejects(run(url + "/", 403));
  for (const status of [429, 500]) await assert.rejects(run(url, status));
  await assert.rejects(run(url, 403, url + "/"));
  await assert.rejects(run(url, 403, url, { "content-type": "application/json" }));
  await assert.rejects(run(url, 403, url, { "content-type": "text/html", refresh: "1" }));
});
