import { availability } from "../src/availability.ts";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  saniFaniPoolUrl, parseSaniFaniPool,
  kinnulaR4PoolUrl, parseKinnulaR4Pool,
  rautalampiR4PoolUrl, parseRautalampiR4Pool,
} from "../scripts/finnish-pool-hours-r4.mjs";
import { finnishRound4PoolIds } from "../scripts/finnish-pool-hours-r4-registry.mjs";

const source = { url: "https://example.test/fi", checkedAt: "2026-12-08T17:00:00Z" };
const findException = (exceptions, day, kind) => exceptions.find(item => item.from === day && item.kind === kind);

// Fixtures reproduce the lines captured from the live raw HTML 2026-12-09
// (see ~/workspace/voltura-swim-work/raw-html-validation-2026-12-09/).
const saniFaniHtml = `<main>
<p>Ma-Pe 14-20</p>
<p>La 10-20</p>
<p>Su 10-18</p>
<p>Aamu-uinti Ke 7-9</p>
<p>Arkipyhinä</p>
<p>Vappu, Helatorstai, Itsenäisyyspäivä, Loppiainen</p>
<p>klo 10.00–18.00</p>
<p>ei aamu-uinteja</p>
<p>Joulun ajan ja alkuvuoden aukioloajat:</p>
<p>Ke 23.12.2026</p><p>klo 14-20, ei aamu-uintia</p>
<p>To 24.12.2026</p><p>klo 10-14</p>
<p>25.-31.12.2026</p><p>klo 10-20, ei aamu-uintia</p>
<p>Pe 1.1.2027</p><p>klo 10-18</p>
<p>2.- 5.1.2027</p><p>ma-pe klo 14-20</p><p>la klo 10-20</p><p>su klo 10-18</p>
<p>Loppiainen ke 6.1.2027</p><p>klo 10-18</p><p>ei aamu-uintia</p>
<p>7.-10.1.2027</p><p>to-pe klo 14-20</p><p>la klo 10-20</p><p>su klo 10-18</p>
<p>11.-17.1.2027 VAIN UIMAHALLI AVOINNA</p>
<p>ma-pe klo 14-20</p><p>la-su klo 10-18</p><p>ei aamu-uintia</p>
<p>18.1.-1.2.2027 KYLPYLÄ-UIMAHALLIN TÄYSSULKU</p>
<p>2.2.2027 alkaen uimahalli avoinna</p>
<p>Sisäänpääsy allasosastolle päättyy 1 tunti ennen sulkemisaikaa. Uintiaika päättyy 15 minuuttia ennen sulkemisaikaa.</p></main>`;

// Kinnula fixture uses the LONG weekday names the live page actually
// carries ("Tiistai klo 18.00-20.00 ..."), unlike the short forms the
// round-3 fixture used.
const kinnulaHtml = `<main>
<p>Tiistai klo 18.00-20.00 (kansalaisopisto klo 14.00 -17.30)</p>
<p>Keskiviikko klo 15.30-20.00</p>
<p>Torstai 15.30-20.00</p>
<p>Perjantai klo 15.30-20.00</p>
<p>Parillisina viikkoina (Vko 44, 46, 48, 50): Lauantai 10.00-18.00</p>
<p>JOULUN JA VUODENVAIHTEEN AUKIOLOAJAT:</p>
<p>Maanantai 21.12.2026 14.00-20.00, Tiistai 22.12.2026 14.00-20.00, Lauantai 26.12.2026 10.00-18.00, Maanantai 28.12.2026 14.00-20.00, Tiistai 29.12.2026 14.00-20.00, Keskiviikko 30.12.2026 14.00-20.00</p></main>`;

const rautalampiHtml = `<main>
<img src="https://www.rautalampi.fi/wp-content/uploads/2026/08/Uimahallin-aukioloajat-26-27-730x1031.jpg">
<p>Poikkeusaukioloista ilmoitetaan erikseen. Juhlapyhinä uimahalli on suljettu.</p>
<p>Uimahalli on joulutauolla 23.12.2026-3.1.2027, jolloin uimahalli on kiinni.</p>
<p>MAANANTAI klo 17-20.30 yleinen vuoro</p>
<p>TIISTAI klo 16-17.30 eläkeläiset ja klo 17.30-20 vesijuoksu ja kuntouinti</p>
<p>KESKIVIIKKO klo 17-20.30 yleinen vuoro</p>
<p>TORSTAI klo 16-18.25 kansalaisopiston vesijumpat</p>
<p>PERJANTAI klo 17-20.30 yleinen vuoro</p>
<p>Huom. uimahallin allasosasto suljetaan 30 min ennen sulkemisaikaa ja uimahallilta on poistuttava sulkeutumisaikaan mennessä.</p></main>`;

