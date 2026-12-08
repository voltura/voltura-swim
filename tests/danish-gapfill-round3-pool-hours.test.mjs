import assert from "node:assert/strict";
import test from "node:test";
import {
  erritsoeTempUrls, gapfillRound3Venues, helsingoerPoolUrl, lyngbyPoolUrl,
  parseErritsoeTempConflict, parseHelsingoerClosure, parseLyngbyClosure,
  refreshDanishGapfillRound3Status,
} from "../scripts/danish-gapfill-round3-pool-hours.mjs";

const source = { url: "https://example.test/dk", checkedAt: "2026-12-08T17:00:00Z" };
const staleSource = { url: "https://example.test/dk", checkedAt: "2027-02-01T10:00:00Z" };

// Fixtures contain ONLY what the research actually captured
// (2026-12-08/09 rendered page text). Nothing is invented: the
// Erritsø temps, the Lyngby closure sentence and the Helsingør
// ventilation notice are verbatim from the operator pages.

const erritsoeMainHtml = `<main><h1>Svømmehal</h1><ul><li>Bassin: 10 x 25 meter, med 5 svømmebaner.</li><li>Vanddybde fra 0,9 til 3,9 meter.</li><li>Vandtemperatur 27,5C. Lufttemperatur 29,5C.</li><li>Saunaer i såvel dame- som herreomklædningsrum.</li><li>Godkendt til 150 personer.</li></ul></main>`;

const erritsoeGenereltHtml = `<main><h1>Svømmehal – Generelt - EIC</h1><ul><li>Bassin: 10 x 25 meter, med 5 svømmebaner.</li><li>Vanddybde fra 0,9 til 3,9 meter.</li><li>Vandtemperatur 26,5 C. Lufttemperatur 29C.</li><li>Saunaer i såvel dame- som herreomklædningsrum.</li><li>Godkendt til 150 personer.</li></ul></main>`;

const lyngbyHtml = `<main><h1>Åbningstider i Lyngby Svømmehal</h1><h2>Åbningstider fra 1. - 13. december 2026</h2><p>Åbningstiden i Lyngby Svømmehal forlænges frem til og med den 13. december.</p><p>Lyngby Svømmehal lukker den 14. december 2026 pga. tagrenovering</p><p>Lyngby Svømmehal skal have nyt tag, da det nuværende tag er over 50 år gammelt og trænger til udskiftning.</p></main>`;

const helsingoerHtml = `<main><h1>Sjove Svømmeoplevelser for Hele Familien hos Helsingør Svømmehal</h1><h2>Helsingør Svømmearena</h2><h3>DRIFTSINFORMATION</h3><p>Kære gæster</p><p>Svømmearenaen har desværre lukket på grund af udfordringer med ventilationen. Vi melder ud, når der er klarhed om dato for genåbning. Tak for jeres tålmodighed og forståelse under lukningen.</p><p>Alle periodekort forlænges automatisk med det antal dage, svømmearenaen har været lukket. Forlængelsen sker ved genåbningen.</p></main>`;

test("URL helpers map the round-3 venues", () => {
  assert.deepEqual(erritsoeTempUrls("dk-erritsoe-idraetscenter"), ["https://eic.dk/svoemmehal-2/", "https://eic.dk/svoemmehal-generelt/"]);
  assert.equal(lyngbyPoolUrl("dk-lyngby-svoemmehal"), "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal");
  assert.equal(helsingoerPoolUrl("dk-helsingoer-svoemmearena"), "https://helsingor.halbooking.dk/newlook/default.asp?pid=02");
  assert.equal(lyngbyPoolUrl("dk-helsingoer-svoemmearena"), undefined);
  assert.equal(erritsoeTempUrls("dk-lyngby-svoemmehal"), undefined);
  assert.equal(gapfillRound3Venues.length, 3);
});

