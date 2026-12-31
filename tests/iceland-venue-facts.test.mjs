import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const amenityKeys = ["sauna", "hotTub", "gym", "classes", "babysim",
  "divingTower", "cafe", "accessible", "relaxArea"];

async function snapshot() {
  return JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
}

function venue(id, data) {
  const found = data.facilities.find(entry => entry.id === id);
  assert.ok(found, `missing venue ${id}`);
  return found;
}

test("Iceland verified visitor facts reach a live snapshot without changing hours", async () => {
  const reviewedSeed = await snapshot();
  // This regression covers the original December 11 seed edition; new
  // December 31 destinations have a separate full-inventory replay test.
  reviewedSeed.facilities = reviewedSeed.facilities.filter(f => !["is-hvanndalir-spa", "is-meisauna-akureyri", "is-bryggjusauna", "is-kria-fargufa", "is-fosshotel-reykholt-spa", "is-silfra-spa", "is-skalakot-spa", "is-sundlaugin-bodathingi", "is-sjalfsbjorg-sundlaug"].includes(f.id));
  // Hellulaug's December 31 conditional access correction has its own replay test.
  // Use the original visitor review here to avoid enabling unrelated later rules.
  const hellulaug = venue("is-hellulaug", reviewedSeed).sections[0];
  hellulaug.sources.visit = {url: "https://www.flokalundur.is/is/blog/hellulaug", checkedAt: "2026-12-11T11:43:37.027Z"};
  hellulaug.visit.notes = hellulaug.visit.notes.map(note => note.startsWith("Ferðavefir lýsa ókeypis baði með valfrjálsu framlagi.")
    ? "Ferðavefir lýsa ókeypis baði með valfrjálsu framlagi. Enginn staðfestur fastur opnunartími liggur fyrir." : note);
  hellulaug.visit.links = hellulaug.visit.links.filter(link => link.url !== "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/sumarid-i-vesturbyggd/");
  const old = structuredClone(reviewedSeed);
  // Build the "live" snapshot the merge starts from: revert only what the
  // merge contract actually carries (source-date gated in
  // applyReviewedSections). Pools need a reviewed poolMeasurements source,
  // visit notes a reviewed visit source, and each amenity its own source.
  // Anything without a reviewed source is left as-is, exactly as the
  // live refresh would leave it.
  for (const facility of old.facilities) {
    const reviewedFacility = reviewedSeed.facilities.find(entry => entry.id === facility.id);
    for (const [j, section] of facility.sections.entries()) {
      const reviewedSection = reviewedFacility.sections[j];
      if (reviewedSection.sources?.poolMeasurements) {
        section.pools = [];
        delete section.sources.poolMeasurements;
      }
      if (reviewedSection.sources?.visit) {
        section.visit.notes = ["Existing visit detail."];
        delete section.sources.visit;
      }
      section.sources.facts = { url: `https://laug.is/laug/${facility.id.slice(3)}`, checkedAt: "2026-12-07T16:58:48.450Z" };
      for (const name of amenityKeys) {
        if (reviewedSection.amenities[name]?.source) section.amenities[name] = { available: null };
      }
    }
  }

  // Simulate publication after the seed review, without bypassing the actual
  // wall-clock gate when a future-dated review arrives on a running publisher.
  const reviewTimes = reviewedSeed.facilities.flatMap(facility => facility.sections.flatMap(section =>
    [section.sources?.poolMeasurements, section.sources?.visit, ...amenityKeys.map(name => section.amenities[name]?.source)]
      .flatMap(review => review?.checkedAt ? [Date.parse(review.checkedAt)] : [])));
  const now = new Date(Math.max(Date.parse("2026-12-11T00:00:00Z"), ...reviewTimes.filter(Number.isFinite)) + 1);
  const refreshed = await refreshNordicCatalogue(old, { reviewedSeed, now, canStartSource: () => false, report: () => {} });
  assert.equal(refreshed.facilities.length, 159);
  refreshed.facilities.forEach((facility, i) => {
    const prior = old.facilities[i];
    const reviewed = reviewedSeed.facilities[i];
    assert.equal(facility.id, prior.id);
    facility.sections.forEach((section, j) => {
      const priorSection = prior.sections[j];
      assert.deepEqual(section.hours, priorSection.hours, `${facility.id} hours changed`);
      assert.deepEqual(section.exceptions, priorSection.exceptions, `${facility.id} exceptions changed`);
      assert.deepEqual(section.holidays, priorSection.holidays, `${facility.id} holidays changed`);
      assert.deepEqual(section.notices, priorSection.notices, `${facility.id} notices changed`);
    });
    const section = facility.sections[0];
    const priorSection = prior.sections[0];
    const reviewedSection = reviewed.sections[0];
    if (reviewedSection.sources?.poolMeasurements) {
      assert.deepEqual(section.pools, reviewedSection.pools, `${facility.id} pools not carried`);
      assert.deepEqual(section.sources.poolMeasurements, reviewedSection.sources.poolMeasurements,
        `${facility.id} pool measurements not carried`);
    }
    for (const name of amenityKeys) {
      if (reviewedSection.amenities[name]?.source) {
        assert.equal(section.amenities[name]?.available ?? null, reviewedSection.amenities[name]?.available ?? null,
          `${facility.id} amenity ${name} not carried`);
      }
    }
    if (reviewedSection.sources?.visit) {
      assert.ok(section.visit.notes.includes("Existing visit detail."), `${facility.id} lost existing visit note`);
      for (const note of reviewedSection.visit.notes) {
        assert.ok(section.visit.notes.includes(note), `${facility.id} lost reviewed visit note`);
      }
    } else {
      assert.deepEqual(section.visit.notes, priorSection.visit.notes, `${facility.id} visit notes changed without a visit source`);
    }
    void priorSection;
  });
});