test("URL helpers map the three round-4 venues", () => {
  assert.equal(saniFaniPoolUrl("fi-kylpyla-sanifani"), "https://sanifani.fi/");
  assert.equal(kinnulaR4PoolUrl("fi-uimahalli-heikinhalli"), "https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/aukioloajat.html");
  assert.equal(rautalampiR4PoolUrl("fi-rautalammin-uimahalli"), "https://www.rautalampi.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/");
  assert.equal(saniFaniPoolUrl("fi-ikaalisten-kylpyla"), undefined);
  assert.deepEqual(finnishRound4PoolIds, [
    "fi-kylpyla-sanifani",
    "fi-uimahalli-heikinhalli",
    "fi-rautalammin-uimahalli",
  ]);
});

test("SaniFani applies -15 min swim / -60 min entry and the Christmas list", () => {
  const { hours: [swim, entry], exceptions } = parseSaniFaniPool(saniFaniHtml, source, "fi-kylpyla-sanifani");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1185 }]);
  assert.deepEqual(swim.week[2], [{ start: 420, end: 525 }, { start: 840, end: 1185 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1185 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 1065 }]);
  assert.deepEqual(entry.week[0], [{ start: 840, end: 1140 }]);
  assert.deepEqual(entry.week[2], [{ start: 420, end: 480 }, { start: 840, end: 1140 }]);
  assert.deepEqual(entry.week[5], [{ start: 600, end: 1140 }]);
  assert.deepEqual(entry.week[6], [{ start: 600, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 840, end: 1185 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 840, end: 1140 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, [{ start: 600, end: 825 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "entry").intervals, [{ start: 600, end: 780 }]);
  for (const day of ["2026-12-25", "2026-12-27", "2026-12-31"]) {
    assert.deepEqual(findException(exceptions, day, "swim").intervals, [{ start: 600, end: 1185 }], day);
    assert.deepEqual(findException(exceptions, day, "entry").intervals, [{ start: 600, end: 1140 }], day);
  }
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, [{ start: 600, end: 1065 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 600, end: 1065 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "entry").intervals, [{ start: 600, end: 1020 }]);
  // 11–17.1 pool-only: no morning swim (Wed 13.1) and Saturday 16.1 is 10–18.
  assert.deepEqual(findException(exceptions, "2027-01-13", "swim").intervals, [{ start: 840, end: 1185 }]);
  assert.deepEqual(findException(exceptions, "2027-01-13", "entry").intervals, [{ start: 840, end: 1140 }]);
  assert.deepEqual(findException(exceptions, "2027-01-16", "swim").intervals, [{ start: 600, end: 1065 }]);
  assert.deepEqual(findException(exceptions, "2027-01-16", "entry").intervals, [{ start: 600, end: 1020 }]);
  // Full closure 18.1–1.2: dated records cover 18–31.1 (window ends 31.1).
  for (const day of ["2027-01-18", "2027-01-25", "2027-01-31"]) {
    assert.deepEqual(findException(exceptions, day, "swim").intervals, [], day);
    assert.deepEqual(findException(exceptions, day, "entry").intervals, [], day);
  }
  assert.equal(exceptions.some(item => item.from === "2027-02-01"), false);
  // 2–5.1 run the normal week: no dated records.
  assert.equal(exceptions.some(item => item.from === "2027-01-02"), false);
  assert.equal(exceptions.some(item => item.from === "2027-01-05"), false);
  assert.equal(exceptions.length, 54);
});

test("SaniFani throws when the Christmas list changes", () => {
  assert.throws(() => parseSaniFaniPool(saniFaniHtml.replace("18.1.-1.2.2027 KYLPYLÄ-UIMAHALLIN TÄYSSULKU", "18.1.-1.2.2027 suljettu"), source, "fi-kylpyla-sanifani"), /SaniFani 18.1-1.2 closure/);
  assert.throws(() => parseSaniFaniPool(saniFaniHtml.replace("15 minuuttia ennen", "30 minuuttia ennen"), source, "fi-kylpyla-sanifani"), /SaniFani swim exit rule/);
});

test("Kinnula round 4 re-opens the even Saturdays 12.12, 16.1 and 30.1", () => {
  const { hours: [swim], exceptions } = parseKinnulaR4Pool(kinnulaHtml, source, "fi-uimahalli-heikinhalli");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 1080, end: 1200 }]);
  assert.deepEqual(swim.week[2], [{ start: 930, end: 1200 }]);
  assert.deepEqual(swim.week[4], [{ start: 930, end: 1200 }]);
  assert.deepEqual(swim.week[5], []);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(findException(exceptions, "2026-12-12", "swim").intervals, [{ start: 600, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-21", "swim").intervals, [{ start: 840, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 600, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-30", "swim").intervals, [{ start: 840, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2027-01-16", "swim").intervals, [{ start: 600, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2027-01-30", "swim").intervals, [{ start: 600, end: 1080 }]);
  // 9.1 and 23.1 are odd weeks (1 and 3): correctly closed, no records.
  assert.equal(exceptions.some(item => item.from === "2027-01-09"), false);
  assert.equal(exceptions.some(item => item.from === "2027-01-23"), false);
  // 2.1 is week 53 (odd): correctly closed, no record.
  assert.equal(exceptions.some(item => item.from === "2027-01-02"), false);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-01", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
  assert.equal(exceptions.length, 15);
});