test("Erritsø monitor returns the conflict record with both temps", () => {
  const { status } = parseErritsoeTempConflict([erritsoeMainHtml, erritsoeGenereltHtml], source, "dk-erritsoe-idraetscenter");
  assert.equal(status.id, "dk-erritsoe-idraetscenter");
  assert.equal(status.state, "conflict");
  assert.equal(status.mainPageTempC, 27.5);
  assert.equal(status.genereltPageTempC, 26.5);
  assert.match(status.reason, /no single temp may be published/u);
  assert.equal(status.sources.length, 2);
  assert.equal(status.sources[0].url, "https://eic.dk/svoemmehal-2/");
  assert.equal(status.sources[1].url, "https://eic.dk/svoemmehal-generelt/");
});

test("Erritsø monitor throws if either temp changes, converges or a page is missing", () => {
  const fixedMain = erritsoeMainHtml.replace("27,5C", "26,5C");
  assert.throws(() => parseErritsoeTempConflict([fixedMain, erritsoeGenereltHtml], source, "dk-erritsoe-idraetscenter"), /main-page water temp changed/u);
  const fixedGenerelt = erritsoeGenereltHtml.replace("26,5 C", "27,5 C");
  assert.throws(() => parseErritsoeTempConflict([erritsoeMainHtml, fixedGenerelt], source, "dk-erritsoe-idraetscenter"), /Generelt-page water temp changed/u);
  assert.throws(() => parseErritsoeTempConflict([erritsoeMainHtml], source, "dk-erritsoe-idraetscenter"), /needs both operator pages/u);
  assert.throws(() => parseErritsoeTempConflict(erritsoeMainHtml, source, "dk-erritsoe-idraetscenter"), /needs both operator pages/u);
  assert.throws(() => parseErritsoeTempConflict([erritsoeMainHtml, erritsoeGenereltHtml], source, "dk-lyngby-svoemmehal"), /Not an Erritsø pool/u);
});

test("Lyngby parser returns closed from 14 Dec 2026 with NO reopening date", () => {
  const { status } = parseLyngbyClosure(lyngbyHtml, source, "dk-lyngby-svoemmehal");
  assert.equal(status.id, "dk-lyngby-svoemmehal");
  assert.equal(status.state, "closed");
  assert.equal(status.closedFrom, "2026-12-14");
  assert.equal(status.closedUntil, null);
  assert.match(status.reason, /Roof renovation/u);
  assert.match(status.reopening, /unknown/u);
  assert.match(status.reopening, /1 Sep 2027 NOT re-confirmed/u);
  assert.equal(status.sources[0].url, "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal");
});

test("Lyngby parser throws if the closure notice disappears or the page is wrong", () => {
  const reopened = lyngbyHtml.replace("Lyngby Svømmehal lukker den 14. december 2026 pga. tagrenovering", "Lyngby Svømmehal er åben igen");
  assert.throws(() => parseLyngbyClosure(reopened, source, "dk-lyngby-svoemmehal"), /closure notice changed/u);
  const wrongPage = `<main><h1>Something else</h1><p>Lyngby Svømmehal lukker den 14. december 2026 pga. tagrenovering</p></main>`;
  assert.throws(() => parseLyngbyClosure(wrongPage, source, "dk-lyngby-svoemmehal"), /Missing Lyngby hours page/u);
  assert.throws(() => parseLyngbyClosure(lyngbyHtml, source, "dk-helsingoer-svoemmearena"), /Not a Lyngby pool/u);
});

test("Helsingør parser returns closed with unknown reopening", () => {
  const { status } = parseHelsingoerClosure(helsingoerHtml, source, "dk-helsingoer-svoemmearena");
  assert.equal(status.id, "dk-helsingoer-svoemmearena");
  assert.equal(status.state, "closed");
  assert.equal(status.closedFrom, "2026-10-02");
  assert.equal(status.closedUntil, null);
  assert.match(status.reason, /Ventilation/u);
  assert.match(status.reopening, /unknown/u);
  assert.equal(status.sources[0].url, "https://helsingor.halbooking.dk/newlook/default.asp?pid=02");
});

