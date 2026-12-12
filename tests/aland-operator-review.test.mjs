import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { mariebadDocuments, verifyMariebadDocument } from "../scripts/aland-mariebad-documents.mjs";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";
import { havsviddenRoute, confirmHavsviddenHours } from "../scripts/aland-havsvidden.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { fetchSourceResponse, readSourceResponse } from "../scripts/source-response.mjs";

const seed = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
const now = new Date("2026-12-13T08:30:00Z");
const get = (catalogue, id) => catalogue.facilities.find(f => f.id === "ax-" + id);
const documents = mariebadDocuments("ax", get(seed, "mariebad"));

test("Åland plans independent filter checks for all ten venues and keeps the two Mariebad PDF reviews separate", async () => {
  const plan = [];
  await refreshNordicCatalogue(seed, { now, plan: (...args) => plan.push(args),
    download: () => assert.fail("Planning must not download") });
  assert.equal(seed.facilities.length, 10);
  for (const facility of seed.facilities) {
    const filters = plan.filter(([id, kind]) => id === facility.id && kind === "filters");
    assert.ok(filters.length, facility.id);
    assert.equal(new Set(filters.map(row => row[3])).size, filters.length);
    const section = facility.sections[0];
    for (const [key, field] of Object.entries(section.amenities)) {
      if (!field.available) continue;
      assert.ok(filters.some(row => row[3] === field.source.url.split("#")[0] && row[4].includes(key)), facility.id + " " + key);
    }
    assert.deepEqual(amenityPages("ax", { ...facility, operator: "Other" }), []);
    assert.deepEqual(amenityPages("fi", facility), []);
  }
});

test("Mariebad unchanged PDFs require exact strong validators and changed bytes need review", async () => {
  assert.equal(documents.length, 2);
  for (const document of documents) {
    const reply = (etag, status = 304) => async (url, options) => {
      assert.equal(String(url), document.url);
      assert.equal(options.headers["if-none-match"], document.etag);
      const response = new Response(status === 200 ? "changed" : null,
        { status, headers: { etag, "content-type": "application/pdf" } });
      return Object.defineProperty(response, "url", { value: String(url) });
    };
    await verifyMariebadDocument(document, reply(document.etag));
    await assert.rejects(verifyMariebadDocument(document, reply("W/" + document.etag)), /Unverified/);
    await assert.rejects(verifyMariebadDocument(document, reply(document.etag, 200)), /edition changed/);
  }
});

test("Åland monitored pages reject changed, hidden and cross-venue evidence without altering the input", () => {
  for (const facility of seed.facilities) {
    for (const rule of amenityPages("ax", facility)) {
      const page = { ...rule, verifyProof: true };
      const section = structuredClone(facility.sections[0]);
      const evidence = [...Object.values(page.proof), ...page.checks ?? []].join(" ");
      const head = "<title>" + page.title + "</title>" + (page.heading ? "<h1>" + page.heading + "</h1>" : "");
      const apply = body => applyAmenityPage(page, section, head + "<main>" + body + "</main>", now.toISOString());
      assert.throws(() => apply("<div hidden>" + evidence + "</div>"));
      assert.throws(() => apply("Other venue"));
      assert.deepEqual(section, facility.sections[0]);
      apply(evidence);
      const verified = structuredClone(section);
      apply(evidence);
      assert.deepEqual(section, verified);
      section.id = "ax-other";
      assert.throws(() => apply(evidence));
    }
  }
});

test("Havsvidden only renews owned booking hours through the final Åland Sunday", () => {
  const facility = structuredClone(get(seed, "havsvidden-poolhus"));
  const route = havsviddenRoute(facility, new Date("2026-12-20T21:59Z"));
  assert.equal(route.havsvidden.through, "2026-12-20");
  assert.ok(havsviddenRoute(facility, new Date("2026-12-20T22:00Z")).filtersOnly);
  assert.throws(() => confirmHavsviddenHours("Friday 15:00-20:00", "Öppettider Poolhus"));
  facility.sections[0].hours[0].week[5][0].end++;
  assert.ok(havsviddenRoute(facility, now).filtersOnly);
});

test("Åland operator replay, changed evidence, independent recovery and Mariebad document editions",
  { skip: !process.env.ALAND_OPERATOR_REPLAY }, async () => {
    const cache = new Map();
    const download = async url => {
      if (!cache.has(url)) {
        const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(16000) });
        assert.equal(response.status, 200, url);
        assert.equal(response.url, url);
        cache.set(url, await readSourceResponse(response, "html"));
      }
      return cache.get(url);
    };
    const errors = [];
    const run = (snapshot, time = now) => refreshNordicCatalogue(snapshot, { now: time, download, report: e => errors.push(e) });
    const first = await run(seed);
    assert.deepEqual(errors, []);
    const section = data => get(data, "havsvidden-poolhus").sections[0];
    assert.equal(section(first).sources.hours.checkedAt, now.toISOString());
    assert.equal(section(first).hours[0].kind, "entry");
    assert.deepEqual((await run(first)).facilities, first.facilities);
    for (const facility of first.facilities) {
      const s = facility.sections[0];
      for (const key of ["hours", "photos", "pools", "reservationOnly", "memberSwimming", "spaSource", "environment"]) {
        if (key !== "hours" || !s.hours.length) assert.deepEqual(s[key], get(seed, facility.id.slice(3)).sections[0][key]);
      }
    }
    for (const url of [section(first).website, section(first).sources.hours.url]) {
      const page = cache.get(url);
      cache.set(url, page.replace(/<main\b[^>]*>/i, "$&<p>Pool closed</p>"));
      const second = await run(first, new Date("2026-12-13T09:30:00Z"));
      assert.deepEqual(section(second), section(first));
      assert.ok(errors.some(e => e.includes(url)));
      assert.equal(get(second, "mariebad").sections[0].sources.hours.checkedAt, "2026-12-13T09:30:00.000Z");
      cache.set(url, page);
      errors.length = 0;
    }
    for (const { key, digest } of documents) {
      const url = get(seed, "mariebad").sections[0].amenities[key].source.url.split("#")[0];
      const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(16000) });
      assert.equal(response.status, 200, url);
      assert.equal(response.url, url);
      assert.equal(createHash("sha256").update(await readSourceResponse(response, "bytes")).digest("hex"), digest, url);
    }
  });