test("Kinnula round 4 throws when the even-week rule changes", () => {
  assert.throws(() => parseKinnulaR4Pool(kinnulaHtml.replace("(Vko 44, 46, 48, 50)", "(Vko 44, 46, 48)"), source, "fi-uimahalli-heikinhalli"), /Kinnula even-week rule/);
});

test("Rautalampi round 4 closes 6.1 by the season poster's holiday rule", () => {
  const { hours: [swim], exceptions } = parseRautalampiR4Pool(rautalampiHtml, source, "fi-rautalammin-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 1020, end: 1200 }]);
  assert.deepEqual(swim.week[1], [{ start: 1050, end: 1170 }]);
  assert.deepEqual(swim.week[2], [{ start: 1020, end: 1200 }]);
  assert.deepEqual(swim.week[3], []);
  assert.deepEqual(swim.week[4], [{ start: 1020, end: 1200 }]);
  assert.deepEqual(swim.week[5], []);
  for (const day of ["2026-12-23", "2026-12-25", "2026-12-31", "2027-01-01", "2027-01-03"]) {
    assert.deepEqual(findException(exceptions, day, "swim").intervals, [], day);
  }
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
});

test("Rautalampi dated records match the poster transcription fixture", () => {
  const text = readFileSync(new URL("./fixtures/rautalampi-poster-2026-27.txt", import.meta.url), "utf8");
  assert.match(text, /Juhlapyhinä uimahalli on suljettu\./);
  assert.match(text, /Koulutie 16, 77700 Rautalampi/);
  assert.match(text, /AUKIOLOAJAT 1\.9\.26-16\.4\.27/);
  const { exceptions } = parseRautalampiR4Pool(rautalampiHtml, source, "fi-rautalammin-uimahalli");
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
});

test("Rautalampi round 4 throws when the season poster is replaced", () => {
  assert.throws(() => parseRautalampiR4Pool(rautalampiHtml.replace("Uimahallin-aukioloajat-26-27", "Uimahallin-aukioloajat-27-28"), source, "fi-rautalammin-uimahalli"), /season poster changed/);
});

test("Kinnula's verified hours retire only the superseded open-ended closure", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const id = "fi-uimahalli-heikinhalli";
  snapshot.facilities = snapshot.facilities.filter(facility => facility.id === id);
  // Seed no longer carries the superseded closure (removed 2026-12-12,
  // worker-i); inject the exact retired record to exercise retirement.
  const oldClosure = { text: "Uimahalli on kunnan mukaan suljettu toistaiseksi.",
    url: "https://www.kinnula.fi/hyvinvointi-liikunta-ja-sote-palvelut/liikuntapalvelut/uimahalli.html" };
  snapshot.facilities[0].sections[0].closure = oldClosure;
  const now = new Date("2026-12-10T12:00:00Z");
  const options = { now, report: () => {}, fetchImpl: async url => {
    assert.equal(url, kinnulaR4PoolUrl(id));
    return new Response(kinnulaHtml.replace("<main>", `<main><p>UIMAHALLI POIKKEUKSELLISESTI AVOINNA
      TORSTAINA 10.12.2026 KLO 18.00-20.00 (Kansalaisopisto 14.00-17.30)</p>`));
  } };
  const failed = await refreshNordicCatalogue(snapshot, { ...options, fetchImpl: async () => new Response(null, {status: 404}) });
  assert.deepEqual(failed.facilities[0].sections[0].closure, oldClosure);
  const { facilities: [facility] } = await refreshNordicCatalogue(snapshot, options);
  assert.equal(facility.sections[0].closure, undefined);
  const at = (date, minute) => availability(facility, now, true, undefined, {date, minute}).kind;
  assert.notEqual(at("2026-12-10", 16 * 60), "open");
  assert.equal(at("2026-12-10", 19 * 60), "open");
  assert.equal(at("2026-12-26", 12 * 60), "open");
  snapshot.facilities[0].sections[0].closure = { ...oldClosure, from: "2026-12-26", to: "2026-12-26" };
  const { facilities: [withNewClosure] } = await refreshNordicCatalogue(snapshot, options);
  assert.deepEqual(withNewClosure.sections[0].closure, snapshot.facilities[0].sections[0].closure);
});

test("Kinnula accepts its dated Christmas rows with the new time abbreviation and rejects a different interval", () => {
  const updated = kinnulaHtml.replace(/, (?=[A-Z][a-z]+ \d\d\.12)/gu,"</p><p>").replaceAll(".12.2026 ", ".12.2026 klo. ");
  const id = "fi-uimahalli-heikinhalli";
  assert.deepEqual(parseKinnulaR4Pool(updated,source,id),parseKinnulaR4Pool(kinnulaHtml,source,id));
  assert.throws(()=>parseKinnulaR4Pool(updated.replace("30.12.2026 klo. 14","30.12.2026 klo. 15"),source,id));
});
