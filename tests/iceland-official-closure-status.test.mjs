import test from "node:test";
import assert from "node:assert/strict";
import { fetchIcelandOfficialClosure, icelandOfficialClosures } from "../scripts/iceland-official-closure-status.mjs";

const [beerSpa, reykholt, hraunsnef] = icelandOfficialClosures;
const checkedAt = "2026-12-10T22:00:00Z";
const beerHtml = `<h1>Welcome to Bjórböðin</h1><div data-slice-type="body">
<p>Bjórböðin Spa is currently undergoing some exciting changes and is temporarily closed.</p></div>`;
const reykholtHtml = `<h1>Íþróttamiðstöðvar og sundlaugar</h1><div class="entryContent">
<p>Í <strong>íþróttamiðstöðinni í Reykholti</strong> má finna útisundlaug með rennibraut og heitum pottum, kalt ker, líkamsræktaraðstöðu og íþróttasal.</p>
<p><strong>Athugið að vegna framkvæmda við endurnýjun sundlaugarsvæðisins í Reykholti er sundlaugin og líkamsræktin lokuð. Íþróttahús er opið.</strong></p></div>`;

const responder = (descriptor, html, { status = 200, url = descriptor.url, age = "0", type = "text/html; charset=utf-8" } = {}) =>
  async (requested, options) => {
    assert.equal(requested, descriptor.url);
    assert.deepEqual(options.headers, { accept: "text/html" });
    assert.equal(options.redirect, "manual");
    const response = new Response(html, { status, headers: { age, "content-type": type } });
    Object.defineProperty(response, "url", { value: url });
    return response;
  };

test("Bjórböðin accepts the named public closure notice on its exact canonical landing page", async () => {
  const result = await fetchIcelandOfficialClosure(beerSpa, checkedAt, responder(beerSpa, beerHtml, { status: 401 }));
  assert.deepEqual(result.status, { url: beerSpa.url, checkedAt });
  assert.equal(result.closure.url, beerSpa.url);
  assert.equal(result.closure.ongoing, true);
  assert.match(result.closure.text, /lokuð tímabundið/u);
  assert.equal(result.closure.to, undefined);
});

test("Reykholt's current municipal notice closes the pool and gym, not the sports hall", async () => {
  const result = await fetchIcelandOfficialClosure(reykholt, checkedAt, responder(reykholt, reykholtHtml));
  assert.deepEqual(result.status, { url: reykholt.url, checkedAt });
  assert.deepEqual(result.closure.unavailableAmenities, ["gym"]);
  assert.match(result.closure.text, /Íþróttahúsið er opið/u);
  assert.equal(result.closure.ongoing, true);
});

test("Hraunsnef uses the bathing card and keeps the same winter across New Year's Day", async () => {
  const html = '<div><h2>🍽️ Veitingastaður</h2>Desember &amp; janúar Lokað</div>' +
    '<div><h2>🛁 Náttúruböð</h2> <p>Desember &amp; janúar</p> <p>Lokað</p></div>';
  const december = await fetchIcelandOfficialClosure(hraunsnef, checkedAt, responder(hraunsnef, html));
  const january = await fetchIcelandOfficialClosure(hraunsnef, "2027-01-01T00:01:00Z", responder(hraunsnef, html));
  assert.deepEqual(december.closure, january.closure);
  assert.equal(december.closure.from, "2026-12-01");
  assert.equal(december.closure.to, "2027-01-31");
  const openBaths = html.replace("<p>Lokað</p>", "<p>Opið</p>");
  await assert.rejects(() => fetchIcelandOfficialClosure(hraunsnef, checkedAt, responder(hraunsnef, openBaths)), /bathing closure row changed/u);
  await assert.rejects(() => fetchIcelandOfficialClosure(hraunsnef, checkedAt, responder(hraunsnef, html + '<aside role="alert"><p>Náttúruböðin eru opin 27. desember 2026, kl. 12–17.</p></aside>')), /Competing visible/u);
});

test("wrong identity, HTTP failure, stale cache, and changed wording do not return a replacement", async () => {
  for (const [descriptor, html, options] of [
    [beerSpa, beerHtml, { status: 401, url: beerSpa.url + "en/" }],
    [beerSpa, beerHtml, { status: 401, url: "https://bjorbodin.is/" }],
    [beerSpa, "<h1>Unauthorized</h1>", { status: 401 }],
    [beerSpa, beerHtml, { status: 403 }],
    [beerSpa, beerHtml, { status: 401, age: "10800" }],
    [beerSpa, beerHtml.replace("temporarily closed.", "temporarily closed. Reopens tomorrow."), { status: 401 }],
    [reykholt, reykholtHtml.replaceAll("Reykholti", "Laugarvatni"), {}],
    [reykholt, reykholtHtml.replace("líkamsræktin lokuð", "líkamsræktin opin"), {}],
    [reykholt, reykholtHtml, { status: 401 }],
  ]) await assert.rejects(fetchIcelandOfficialClosure(descriptor, checkedAt, responder(descriptor, html, options)));
  await assert.rejects(fetchIcelandOfficialClosure({ ...beerSpa, url: beerSpa.url + "en/" }, checkedAt,
    () => assert.fail("unknown source must not fetch")));
});