test("Þingeyjarsveit keeps existing visit notes through the reviewed publication boundary", async () => {
  const reviewedSeed = await snapshot();
  const ids = ["is-sundlaugin-laugum", "is-sundlaugin-storutjornum"];
  reviewedSeed.facilities = ids.map(id => venue(id, reviewedSeed));
  delete reviewedSeed.cardThumbnails;
  const prior = structuredClone(reviewedSeed);
  for (const facility of prior.facilities) {
    const section = facility.sections[0];
    section.visit.notes = ["Existing visit detail.", ...section.visit.notes.slice(0, -1)];
    delete section.sources.visit;
  }
  const now = Math.max(...reviewedSeed.facilities.map(facility => Date.parse(facility.sections[0].sources.visit.checkedAt)));
  const refresh = (data, instant) => refreshNordicCatalogue(data, { reviewedSeed,
    now: new Date(instant), canStartSource: () => false, report: () => {} });
  const early = await refresh(prior, now - 1);
  const published = await refresh(early, now);
  for (const id of ids) {
    const before = venue(id, prior).sections[0], after = venue(id, published).sections[0];
    const review = venue(id, reviewedSeed).sections[0];
    assert.deepEqual(venue(id, early).sections[0].visit.notes, before.visit.notes);
    assert.deepEqual(after.visit.notes, [...before.visit.notes, review.visit.notes.at(-1)]);
    assert.deepEqual(after.sources.visit, review.sources.visit);
  }
  assert.deepEqual(await refresh(published, now), published);
});

test("Iceland keeps distinct dated admission prices from the same tariff URL", async () => {
  const reviewedSeed = await snapshot();
  const id = "is-laugarvatn-fontana";
  reviewedSeed.facilities = [venue(id, reviewedSeed)];
  delete reviewedSeed.cardThumbnails;
  const prior = structuredClone(reviewedSeed);
  const current = venue(id, prior).sections[0];
  const [thisYear, nextYear] = venue(id, reviewedSeed).sections[0].admission;
  current.admission = [{ ...thisYear, checkedAt: "2026-12-10T00:00:00Z", prices: ["Older tariff"] }];

  const now = new Date(Date.parse(nextYear.checkedAt) + 1);
  const options = { reviewedSeed, now, canStartSource: () => false, report: () => {} };
  const refreshed = await refreshNordicCatalogue(prior, options);
  assert.deepEqual(venue(id, refreshed).sections[0].admission, [thisYear, nextYear]);
  assert.deepEqual(await refreshNordicCatalogue(refreshed, options), refreshed);
});

