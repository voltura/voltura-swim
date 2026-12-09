import assert from "node:assert/strict";
import test from "node:test";
import {
  gapfillRound5Venues, lyngbyPoolUrl, parseLyngbyClosureReopening,
  refreshDanishGapfillRound5Status,
} from "../scripts/danish-gapfill-round5-pool-hours.mjs";

const source = { url: "https://example.test/dk", checkedAt: "2026-12-09T17:00:00Z" };
const staleSource = { url: "https://example.test/dk", checkedAt: "2027-02-01T10:00:00Z" };

// Fixture contains ONLY what the research actually captured: the
// operator hours page's "Lukkedage 2026/2027" line and the body closure
// sentence, verbatim from the raw HTML fetched via curl 2026-12-09.
// Nothing is invented. The extended 1–13 Dec hours are deliberately
// NOT in the fixture — they expire on 13 Dec and are not asserted.

const lyngbyHtml = `<main><h1>Åbningstider i Lyngby Svømmehal</h1><h2>Særlige åbningstider og lukkedage</h2><p>Lukkedage 2026/2027 - svømmehallen lukker den 14. december 2026 grundet tagrenovering. Svømmehallen forventes at åbne 1. september 2027.</p><p>Lyngby Svømmehal lukker den 14. december 2026 pga. tagrenovering</p><p>Lyngby Svømmehal skal have nyt tag, da det nuværende tag er over 50 år gammelt og trænger til udskiftning. Kommunen har afsat midler til projektet, og arbejdet er planlagt til at begynde i december 2026.</p></main>`;

test("URL helper maps the round-5 venue", () => {
  assert.equal(lyngbyPoolUrl("dk-lyngby-svoemmehal"), "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal");
  assert.equal(lyngbyPoolUrl("dk-helsingoer-svoemmearena"), undefined);
  assert.equal(gapfillRound5Venues.length, 1);
});

test("Lyngby parser returns closed with the 1 Sep 2027 expected reopening and no hours", () => {
  const { status } = parseLyngbyClosureReopening(lyngbyHtml, source, "dk-lyngby-svoemmehal");
  assert.equal(status.id, "dk-lyngby-svoemmehal");
  assert.equal(status.state, "closed");
  assert.equal(status.closedFrom, "2026-12-14");
  assert.equal(status.expectedReopening, "2027-09-01");
  assert.match(status.hours, /unknown/u);
  assert.match(status.reason, /1 Sep 2027/u);
  assert.match(status.notes[0], /NOT proof/u);
  assert.equal(status.sources[0].url, "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal");
});

test("Lyngby parser throws if the closure or the reopening date changes", () => {
  const slipped = lyngbyHtml.replace("1. september 2027", "1. oktober 2027");
  assert.throws(() => parseLyngbyClosureReopening(slipped, source, "dk-lyngby-svoemmehal"), /reopening date changed/u);
  const withdrawn = lyngbyHtml.replace("Svømmehallen forventes at åbne 1. september 2027.", "Genåbningsdatoen er endnu ikke fastlagt.");
  assert.throws(() => parseLyngbyClosureReopening(withdrawn, source, "dk-lyngby-svoemmehal"), /reopening date changed/u);
  const closureMoved = lyngbyHtml.replaceAll("14. december 2026", "20. december 2026");
  assert.throws(() => parseLyngbyClosureReopening(closureMoved, source, "dk-lyngby-svoemmehal"), /closure notice changed/u);
  const wrongPage = `<main><h1>Lyngby Idrætsby</h1><p>lukker den 14. december 2026</p><p>forventes at åbne 1. september 2027</p></main>`;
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
    now: new Date("2026-12-09T18:00:00Z"),
    report: () => {},
  });
  assert.equal(refreshed, 1);
  assert.equal(failures.size, 0);
  assert.equal(updated.get("dk-lyngby-svoemmehal").status.state, "closed");
  assert.equal(updated.get("dk-lyngby-svoemmehal").status.expectedReopening, "2027-09-01");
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
    now: new Date("2026-12-09T18:00:00Z"),
    report: () => {},
  });
  assert.equal(updated.size, 0);
  assert.equal(failures.size, 1);
  assert.equal(merged.get("dk-lyngby-svoemmehal"), prior.get("dk-lyngby-svoemmehal"));
  assert.equal(merged.get("dk-lyngby-svoemmehal").status.state, "closed");
});