test("Iceland publisher confirms closures while retaining prior schedules and isolates failed checks", async () => {
  const { readFile } = await import("node:fs/promises");
  const { refreshNordicCatalogue } = await import("../scripts/prepare-nordic-catalogue.mjs");
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  snapshot.facilities = snapshot.facilities.filter(facility => [beerSpa.id, reykholt.id].includes(facility.id));
  const section = (catalogue, id) => catalogue.facilities.find(facility => facility.id === id).sections[0];
  const beer = section(snapshot, beerSpa.id);
  beer.visit.notes.push("Spa facilities available.", "Preserve unrelated note.");
  const output = await refreshNordicCatalogue(snapshot, { now: new Date(checkedAt), report: () => {},
    fetchImpl: async (url, options) => url === beerSpa.url
      ? responder(beerSpa, beerHtml, { status: 401 })(url, options)
      : responder(reykholt, reykholtHtml)(url, options) });
  assert.equal(section(output, beerSpa.id).closure.ongoing, true);
  assert.equal(section(output, beerSpa.id).sources.status.checkedAt, new Date(checkedAt).toISOString());
  assert.deepEqual(section(output, beerSpa.id).hours, beer.hours);
  assert.deepEqual(section(output, beerSpa.id).sources.hours, beer.sources.hours);
  assert.equal(section(output, beerSpa.id).visit.notes.includes("Spa facilities available."), false);
  assert.equal(section(output, beerSpa.id).visit.notes.includes("Preserve unrelated note."), true);
  assert.deepEqual(section(output, reykholt.id).closure.unavailableAmenities, ["gym"]);
  const failed = await refreshNordicCatalogue(output, { now: new Date("2026-12-11T00:00:00Z"),
    report: () => {}, fetchImpl: async () => { throw new Error("offline"); } });
  assert.deepEqual(failed, output);
  const olderCache = await refreshNordicCatalogue(output, { now: new Date("2026-12-10T22:01:00Z"),
    report: () => {}, fetchImpl: async (url, options) => url === beerSpa.url
      ? responder(beerSpa, beerHtml, { status: 401, age: "120" })(url, options)
      : responder(reykholt, reykholtHtml, { age: "120" })(url, options) });
  assert.deepEqual(olderCache, output);
});

test("Iceland reviewed contact updates only its evidenced field and preserves hours and other contact details", async () => {
  const { readFile } = await import("node:fs/promises");
  const { refreshNordicCatalogue } = await import("../scripts/prepare-nordic-catalogue.mjs");
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  snapshot.facilities = snapshot.facilities.filter(facility => facility.id === "is-sundlaugin-i-grimsey");
  const seed = structuredClone(snapshot);
  const old = snapshot.facilities[0].sections[0];
  const review = seed.facilities[0].sections[0];
  delete old.sources.contact;
  old.contact = { phone: "467 3155", email: "legacy@example.org" };
  review.sources.contact.checkedAt = checkedAt;
  review.contact.email = "unverified@example.org";
  review.contact.emailSource = "https://example.org/";
  const options = { reviewedSeed: seed, canStartSource: () => false, report: () => {} };
  const output = await refreshNordicCatalogue(snapshot, { ...options, now: new Date(checkedAt) });
  assert.equal(output.facilities[0].sections[0].contact.phone, "461 3155");
  assert.equal(output.facilities[0].sections[0].contact.email, "legacy@example.org");
  assert.deepEqual(output.facilities[0].sections[0].hours, old.hours);
  assert.deepEqual(await refreshNordicCatalogue(snapshot, { ...options, now: new Date("2026-12-10T21:59:59Z") }), snapshot);
});

test("a cached Iceland closure keeps the evidence age instead of restarting freshness", async () => {
  const result = await fetchIcelandOfficialClosure(beerSpa, checkedAt,
    responder(beerSpa, beerHtml, { status: 401, age: "10799" }));
  assert.equal(result.status.checkedAt, "2026-12-10T19:00:01.000Z");
  await assert.rejects(fetchIcelandOfficialClosure(beerSpa, checkedAt,
    responder(beerSpa, beerHtml, { status: 401, age: "1.5" })));
});
