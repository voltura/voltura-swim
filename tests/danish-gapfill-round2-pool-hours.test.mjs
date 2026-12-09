import assert from "node:assert/strict";
import test from "node:test";
import {
  aarhusPoolUrl, fladsaaPoolUrl, gapfillRound2Venues, parseAarhusPoolNext,
  parseFladsaaPool, parseSoroPool, refreshDanishGapfillRound2Pools, soroPoolUrl,
} from "../scripts/danish-gapfill-round2-pool-hours.mjs";

const source = { url: "https://example.test/dk", checkedAt: "2026-12-08T17:00:00Z" };
const christmasSource = { url: "https://example.test/dk", checkedAt: "2026-12-22T10:00:00Z" };
const preChristmasSource = { url: "https://example.test/dk", checkedAt: "2026-12-10T10:00:00Z" };

// Fixtures contain ONLY what the research actually captured
// (2026-12-08/09 rendered page text and poster image URLs). Nothing
// is invented: the Fladså hours are pinned by poster URL, not by
// text the page never contained.

const soroHtml = `<main><h1>Offentlig Åben – Sorø Helsebad</h1><p>Vi har offentlig åben en gang om ugen:</p><p>Onsdag mellem kl. 18-20</p><h2>Priser</h2><p>– HUSK KONTANT BETALING!</p><p>Voksen 60,00 kr</p><p>Børn under 12 år 45,00 kr</p><p>Baby+voksen. 85,00 kr</p></main>`;

const fladsaaHtml = `<main><p>Fladså Hallen - tlf. 26731410</p><p>Fladså Svømmehal - åbningstider</p><img src="https://fladsaahallen.dk/uf/110000_119999/111949/64ca6b2c27041c07258946fa661216f6.png" alt="Fladså Svømmehal - åbningstider"><img src="https://fladsaahallen.dk/uf/110000_119999/111949/daeee7a91a2d2d360198703c00ae8062.png" alt="Juleåbningstider"><p>Aqua Fitness 40 kr. pr. gang Kun Tirsdage - kl. 17.00 - 17.45</p></main>`;

const fladsaaNoChristmasHtml = `<main><p>Fladså Hallen - tlf. 26731410</p><p>Fladså Svømmehal - åbningstider</p><img src="https://fladsaahallen.dk/uf/110000_119999/111949/64ca6b2c27041c07258946fa661216f6.png" alt="Fladså Svømmehal - åbningstider"><p>Aqua Fitness 40 kr. pr. gang Kun Tirsdage - kl. 17.00 - 17.45</p></main>`;

const aarhusHtml = `<main><p>Alle børn og unge ml. 8 og 14 år skal have et svømmepas for at komme alene i svømmehallen.</p><p>Aarhus Svømmestadion er for svømmere, da man skal kunne svømme 50 m. uden hjælpemidler for at benytte bassinerne.</p><p>Billetsalget lukker 45 min. før lukketid. Vi kalder dig op af bassinerne 20 min., inden vi lukker. Du skal forlade vådområderne 15 min. før lukketid.</p><h2>Åbningstider</h2><p>Ændringer:</p><ul><li>7. december er der kortbaner</li><li>16., 17. og 18. samt 21. december åbner svømmehallen først kl. 15.00</li><li>10. januar er svømmehallen lukket pga. Midt Øst Cup</li><li>15. og 16. januar er bassinet der omlagt til kortbaner pga. AGF klubmesterskaber.</li></ul><h3>Normale åbningstider</h3><p>Mandag-fredag kl. 07.00-14.00 + 15.00-21.00</p><p>Lørdag kl. 08.00-17.00</p><p>Søndag kl. 09.00-17.00</p><h4>Juleåbningstider</h4><ul><li>23. december kl. 9-17</li><li>24.-26. december LUKKET</li><li>27.-30. december kl. 9-17</li><li>31. december LUKKET</li><li>1. januar LUKKET</li></ul><h3>Antal offentlige svømmebaner</h3><p>Svømmebassinet er 50 meter langt. Mandag samt torsdag-søndag svømmes der i bassinet fulde længde (langbane) mens bassinet er delt i to tirsdag og onsdag og dermed svømmes der på 25m (kortbane).</p></main>`;

test("URL helpers map the round-2 venues", () => {
  assert.equal(soroPoolUrl("dk-soro-svoemmehal"), "https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/");
  assert.equal(fladsaaPoolUrl("dk-fladsaa-svoemmehal"), "https://fladsaahallen.dk/");
  assert.equal(aarhusPoolUrl("dk-aarhus-svoemmestadion"), "https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider");
  assert.equal(soroPoolUrl("dk-fladsaa-svoemmehal"), undefined);
  assert.equal(gapfillRound2Venues.length, 3);
});