test("Iceland catalogue facts are schema-valid and match the verified corrections", async () => {
  const data = await snapshot();
  assert.equal(data.facilities.length, 168);
  const seen = new Set();
  for (const facility of data.facilities) {
    assert.ok(!seen.has(facility.id), `duplicate venue ${facility.id}`);
    seen.add(facility.id);
    for (const section of facility.sections) {
      assert.ok(!("spa" in (section.amenities ?? {})), `${facility.id} carries invalid amenity key "spa"`);
      for (const pool of section.pools) {
        assert.ok(!pool.kind || ["lap", "teaching", "diving", "leisure"].includes(pool.kind),
          `${facility.id} pool ${pool.name} has invalid kind ${pool.kind}`);
        assert.equal(typeof pool.name, "string", `${facility.id} pool without a name`);
      }
      for (const [name, amenity] of Object.entries(section.amenities ?? {})) {
        assert.ok(amenity.available === true || amenity.available === false || amenity.available === null,
          `${facility.id} amenity ${name} has invalid availability`);
      }
    }
  }

  // Corrections verified against official pages on 2026-12-10.
  const laugum = venue("is-sundlaugin-laugum", data).sections[0];
  assert.ok(laugum.pools.some(pool => pool.length === 25), "Laugum pool is 25 m, not 12 m");
  const olafsvik = venue("is-sundlaug-olafsvikur", data).sections[0];
  assert.ok(olafsvik.pools.some(pool => pool.length === 25), "Ólafsvík pool is 25 m, not 12.5 m");
  const bjorbodin = venue("is-bjorbodin", data).sections[0];
  assert.equal(bjorbodin.hours.length, 0, "Bjórböðin is closed indefinitely and publishes no hours");
  const reykholtslaug = venue("is-reykholtslaug", data).sections[0];
  assert.equal(reykholtslaug.hours.length, 0, "Reykholtslaug is closed for renovation and publishes no hours");
  const dalslaug = venue("is-dalslaug", data).sections[0];
  assert.equal(dalslaug.amenities.sauna.available, null, "Dalslaug confirms steam, not whether a separate dry sauna exists");
  const grimsey = venue("is-sundlaugin-i-grimsey", data).sections[0];
  assert.equal(grimsey.contact.phone, "461 3155", "Grímsey phone corrected");
  const isafjordur = venue("is-sundholl-isafjardar", data).sections[0];
  assert.ok(isafjordur.visit.notes.some(note => note.includes("Jólaopnun 2026")),
    "Ísafjörður Christmas 2026 hours are recorded in the visit notes");
  const blueLagoon = venue("is-blue-lagoon", data).sections[0];
  assert.ok(blueLagoon.pools.some(pool => pool.name === "Bláa Lónið"
    && JSON.stringify(pool.temperature) === "[37,40]"), "Blue Lagoon temperature range kept");
  const seljavellir = venue("is-seljavallalaug", data).sections[0];
  assert.equal(seljavellir.amenities.sauna.available, false, "Seljavallalaug has no sauna");
  assert.equal(seljavellir.amenities.accessible.available, false, "Seljavallalaug is not accessible");
});

test("Iceland basin additions retain independent lane and temperature evidence", async () => {
  const data = await snapshot();
  const arbaejarlaug = venue("is-arbaejarlaug", data).sections[0].pools.find(pool => pool.kind === "lap");
  assert.equal(arbaejarlaug.lanes, 6);
  assert.match(arbaejarlaug.lanesSource.url, /^https:\/\/armenningar\.is\//);
  const city = venue("is-laugardalslaug", data).sections[0];
  const outdoor = city.pools.find(pool => pool.length === 50 && pool.lanes === 8);
  assert.deepEqual(outdoor.temperature, [28, 28]);
  assert.match(outdoor.temperatureSource.url, /reykjavik\.is/);
  assert.match(outdoor.lanesSource.url, /reykjavik\.is/);
  const hafnarfjordur = venue("is-asvallalaug", data).sections[0];
  const teaching = hafnarfjordur.pools.find(pool => pool.length === 17);
  assert.equal(teaching.temperatureApproximate, 32);
  assert.match(teaching.temperatureSource.url, /hafnarfjordur\.is/);
});