test("Helsingør parser throws if the ventilation notice disappears or changes", () => {
  const reopened = helsingoerHtml.replace("Svømmearenaen har desværre lukket på grund af udfordringer med ventilationen.", "Svømmearenaen er åben igen.");
  assert.throws(() => parseHelsingoerClosure(reopened, source, "dk-helsingoer-svoemmearena"), /closure notice changed/u);
  const noDateLine = helsingoerHtml.replace("Vi melder ud, når der er klarhed om dato for genåbning.", "");
  assert.throws(() => parseHelsingoerClosure(noDateLine, source, "dk-helsingoer-svoemmearena"), /reopening notice changed/u);
  assert.throws(() => parseHelsingoerClosure(helsingoerHtml, source, "dk-lyngby-svoemmehal"), /Not a Helsingør pool/u);
});

test("All three parsers throw once the edition window has passed", () => {
  assert.throws(() => parseErritsoeTempConflict([erritsoeMainHtml, erritsoeGenereltHtml], staleSource, "dk-erritsoe-idraetscenter"), /needs review for the next edition/u);
  assert.throws(() => parseLyngbyClosure(lyngbyHtml, staleSource, "dk-lyngby-svoemmehal"), /needs review for the next edition/u);
  assert.throws(() => parseHelsingoerClosure(helsingoerHtml, staleSource, "dk-helsingoer-svoemmearena"), /needs review for the next edition/u);
});

test("Runner refreshes all three statuses from stubbed downloads", async () => {
  const byUrl = new Map([
    ["https://eic.dk/svoemmehal-2/", erritsoeMainHtml],
    ["https://eic.dk/svoemmehal-generelt/", erritsoeGenereltHtml],
    ["https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal", lyngbyHtml],
    ["https://helsingor.halbooking.dk/newlook/default.asp?pid=02", helsingoerHtml],
  ]);
  const download = async url => byUrl.get(url);
  const { updated, merged, failures, refreshed } = await refreshDanishGapfillRound3Status({
    download,
    now: new Date("2026-12-08T18:00:00Z"),
    report: () => {},
  });
  assert.equal(refreshed, 3);
  assert.equal(failures.size, 0);
  assert.equal(updated.get("dk-erritsoe-idraetscenter").status.state, "conflict");
  assert.equal(updated.get("dk-lyngby-svoemmehal").status.state, "closed");
  assert.equal(updated.get("dk-helsingoer-svoemmearena").status.state, "closed");
  assert.equal(merged.size, 3);
  assert.equal(updated.get("dk-lyngby-svoemmehal").sources.status.url, "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal");
});

test("Runner keeps prior sections on a venue failure and the coverage guard refuses to publish", async () => {
  const byUrl = new Map([
    ["https://eic.dk/svoemmehal-2/", erritsoeMainHtml],
    ["https://eic.dk/svoemmehal-generelt/", erritsoeGenereltHtml],
    ["https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal", lyngbyHtml],
  ]);
  const download = async url => {
    if (!byUrl.has(url)) throw new Error("HTTP 403 for https://helsingor.halbooking.dk/newlook/default.asp?pid=02");
    return byUrl.get(url);
  };
  const prior = new Map([
    ["dk-helsingoer-svoemmearena", { status: { id: "dk-helsingoer-svoemmearena", state: "closed" } }],
  ]);
  await assert.rejects(() => refreshDanishGapfillRound3Status({
    download,
    prior,
    now: new Date("2026-12-08T18:00:00Z"),
    report: () => {},
    baseline: 3,
  }), /Nordic refresh verified opening hours for only 2 venues/u);
  assert.equal(prior.get("dk-helsingoer-svoemmearena").status.state, "closed");
});
