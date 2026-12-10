import assert from "node:assert/strict";
import test from "node:test";
import {
  gapfillRound4Venues, hvideSandePoolUrl, parseHvideSandePreOpening,
  parseSjoerringThursdayWatch, refreshDanishGapfillRound4Status,
  sjoerringPoolUrl,
} from "../scripts/danish-gapfill-round4-pool-hours.mjs";

const source = { url: "https://example.test/dk", checkedAt: "2026-12-08T17:00:00Z" };
const staleSource = { url: "https://example.test/dk", checkedAt: "2027-02-01T10:00:00Z" };

// Fixtures contain ONLY what the research actually captured
// (2026-12-08/09 rendered page text). Nothing is invented: the Hvide
// Sande timeline entries and the Sjørring Monday line are verbatim from
// the operator pages.

const hvideSandeHtml = `<main><h1>Haw på land - Hvide Sande Hallen</h1><p>Et nyt udendørs varmtvandsbassin, årstidernes bassin og gus-sauna – på vej til Hvide Sande Hallen</p><p>Efter flere års planlægning er vi nu klar til at tage første spadestik til en omfattende udvidelse af svømmehallen.</p><h2>maj 2026</h2><h2>Første spadestik</h2><h2>maj–december 2026</h2><h2>Byggeperiode</h2><h2>27. december 2026</h2><h2>Forventet åbning</h2><p>Den nye gus-sauna opvarmes primært med fjernvarme som grundlast, kombineret med el-ovne til ekstra opvarmning.</p></main>`;

const sjoerringHtml = `<main><h3>Svømmehal</h3><h5>8x20 m. bassin med 28,5 grader varmt vand. Sauna i direkte tilknytning til omklædningsrummene. Fine adgangsforhold for alle, også ældre og handicappede. Handicaplift i både svømmehal og omklæd-ningsrum. Handicaphold kan evt. reservere tider efter aftale.</h5><h3>Åbningstider:</h3><p><strong>Mandag: Off. svømning 17:00- 17:45 pris 20 kr. pr. gang.</strong></p><p><strong>Tirsdag: 11:00 - 12:00 Svømning for Seniorer SGF.</strong></p><p><strong>Søndag: 10:00 - 12:00 Svømning for Fodboldklubbens medlemmer.</strong></p><p><strong>Søndag: 12:00 - 14:00 Svømning for Håndboldklubbens medlemmer.</strong></p></main>`;

test("URL helpers map the round-4 venues", () => {
  assert.equal(hvideSandePoolUrl("dk-hvide-sande-svoemmehal"), "https://hvidesandehallen.dk/haw-paa-land/");
  assert.equal(sjoerringPoolUrl("dk-sjoerring-svoemmehal"), "https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal");
  assert.equal(hvideSandePoolUrl("dk-sjoerring-svoemmehal"), undefined);
  assert.equal(sjoerringPoolUrl("dk-hvide-sande-svoemmehal"), undefined);
  assert.equal(gapfillRound4Venues.length, 2);
});

test("Hvide Sande parser returns pre-opening with 27 Dec 2026 and no hours", () => {
  const { status } = parseHvideSandePreOpening(hvideSandeHtml, source, "dk-hvide-sande-svoemmehal");
  assert.equal(status.id, "dk-hvide-sande-svoemmehal");
  assert.equal(status.state, "pre-opening");
  assert.equal(status.expectedOpening, "2026-12-27");
  assert.equal(status.opened, false);
  assert.match(status.hours, /unknown/u);
  assert.match(status.reason, /27 Dec 2026/u);
  assert.equal(status.sources[0].url, "https://hvidesandehallen.dk/haw-paa-land/");
});

test("Hvide Sande parser throws if the opening date, timeline or page changes", () => {
  const slipped = hvideSandeHtml.replace("27. december 2026", "15. januar 2027");
  assert.throws(() => parseHvideSandePreOpening(slipped, source, "dk-hvide-sande-svoemmehal"), /expected-opening date changed/u);
  const opened = hvideSandeHtml.replace("Forventet åbning", "Åbnet");
  assert.throws(() => parseHvideSandePreOpening(opened, source, "dk-hvide-sande-svoemmehal"), /opening timeline changed/u);
  const wrongPage = `<main><h1>Hvide Sande Hallen</h1><p>27. december 2026</p><p>Forventet åbning</p><p>maj–december 2026</p></main>`;
  assert.throws(() => parseHvideSandePreOpening(wrongPage, source, "dk-hvide-sande-svoemmehal"), /Missing Hvide Sande Haw på land page/u);
  assert.throws(() => parseHvideSandePreOpening(hvideSandeHtml, source, "dk-sjoerring-svoemmehal"), /Not a Hvide Sande pool/u);
});

