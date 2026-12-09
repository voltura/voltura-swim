import assert from "node:assert/strict";
import test from "node:test";
import { parseFjallabyggdPool, fjallabyggdVenuesForRefresh } from "../scripts/fjallabyggd-pool-hours.mjs";

const source = { url: "https://leika.is/bod-sofn/sundlaugar/sundlaugin-siglufirdi/", checkedAt: "2026-12-08T10:00:00Z" };

// Raw-HTML page shapes (leika.is), fetched 2026-12-09 (curl): the
// winter hours are one 7-row table (day | times), with the season line
// and the "Síðast staðfest 14. nóv." confirmation line.
const table = rows => `<table>${rows.map(([day, times]) => `<tr><td>${day}</td><td>${times}</td></tr>`).join("")}</table>`;
const leikaPage = (title, rows) => `<main>
<h2>${title}</h2>
<h3>Opnunartími</h3>
<p>Opnunartími frá og með 20. ágúst 2026</p>
${table(rows)}
<p>Athugið vef laugarinnar → Opnunartími getur breyst, til dæmis á hátíðisdögum og vegna viðhalds. Síðast staðfest 14. nóv.</p>
</main>`;

const siglufjordur = leikaPage("Sundlaugin á Siglufirði", [
  ["Mánudagur", "06:30–19:45"],
  ["Þriðjudagur", "06:30–08:30, 12:00–19:45"],
  ["Miðvikudagur", "06:30–12:30, 13:30–19:45"],
  ["Fimmtudagur", "06:30–08:30, 13:30–19:45"],
  ["Föstudagur", "06:30–19:45"],
  ["Laugardagur", "14:00–18:00"],
  ["Sunnudagur", "10:00–14:00"],
]);

const olafsfjordur = leikaPage("Sundlaugin í Ólafsfirði", [
  ["Mánudagur", "06:30–08:10, 09:10–12:00, 13:00–19:45"],
  ["Þriðjudagur", "06:30–19:45"],
  ["Miðvikudagur", "06:30–09:30, 12:00–19:45"],
  ["Fimmtudagur", "06:30–19:45"],
  ["Föstudagur", "06:30–08:10, 13:10–19:45"],
  ["Laugardagur", "10:00–14:00"],
  ["Sunnudagur", "14:00–18:00"],
]);

// Raw-HTML summer-guard shape (sundlaugar.is), fetched 2026-12-09.
const summerPage = `<main>
<h2>Opnunartímar</h2>
<p>Vetraropnun.</p>
<p>Sumaropnun</p>
<ul>
<li>Mánudaga – föstudaga: 06:30 – 19:00</li>
<li>Laugar- og sunnudaga: 10:00 – 18:00</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];

test("Fjallabyggð: Siglufjörður school-swim windows", () => {
  assert.deepEqual(parseFjallabyggdPool(siglufjordur, source, "siglufjordur", summerPage).hours[0].week,
    [I(390, 1185),
     [{ start: 390, end: 510 }, { start: 720, end: 1185 }],
     [{ start: 390, end: 750 }, { start: 810, end: 1185 }],
     [{ start: 390, end: 510 }, { start: 810, end: 1185 }],
     I(390, 1185), I(840, 1080), I(600, 840)]);
  assert.ok(parseFjallabyggdPool(siglufjordur, source, "siglufjordur", summerPage).exceptions.every(exception => exception.unconfirmed === true));
});

test("Fjallabyggð: Ólafsfjörður 2026–27 table (three Monday windows)", () => {
  assert.deepEqual(parseFjallabyggdPool(olafsfjordur, source, "olafsfjordur", summerPage).hours[0].week,
    [[{ start: 390, end: 490 }, { start: 550, end: 720 }, { start: 780, end: 1185 }],
     I(390, 1185),
     [{ start: 390, end: 570 }, { start: 720, end: 1185 }],
     I(390, 1185),
     [{ start: 390, end: 490 }, { start: 790, end: 1185 }],
     I(600, 840), I(840, 1080)]);
});

test("Fjallabyggð: throws on the stale 2025–26 Ólafsfjörður Monday and without the summer guard", () => {
  const stale = olafsfjordur.replace(
    "06:30–08:10, 09:10–12:00, 13:00–19:45",
    "06:30–08:10, 13:10–19:45");
  assert.throws(() => parseFjallabyggdPool(stale, source, "olafsfjordur", summerPage), /Changed Fjallabyggð winter table row/);
  assert.throws(() => parseFjallabyggdPool(olafsfjordur, source, "olafsfjordur"), /Missing Fjallabyggð summer guard/);
  assert.throws(() => parseFjallabyggdPool(siglufjordur, source, "dalvik", summerPage), /Unknown/);
});

test("Fjallabyggð: refresh descriptors cover 2 pools, each with a summer-guard extraUrl", () => {
  const venues = fjallabyggdVenuesForRefresh();
  assert.equal(venues.length, 2);
  assert.ok(venues.every(venue => venue.extraUrl.includes("sundlaugar.is")));
});
