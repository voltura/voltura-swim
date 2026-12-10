import test from "node:test";
import assert from "node:assert/strict";
import { fetchIcelandOfficialClosure, icelandOfficialClosures } from "../scripts/iceland-official-closure-status.mjs";

const [beerSpa, reykholt] = icelandOfficialClosures;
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