test("Sorø parser returns Wednesday 18:00–20:00 only, all other days closed", () => {
  const { hours: [swim], exceptions } = parseSoroPool(soroHtml, source, "dk-soro-svoemmehal");
  assert.equal(swim.kind, "swim");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], []);
  assert.deepEqual(swim.week[2], [{ start: 1080, end: 1200 }]);
  assert.deepEqual(swim.week[3], []);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(exceptions, []);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
});

test("Sorø parser throws if the public day moves or the once-a-week sentence disappears", () => {
  const thursday = soroHtml.replace("Onsdag mellem kl. 18-20", "Torsdag mellem kl. 18-20");
  assert.throws(() => parseSoroPool(thursday, source, "dk-soro-svoemmehal"), /day\/time needs review/u);
  const noSentence = soroHtml.replace("<p>Vi har offentlig åben en gang om ugen:</p>", "");
  assert.throws(() => parseSoroPool(noSentence, source, "dk-soro-svoemmehal"), /public-opening sentence needs review/u);
  assert.throws(() => parseSoroPool(soroHtml, source, "dk-fladsaa-svoemmehal"), /Not a Sorø pool/u);
});

test("Fladså parser returns the poster week and the dated Christmas exceptions", () => {
  const { hours: [swim], exceptions } = parseFladsaaPool(fladsaaHtml, source, "dk-fladsaa-svoemmehal");
  assert.equal(swim.kind, "swim");
  assert.deepEqual(swim.week[0], [{ start: 390, end: 480 }, { start: 690, end: 750 }]);
  assert.deepEqual(swim.week[1], [{ start: 390, end: 480 }, { start: 660, end: 1020 }]);
  assert.deepEqual(swim.week[2], [{ start: 390, end: 480 }, { start: 660, end: 780 }]);
  assert.deepEqual(swim.week[3], [{ start: 390, end: 480 }, { start: 660, end: 840 }]);
  assert.deepEqual(swim.week[4], [{ start: 390, end: 480 }, { start: 660, end: 1140 }]);
  assert.deepEqual(swim.week[5], [{ start: 360, end: 420 }, { start: 660, end: 960 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 840 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
  const byDate = new Map(exceptions.map(e => [e.from, e.intervals]));
  assert.equal(exceptions.length, 14);
  assert.deepEqual(byDate.get("2026-12-21"), [{ start: 540, end: 780 }]);
  assert.deepEqual(byDate.get("2026-12-24"), [{ start: 540, end: 720 }]);
  assert.deepEqual(byDate.get("2026-12-25"), []);
  assert.deepEqual(byDate.get("2026-12-26"), []);
  assert.deepEqual(byDate.get("2026-12-30"), [{ start: 540, end: 780 }]);
  assert.deepEqual(byDate.get("2026-12-31"), []);
  assert.deepEqual(byDate.get("2027-01-01"), []);
  assert.deepEqual(byDate.get("2027-01-03"), [{ start: 540, end: 780 }]);
});

test("Fladså parser throws if the regular-hours poster is replaced, and if the Christmas poster vanishes during Christmas week", () => {
  const replacedPoster = fladsaaHtml.replace("64ca6b2c27041c07258946fa661216f6.png", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.png");
  assert.throws(() => parseFladsaaPool(replacedPoster, source, "dk-fladsaa-svoemmehal"), /hours poster changed/u);
  assert.throws(() => parseFladsaaPool(fladsaaNoChristmasHtml, christmasSource, "dk-fladsaa-svoemmehal"), /Christmas poster missing/u);
});

// The live Fladså page serves the poster <img src>s as relative
// paths (raw HTML fetched 2026-12-09); the parser resolves them
// against the page URL before pinning.
test("Fladså parser accepts the relative poster paths from the live page", () => {
  const relativeHtml = fladsaaHtml
    .replaceAll("https://fladsaahallen.dk/uf/110000_119999/111949/64ca6b2c27041c07258946fa661216f6.png", "/uf/110000_119999/111949/64ca6b2c27041c07258946fa661216f6.png")
    .replaceAll("https://fladsaahallen.dk/uf/110000_119999/111949/daeee7a91a2d2d360198703c00ae8062.png", "/uf/110000_119999/111949/daeee7a91a2d2d360198703c00ae8062.png");
  const { hours: [swim], exceptions } = parseFladsaaPool(relativeHtml, source, "dk-fladsaa-svoemmehal");
  assert.deepEqual(swim.week[0], [{ start: 390, end: 480 }, { start: 690, end: 750 }]);
  assert.equal(exceptions.length, 14);
});

test("Fladså parser returns no Christmas exceptions outside the Christmas window when the poster is gone", () => {
  const { exceptions } = parseFladsaaPool(fladsaaNoChristmasHtml, preChristmasSource, "dk-fladsaa-svoemmehal");
  assert.deepEqual(exceptions, []);
});

test("Aarhus next-edition parser returns entry + Kortbane/Langbane groups to 2027-01-16", () => {
  const { hours, exceptions } = parseAarhusPoolNext(aarhusHtml, source, "dk-aarhus-svoemmestadion");
  assert.equal(hours.length, 3);
  const [entry, kortbane, langbane] = hours;
  assert.equal(entry.kind, "entry");
  assert.equal(entry.label, "Sidste indgang");
  assert.deepEqual(entry.week[0], [{ start: 420, end: 795 }, { start: 900, end: 1215 }]);
  assert.deepEqual(entry.week[5], [{ start: 480, end: 975 }]);
  assert.deepEqual(entry.week[6], [{ start: 540, end: 975 }]);
  assert.equal(entry.validFrom, "2026-12-08");
  assert.equal(entry.validTo, "2027-01-16");
  assert.equal(kortbane.poolLength, 25);
  assert.deepEqual(kortbane.week[1], [{ start: 420, end: 820 }, { start: 900, end: 1240 }]);
  assert.deepEqual(kortbane.week[0], []);
  assert.deepEqual(kortbane.week[5], []);
  assert.equal(langbane.poolLength, 50);
  assert.deepEqual(langbane.week[0], [{ start: 420, end: 820 }, { start: 900, end: 1240 }]);
  assert.deepEqual(langbane.week[1], []);
  assert.deepEqual(langbane.week[5], [{ start: 480, end: 1000 }]);
  assert.deepEqual(langbane.week[6], [{ start: 540, end: 1000 }]);
  const find = (from, kind, label) => exceptions.find(e => e.from === from && e.kind === kind && (label === undefined || e.label === label));
  // 7 Dec short course (Mon): Kortbane instead of Langbane.
  assert.deepEqual(find("2026-12-07", "swim", "Kortbane 25 m").intervals, [{ start: 420, end: 820 }, { start: 900, end: 1240 }]);
  assert.deepEqual(find("2026-12-07", "swim", "Langbane 50 m").intervals, []);
  // 16 Dec (Wed) late opening: entry + Kortbane from 15:00.
  assert.deepEqual(find("2026-12-16", "entry").intervals, [{ start: 900, end: 1215 }]);
  assert.deepEqual(find("2026-12-16", "swim", "Kortbane 25 m").intervals, [{ start: 900, end: 1240 }]);
  // 21 Dec (Mon) late opening: entry + Langbane from 15:00.
  assert.deepEqual(find("2026-12-21", "swim", "Langbane 50 m").intervals, [{ start: 900, end: 1240 }]);
  // Christmas: 23 Dec 09:00–17:00 (Wed = Kortbane), 25 Dec closed (Fri = Langbane).
  assert.deepEqual(find("2026-12-23", "entry").intervals, [{ start: 540, end: 975 }]);
  assert.deepEqual(find("2026-12-23", "swim", "Kortbane 25 m").intervals, [{ start: 540, end: 1000 }]);
  assert.deepEqual(find("2026-12-25", "entry").intervals, []);
  assert.deepEqual(find("2026-12-25", "swim", "Langbane 50 m").intervals, []);
  assert.deepEqual(find("2026-12-27", "swim", "Langbane 50 m").intervals, [{ start: 540, end: 1000 }]);
  // 10 Jan 2027 closed (Sat).
  assert.deepEqual(find("2027-01-10", "entry").intervals, []);
  assert.deepEqual(find("2027-01-10", "swim", "Langbane 50 m").intervals, []);
  // 15–16 Jan short course.
  assert.deepEqual(find("2027-01-15", "swim", "Kortbane 25 m").intervals, [{ start: 420, end: 820 }, { start: 900, end: 1240 }]);
  assert.deepEqual(find("2027-01-15", "swim", "Langbane 50 m").intervals, []);
  assert.deepEqual(find("2027-01-16", "swim", "Kortbane 25 m").intervals, [{ start: 480, end: 1000 }]);
  assert.deepEqual(find("2027-01-16", "swim", "Langbane 50 m").intervals, []);
  // No entry exception on short-course days (entry hours unchanged).
  assert.equal(find("2027-01-15", "entry"), undefined);
});

test("Aarhus parser throws if a changes-list line disappears and after the edition ends", () => {
  const noJanClosure = aarhusHtml.replace("<li>10. januar er svømmehallen lukket pga. Midt Øst Cup</li>", "");
  assert.throws(() => parseAarhusPoolNext(noJanClosure, source, "dk-aarhus-svoemmestadion"), /timetable changed/u);
  const noChristmas = aarhusHtml.replace("<li>24.-26. december LUKKET</li>", "");
  assert.throws(() => parseAarhusPoolNext(noChristmas, source, "dk-aarhus-svoemmestadion"), /timetable changed/u);
  const late = { ...source, checkedAt: "2027-01-17T10:00:00Z" };
  assert.throws(() => parseAarhusPoolNext(aarhusHtml, late, "dk-aarhus-svoemmestadion"), /needs review for the next edition/u);
  assert.throws(() => parseAarhusPoolNext(aarhusHtml, source, "dk-fladsaa-svoemmehal"), /Not an Aarhus/u);
});

// ------------------------------------------------------- Batch runner
const twoVenues = gapfillRound2Venues.filter(venue => ["dk-soro-svoemmehal", "dk-fladsaa-svoemmehal"].includes(venue.id));
const fixtureByUrl = new Map([
  ["https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/", soroHtml],
  ["https://fladsaahallen.dk/", fladsaaHtml],
]);
const priorSection = () => ({
  hours: [{ label: "old", kind: "swim", week: [[{ start: 0, end: 60 }]], validFrom: "2026-12-01", validTo: "2026-12-07", source: { url: "https://example.test/old", checkedAt: "2026-12-01T10:00:00Z" } }],
  exceptions: [],
  sources: { hours: { url: "https://example.test/old", checkedAt: "2026-12-01T10:00:00Z" } },
});

test("Runner: one venue's fetch failure does not stop the other venue", async () => {
  const reports = [];
  const download = async url => {
    if (url === "https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/") throw new Error("HTTP 500 for https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/");
    return fixtureByUrl.get(url);
  };
  const { updated, failures, refreshed } = await refreshDanishGapfillRound2Pools({
    venues: twoVenues, download, now: new Date("2026-12-08T18:00:00Z"),
    report: msg => reports.push(msg), baseline: 1,
  });
  assert.equal(refreshed, 1);
  assert.equal(updated.has("dk-fladsaa-svoemmehal"), true);
  assert.equal(updated.has("dk-soro-svoemmehal"), false);
  assert.equal(failures.size, 1);
  assert.match(reports[0], /dk-soro-svoemmehal · https:\/\/sld8c5a556b4aec-harnm\.wordpress\.com\/offentlig-aben\/ · HTTP 500/u);
});

test("Runner: a failed fetch leaves the prior section untouched with its old checkedAt", async () => {
  const prior = new Map([
    ["dk-soro-svoemmehal", priorSection()],
    ["dk-fladsaa-svoemmehal", priorSection()],
  ]);
  const download = async url => {
    if (url === "https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/") throw new Error("boom");
    return fixtureByUrl.get(url);
  };
  const { merged, failures } = await refreshDanishGapfillRound2Pools({
    venues: twoVenues, download, prior, now: new Date("2026-12-08T18:00:00Z"),
    report: () => {}, baseline: 1,
  });
  assert.equal(failures.size, 1);
  assert.equal(merged.get("dk-soro-svoemmehal"), prior.get("dk-soro-svoemmehal"));
  assert.equal(merged.get("dk-soro-svoemmehal").sources.hours.checkedAt, "2026-12-01T10:00:00Z");
  assert.notEqual(merged.get("dk-fladsaa-svoemmehal"), prior.get("dk-fladsaa-svoemmehal"));
  assert.equal(merged.get("dk-fladsaa-svoemmehal").sources.hours.checkedAt, "2026-12-08T18:00:00.000Z");
});

test("Runner: a bad run still returns — refreshed venues update, failed venues keep last-good hours", async () => {
  const download = async () => { throw new Error("HTTP 500"); };
  // No percentage threshold: every venue failing still returns a
  // result (nothing refreshed, failures recorded), it does not throw.
  const { updated, merged, failures } = await refreshDanishGapfillRound2Pools({
    venues: twoVenues, download, now: new Date("2026-12-08T18:00:00Z"),
    report: () => {},
  });
  assert.equal(updated.size, 0);
  assert.equal(merged.size, 0);
  assert.equal(failures.size, 2);
});
