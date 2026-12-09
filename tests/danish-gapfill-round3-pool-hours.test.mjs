import assert from "node:assert/strict";
import test from "node:test";
import {
  erritsoeTempUrls, gapfillRound3Venues, helsingoerPoolUrl,
  parseErritsoeTempConflict, parseHelsingoerClosure,
  refreshDanishGapfillRound3Status,
} from "../scripts/danish-gapfill-round3-pool-hours.mjs";

const source = { url: "https://example.test/dk", checkedAt: "2026-12-08T17:00:00Z" };
const staleSource = { url: "https://example.test/dk", checkedAt: "2027-02-01T10:00:00Z" };

// Fixtures contain ONLY what the research actually captured
// (2026-12-08/09 rendered page text). Nothing is invented: the
// Erritsø temps and the Helsingør
// ventilation notice are verbatim from the operator pages.

const erritsoeMainHtml = `<main><h1>Svømmehal</h1><ul><li>Bassin: 10 x 25 meter, med 5 svømmebaner.</li><li>Vanddybde fra 0,9 til 3,9 meter.</li><li>Vandtemperatur 27,5C. Lufttemperatur 29,5C.</li><li>Saunaer i såvel dame- som herreomklædningsrum.</li><li>Godkendt til 150 personer.</li></ul></main>`;

const erritsoeGenereltHtml = `<main><h1>Svømmehal – Generelt - EIC</h1><ul><li>Bassin: 10 x 25 meter, med 5 svømmebaner.</li><li>Vanddybde fra 0,9 til 3,9 meter.</li><li>Vandtemperatur 26,5 C. Lufttemperatur 29C.</li><li>Saunaer i såvel dame- som herreomklædningsrum.</li><li>Godkendt til 150 personer.</li></ul></main>`;

const helsingoerHtml = `<main><h1>Sjove Svømmeoplevelser for Hele Familien hos Helsingør Svømmehal</h1><h2>Helsingør Svømmearena</h2><h3>DRIFTSINFORMATION</h3><p>Kære gæster</p><p>Svømmearenaen har desværre lukket på grund af udfordringer med ventilationen. Vi melder ud, når der er klarhed om dato for genåbning. Tak for jeres tålmodighed og forståelse under lukningen.</p><p>Alle periodekort forlænges automatisk med det antal dage, svømmearenaen har været lukket. Forlængelsen sker ved genåbningen.</p></main>`;

test("URL helpers map the round-3 venues", () => {
  assert.deepEqual(erritsoeTempUrls("dk-erritsoe-idraetscenter"), ["https://eic.dk/svoemmehal-2/", "https://eic.dk/svoemmehal-generelt/"]);
  assert.equal(helsingoerPoolUrl("dk-helsingoer-svoemmearena"), "https://helsingor.halbooking.dk/newlook/default.asp?pid=02");
  assert.equal(gapfillRound3Venues.length, 2);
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

test("Both parsers throw once the edition window has passed", () => {
  assert.throws(() => parseErritsoeTempConflict([erritsoeMainHtml, erritsoeGenereltHtml], staleSource, "dk-erritsoe-idraetscenter"), /needs review for the next edition/u);
  assert.throws(() => parseHelsingoerClosure(helsingoerHtml, staleSource, "dk-helsingoer-svoemmearena"), /needs review for the next edition/u);
});

test("Runner refreshes both statuses from stubbed downloads", async () => {
  const byUrl = new Map([
    ["https://eic.dk/svoemmehal-2/", erritsoeMainHtml],
    ["https://eic.dk/svoemmehal-generelt/", erritsoeGenereltHtml],
    ["https://helsingor.halbooking.dk/newlook/default.asp?pid=02", helsingoerHtml],
  ]);
  const download = async url => byUrl.get(url);
  const { updated, merged, failures, refreshed } = await refreshDanishGapfillRound3Status({
    download,
    now: new Date("2026-12-08T18:00:00Z"),
    report: () => {},
  });
  assert.equal(refreshed, 2);
  assert.equal(failures.size, 0);
  assert.equal(updated.get("dk-erritsoe-idraetscenter").status.state, "conflict");
  assert.equal(updated.get("dk-helsingoer-svoemmearena").status.state, "closed");
  assert.equal(merged.size, 2);
});

test("Runner keeps prior sections on a venue failure and still returns the refreshed venue", async () => {
  const byUrl = new Map([
    ["https://eic.dk/svoemmehal-2/", erritsoeMainHtml],
    ["https://eic.dk/svoemmehal-generelt/", erritsoeGenereltHtml],
  ]);
  const download = async url => {
    if (!byUrl.has(url)) throw new Error("HTTP 403 for https://helsingor.halbooking.dk/newlook/default.asp?pid=02");
    return byUrl.get(url);
  };
  const prior = new Map([
    ["dk-helsingoer-svoemmearena", { status: { id: "dk-helsingoer-svoemmearena", state: "closed" } }],
  ]);
  // No percentage threshold: Erritsø refreshes (1 of 2) and Helsingør
  // keeps its prior section — the runner returns instead of throwing.
  const { updated, merged, failures } = await refreshDanishGapfillRound3Status({
    download,
    prior,
    now: new Date("2026-12-08T18:00:00Z"),
    report: () => {},
  });
  assert.equal(updated.size, 1);
  assert.equal(updated.get("dk-erritsoe-idraetscenter").status.state, "conflict");
  assert.equal(failures.size, 1);
  assert.equal(merged.get("dk-helsingoer-svoemmearena"), prior.get("dk-helsingoer-svoemmearena"));
  assert.equal(merged.get("dk-helsingoer-svoemmearena").status.state, "closed");
});
