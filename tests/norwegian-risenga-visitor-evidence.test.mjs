import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fetchRisengaVisitorEvidence, risengaHallUrl, risengaEvidenceId } from "../scripts/norwegian-risenga-visitor-evidence.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const assets = "/contentassets/3f0113860d264d25a1697e0282657f3b/timeplaner/";
const warm = assets + "ris_vvb_h26_u52-53_1208.pdf";
const lap = assets + "ris_25m_h26_u52-53_1208.pdf";
const hall = `<main><h1>Risenga svømmehall</h1><a href="${warm}">Varmtvann</a><a href="${lap}">25 meter</a></main>`;
const now = new Date("2026-12-11T22:40:00Z");
const at = now.toISOString();

test("Risenga fails closed on moved timetable pointers, changed PDFs and expired edition", async () => {
  await assert.rejects(() => fetchRisengaVisitorEvidence(at, async url => {
    assert.equal(url, risengaHallUrl);
    return new Response(hall.replace(lap, "/old-season.pdf"));
  }), /no longer links both/u);
  for (const [response, expected] of [
    [() => new Response("%PDF-reissued", { headers: { "content-type": "application/pdf" } }), /changed/u],
    [() => new Response(null, { status: 404 }), /unavailable/u],
    [() => new Response("%PDF-reissued", { headers: { "content-type": "text/html" } }), /unavailable/u],
  ]) {
    await assert.rejects(() => fetchRisengaVisitorEvidence(at, async url =>
      url === risengaHallUrl ? new Response(hall) : response()), expected);
  }
  await assert.rejects(() => fetchRisengaVisitorEvidence("2027-01-03T23:00:00Z", async () =>
    assert.fail("Fetched an expired PDF edition")), /outside its reviewed edition/u);
});

test("Risenga PDF failure preserves visitor details without blocking the independent hall timetable", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  snapshot.facilities = snapshot.facilities.filter(venue => venue.id === risengaEvidenceId);
  const old = snapshot.facilities[0].sections[0];
  old.visit.notes.push("Last verified visitor fact");
  old.sources.visit = { url: risengaHallUrl, checkedAt: "2026-12-09T12:00:00Z" };
  const fixture = name => readFile(new URL("./fixtures/asker-public-hours/"+name+".html",import.meta.url),"utf8");
  const christmas = await fixture("holiday");
  const regular = (await fixture("risenga")).replace("</main>",hall.replace(/<\/?main>|<h1>.*?<\/h1>/gu,"")+"</main>");
  const logged = [];
  const updated = await refreshNordicCatalogue(snapshot, { now, report: message => logged.push(message), fetchImpl: async url => {
    if (url === risengaHallUrl) return new Response(regular);
    if (url.endsWith(".pdf")) return new Response(null, { status: 404 });
    assert.match(url, /avvikende-apningstider-askerbadene/u);
    return new Response(christmas);
  } });
  const result = updated.facilities[0].sections[0];
  assert.deepEqual(result.visit, old.visit);
  assert.deepEqual(result.sources.visit, old.sources.visit);
  assert.equal(result.sources.hours.checkedAt, at);
  assert.equal(result.exceptions.length, 12);
  assert.equal(result.exceptions.some(value => value.from >= "2027-01-02"), false);
  assert.equal(result.hours.length, 2);
  assert.equal(result.hours[0].poolName, undefined);
  assert.deepEqual(result.pools, old.pools);
  assert.equal(logged.filter(line=>line.includes("Risenga visitor timetable")).length, 1);
  assert.ok(logged.some(line=>line.includes("Risenga reviewed basin timetable unavailable")));
});
