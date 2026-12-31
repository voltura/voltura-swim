import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { applyMunicipalPoolFilters, municipalPoolFilterSource } from "../scripts/danish-municipal-pool-filters.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const dk = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const now = "2026-12-11T18:24:00Z";
const venue = id => structuredClone(dk.facilities.find(facility => facility.id === id));

test("Odense facility cards assign water temperatures only to their own basins", () => {
  const hall = venue("dk-klosterbakken-svoemmehal"), section = hall.sections[0];
  const adapter = municipalPoolFilterSource("dk", hall, section);
  const html = `<main><h1>Svømmehallen Klosterbakken</h1>
    <div class="fact"><h2>Motionsbassin</h2><h2>- med 1 meter vippe</h2><h3>25 m x 12 m</h3><h3>27° C</h3></div>
    <div class="fact"><h2>Relax Balkon</h2><h2>- en sand wellness oase</h2><h3>34° C</h3><h3>Temperatur 80° C</h3></div></main>`;
  applyMunicipalPoolFilters(adapter, section, html, now);
  assert.deepEqual(section.pools.map(pool => [pool.length, pool.temperature[0]]), [[25, 27]]);
  assert.equal(section.amenities.relaxArea.available, true);
  assert.equal(section.amenities.accessible, undefined);
  assert.equal(section.sources.poolMeasurements.checkedAt, now);
  assert.throws(() => applyMunicipalPoolFilters(adapter, section, html.replace("27° C", "ikke angivet"), now),
    /Missing or ambiguous basin water temperature/u);
});

test("Maglegårdsbadet publishes the pass rule and lift with evidence", () => {
  const hall = venue("dk-maglegaardsbadet"), section = hall.sections[0];
  const adapter = municipalPoolFilterSource("dk", hall, section);
  const html = `<head><link rel="canonical" href="${adapter.url}"></head><main><h1>Maglegårdsbadet</h1>
    <p>Bassinlængde: 25 meter</p><p>Vandtemperatur: 27 grader</p>
    <p>Der er en lift til at assistere i og op af vandet.</p>
    <p>For at svømme i Maglegårdsbadet skal man have købt månedsabonnement eller klippekort.</p></main>`;
  applyMunicipalPoolFilters(adapter, section, html, now);
  assert.equal(section.amenities.accessible.available, true);
  assert.equal(section.memberSwimming, true);
  assert.deepEqual(section.sources.membership, { url: adapter.url, checkedAt: now });
  assert.equal(municipalPoolFilterSource("dk", { ...hall, municipalityCode: "461" }, section), undefined);
});

test("A missing evidence page appears in the audit and preserves the previous pool record", async () => {
  const hall = venue("dk-maglegaardsbadet");
  const fixture = { ...dk, facilities: [hall], cardThumbnails: undefined };
  const attempts = [];
  const result = await refreshNordicCatalogue(fixture, { now: new Date(now), report() {},
    fetchImpl: async () => new Response("", { status: 404 }),
    onDanishFilterSource: (id, evidence) => attempts.push({ id, ...evidence }),
  });
  assert.deepEqual(result.facilities[0], hall);
  assert.deepEqual(attempts, [{ id: hall.id, url: hall.sections[0].website, parsed: false }]);
});

test("Odense explicit metre width and centimetre depth are sourced per basin without replacing independent geometry",()=>{
  const f=venue("dk-klosterbakken-svoemmehal"),s=f.sections[0],r=municipalPoolFilterSource("dk",f,s);
  const html='<main><h1>Svømmehallen Klosterbakken</h1><div class="fact"><h2>Motionsbassin</h2><h3>25 m x 12 m</h3><h3>90 cm - 310 cm</h3><h3>27° C</h3></div></main>';
  applyMunicipalPoolFilters(r,s,html,now);
  assert.equal(s.pools[0].width,12);assert.deepEqual(s.pools[0].depth,[0.9,3.1]);
  assert.deepEqual(s.sources.poolMeasurements,{url:r.url,checkedAt:now});
  const old=structuredClone(s.sources.poolMeasurements);
  s.pools[0].width=11.5;
  applyMunicipalPoolFilters(r,s,html,"2026-12-12T18:24:00Z");
  assert.equal(s.pools[0].width,11.5);assert.deepEqual(s.sources.poolMeasurements,old);
  assert.equal(s.pools[0].temperatureSource.checkedAt,"2026-12-12T18:24:00Z");
  const independent=venue("dk-klosterbakken-svoemmehal"),b=independent.sections[0],proof={url:"https://example.org/other",checkedAt:now};
  b.sources.poolMeasurements=proof;
  applyMunicipalPoolFilters(r,b,html,"2026-12-12T18:24:00Z");
  assert.equal(b.pools[0].width,undefined);assert.deepEqual(b.sources.poolMeasurements,proof);
  assert.throws(()=>applyMunicipalPoolFilters(r,b,html.replace("90 cm - 310 cm","310 cm - 90 cm"),now),/Invalid Odense/u);
});

test("Odense University variable floor and leisure area are not mistaken for fixed competition-basin geometry",()=>{
  const f=venue("dk-universitetet-svoemmehal"),s=f.sections[0],r=municipalPoolFilterSource("dk",f,s);
  const html='<main><h1>Svømmehallen Universitetet</h1><div class="fact"><h2>Konkurrencebassin</h2><h3>50 m x 21 m</h3><h3>180 cm - 380 cm</h3><h3>27° C</h3><h3>vanddybde 30 - 180 cm</h3></div></main>';
  applyMunicipalPoolFilters(r,s,html,now);
  assert.equal(s.pools[0].width,21);assert.deepEqual(s.pools[0].depth,[1.8,3.8]);
});
