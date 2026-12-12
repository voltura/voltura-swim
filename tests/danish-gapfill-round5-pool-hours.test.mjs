import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";
import {
  gapfillRound5Venues, lyngbyPoolUrl, parseLyngbyClosureReopening,
  refreshDanishGapfillRound5Status,
} from "../scripts/danish-gapfill-round5-pool-hours.mjs";

const id = "dk-lyngby-svoemmehal";
const url = lyngbyPoolUrl(id);
const source = { url, checkedAt: "2026-12-11T12:00:00Z" };
const staleSource = { ...source, checkedAt: "2027-08-01T10:00:00Z" };

const lyngbyHtml = `<link rel="canonical" href="${url}"><main><h1>Åbningstider i Lyngby Svømmehal</h1>
  <div class="fact-box"><h2>Vigtig information om Lyngby Svømmehal</h2>
    <p>Vi fra i dag, torsdag den 10. december, er nødt til at lukke svømmehallen.</p>
  </div>
  <div class="accordion"><h2>Særlige åbningstider og lukkedage</h2><h3>Lukkedage 2026/2027 - svømmehallen lukker den 10. december 2026 grundet tagrenovering. Svømmehallen forventes at åbne i august 2027.</h3>
    <p>Vi fra i dag, torsdag den 10. august, er nødt til at lukke svømmehallen.</p>
  </div></main>`;

test("URL helper maps the round-5 venue", () => {
  assert.equal(lyngbyPoolUrl("dk-lyngby-svoemmehal"), "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal");
  assert.equal(lyngbyPoolUrl("dk-helsingoer-svoemmearena"), undefined);
  assert.equal(gapfillRound5Venues.length, 1);
});

test("Lyngby parser returns closed with the August 2027 reopening estimate and no hours", () => {
  const { status } = parseLyngbyClosureReopening(lyngbyHtml, source, "dk-lyngby-svoemmehal");
  assert.equal(status.id, "dk-lyngby-svoemmehal");
  assert.equal(status.state, "closed");
  assert.equal(status.closedFrom, "2026-12-10");
  assert.equal(status.expectedReopening, "2027-08");
  assert.match(status.hours, /unknown/u);
  assert.match(status.reason, /August 2027/u);
  assert.equal(status.sources[0].url, "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal");
});

test("Lyngby parser throws if the closure or the reopening estimate changes", () => {
  const slipped = lyngbyHtml.replace("i august 2027", "1. oktober 2027");
  assert.throws(() => parseLyngbyClosureReopening(slipped, source, "dk-lyngby-svoemmehal"), /reopening estimate changed/u);
  const withdrawn = lyngbyHtml.replace("Svømmehallen forventes at åbne i august 2027.", "Genåbningsdatoen er endnu ikke fastlagt.");
  assert.throws(() => parseLyngbyClosureReopening(withdrawn, source, "dk-lyngby-svoemmehal"), /reopening estimate changed/u);
  const closureMoved = lyngbyHtml.replaceAll("10. december 2026", "20. december 2026");
  assert.throws(() => parseLyngbyClosureReopening(closureMoved, source, "dk-lyngby-svoemmehal"), /closure notice changed/u);
  const wrongPage = `<main><h1>Lyngby Idrætsby</h1><p>lukker den 10. december 2026</p><p>forventes at åbne i august 2027</p></main>`;
  assert.throws(() => parseLyngbyClosureReopening(wrongPage, source, "dk-lyngby-svoemmehal"), /Missing Lyngby hours page/u);
  assert.throws(() => parseLyngbyClosureReopening(lyngbyHtml, source, "dk-helsingoer-svoemmearena"), /Not a Lyngby pool/u);
});

test("Lyngby parser throws once the edition window has passed", () => {
  assert.throws(() => parseLyngbyClosureReopening(lyngbyHtml, staleSource, "dk-lyngby-svoemmehal"), /needs review for the next edition/u);
});

test("Runner refreshes the Lyngby status from a stubbed download", async () => {
  const byUrl = new Map([
    ["https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal", lyngbyHtml],
  ]);
  const download = async url => byUrl.get(url);
  const { updated, merged, failures, refreshed } = await refreshDanishGapfillRound5Status({
    download,
    now: new Date("2026-12-11T12:00:00Z"),
    report: () => {},
  });
  assert.equal(refreshed, 1);
  assert.equal(failures.size, 0);
  assert.equal(updated.get("dk-lyngby-svoemmehal").status.state, "closed");
  assert.equal(updated.get("dk-lyngby-svoemmehal").status.expectedReopening, "2027-08");
  assert.equal(merged.size, 1);
  assert.equal(updated.get("dk-lyngby-svoemmehal").sources.status.url, "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal");
});

test("Runner keeps the prior section on a venue failure and still returns", async () => {
  const download = async () => { throw new Error("HTTP 500 for https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal"); };
  const prior = new Map([
    ["dk-lyngby-svoemmehal", { status: { id: "dk-lyngby-svoemmehal", state: "closed" } }],
  ]);
  // No percentage threshold: the only venue failing still returns a
  // result (nothing refreshed, prior kept), it does not throw.
  const { updated, merged, failures } = await refreshDanishGapfillRound5Status({
    download,
    prior,
    now: new Date("2026-12-11T12:00:00Z"),
    report: () => {},
  });
  assert.equal(updated.size, 0);
  assert.equal(failures.size, 1);
  assert.equal(merged.get("dk-lyngby-svoemmehal"), prior.get("dk-lyngby-svoemmehal"));
  assert.equal(merged.get("dk-lyngby-svoemmehal").status.state, "closed");
});

test("The Danish refresh publishes Lyngby's closure without creating reopening hours", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const venue = snapshot.facilities.find(facility => facility.id === id);
  const [original] = venue.sections;
  delete original.closure;
  delete original.sources.status;
  const now = new Date(source.checkedAt);
  const refreshed = await refreshNordicCatalogue({ ...snapshot, cardThumbnails: undefined, facilities: [venue] }, {
    now,
    fetchImpl: async requested => {
      if (requested === "https://lyngbyidraetsby.ltk.dk/svoemmehal") {
        return new Response("<title>Svømmehal</title><p>babybassin samt infrarød sauna.</p>");
      }
      assert.equal(requested, url);
      return new Response(lyngbyHtml);
    },
    report: assert.fail,
  });
  const [facility] = refreshed.facilities;
  const [section] = facility.sections;
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.closure.from, "2026-12-10");
  assert.equal(section.closure.to, "2027-07-31");
  assert.match(section.closure.text, /august 2027/u);
  assert.deepEqual(section.sources.status, { ...source, checkedAt: now.toISOString() });
  assert.deepEqual(section.hours, []);
  assert.equal(availability(facility, now, true).kind, "closed");
  assert.equal(availability(facility, now, true, [section], { date: "2027-08-01", minute: 600 }).kind, "unconfirmed");
});