test("Sjørring watch returns Mon-only as listed with Thursday unknown", () => {
  const { status } = parseSjoerringThursdayWatch(sjoerringHtml, source, "dk-sjoerring-svoemmehal");
  assert.equal(status.id, "dk-sjoerring-svoemmehal");
  assert.equal(status.state, "watch");
  assert.equal(status.publicSwimAsListed, "Monday 17:00–17:45 only (20 kr)");
  assert.match(status.thursdayFreeSwim, /unknown/u);
  assert.match(status.reason, /known-stale/u);
  assert.equal(status.sources[0].url, "https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal");
});

test("Sjørring watch throws if Thursday hours appear or the Monday line changes", () => {
  const thursdayAppears = sjoerringHtml.replace(
    "<strong>Tirsdag: 11:00 - 12:00 Svømning for Seniorer SGF.</strong>",
    "<strong>Torsdag: 16:00 - 18:00 Fri svømning.</strong><strong>Tirsdag: 11:00 - 12:00 Svømning for Seniorer SGF.</strong>",
  );
  assert.throws(() => parseSjoerringThursdayWatch(thursdayAppears, source, "dk-sjoerring-svoemmehal"), /Thursday hours appeared/u);
  const mondayChanged = sjoerringHtml.replace("17:00- 17:45", "17:00- 18:45");
  assert.throws(() => parseSjoerringThursdayWatch(mondayChanged, source, "dk-sjoerring-svoemmehal"), /Monday public-swim line changed/u);
  const factsChanged = sjoerringHtml.replace("28,5 grader", "29,5 grader");
  assert.throws(() => parseSjoerringThursdayWatch(factsChanged, source, "dk-sjoerring-svoemmehal"), /pool-facts line changed/u);
  assert.throws(() => parseSjoerringThursdayWatch(sjoerringHtml, source, "dk-hvide-sande-svoemmehal"), /Not a Sjørring pool/u);
});

test("Both parsers throw once the edition window has passed", () => {
  assert.throws(() => parseHvideSandePreOpening(hvideSandeHtml, staleSource, "dk-hvide-sande-svoemmehal"), /needs review for the next edition/u);
  assert.throws(() => parseSjoerringThursdayWatch(sjoerringHtml, staleSource, "dk-sjoerring-svoemmehal"), /needs review for the next edition/u);
});

test("Runner refreshes both statuses from stubbed downloads", async () => {
  const byUrl = new Map([
    ["https://hvidesandehallen.dk/haw-paa-land/", hvideSandeHtml],
    ["https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal", sjoerringHtml],
  ]);
  const download = async url => byUrl.get(url);
  const { updated, merged, failures, refreshed } = await refreshDanishGapfillRound4Status({
    download,
    now: new Date("2026-12-08T18:00:00Z"),
    report: () => {},
  });
  assert.equal(refreshed, 2);
  assert.equal(failures.size, 0);
  assert.equal(updated.get("dk-hvide-sande-svoemmehal").status.state, "pre-opening");
  assert.equal(updated.get("dk-sjoerring-svoemmehal").status.state, "watch");
  assert.equal(merged.size, 2);
  assert.equal(updated.get("dk-hvide-sande-svoemmehal").sources.status.url, "https://hvidesandehallen.dk/haw-paa-land/");
});

test("Runner keeps prior sections on a venue failure and still returns the refreshed venue", async () => {
  const byUrl = new Map([
    ["https://hvidesandehallen.dk/haw-paa-land/", hvideSandeHtml],
  ]);
  const download = async url => {
    if (!byUrl.has(url)) throw new Error("HTTP 500 for https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal");
    return byUrl.get(url);
  };
  const prior = new Map([
    ["dk-sjoerring-svoemmehal", { status: { id: "dk-sjoerring-svoemmehal", state: "watch" } }],
  ]);
  // No percentage threshold: Hvide Sande refreshes (1 of 2) and
  // Sjørring keeps its prior section — the runner returns instead of
  // throwing.
  const { updated, merged, failures } = await refreshDanishGapfillRound4Status({
    download,
    prior,
    now: new Date("2026-12-08T18:00:00Z"),
    report: () => {},
  });
  assert.equal(updated.size, 1);
  assert.equal(updated.get("dk-hvide-sande-svoemmehal").status.state, "pre-opening");
  assert.equal(failures.size, 1);
  assert.equal(merged.get("dk-sjoerring-svoemmehal"), prior.get("dk-sjoerring-svoemmehal"));
  assert.equal(merged.get("dk-sjoerring-svoemmehal").status.state, "watch");
});
