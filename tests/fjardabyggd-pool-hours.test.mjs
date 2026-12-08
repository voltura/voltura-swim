import assert from "node:assert/strict";
import test from "node:test";
import { parseFjardabyggdPool, fjardabyggdVenuesForRefresh } from "../scripts/fjardabyggd-pool-hours.mjs";

const source = { url: "https://fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar", checkedAt: "2026-12-08T10:00:00Z" };

const table = (winterLabel, winter, summerLabel, summer, header = true) => `
<table>
${header ? "<tr><th>Opnun</th><th>Mánudagur</th><th>Þriðjudagur</th><th>Miðvikudagur</th><th>Fimmtudagur</th><th>Föstudagur</th><th>Laugardagur</th><th>Sunnudagur</th></tr>" : ""}
<tr><td>${winterLabel}</td>${winter.map(cell => `<td>${cell}</td>`).join("")}</tr>
<tr><td>${summerLabel}</td>${summer.map(cell => `<td>${cell}</td>`).join("")}</tr>
</table>`;

// Captured winter/summer rows, 2026-12-08 (fresh crawl).
const page = `<main>
<h2>Stefánslaug Neskaupstað á Norðfirði</h2>
${table("Vetur 01.09.-31.05", ["07:00-20:00", "07:00-20:00", "07:00-20:00", "07:00-20:00", "07:00-18:00", "11:00-18:00", "13:00-18:00"], "Sumar 01.06.-31.08", ["07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "10:00-18:00", "10:00-18:00"])}
<h2>Sundlaug Eskifjarðar</h2>
${table("Vetur 01.09.-31.05", ["07:00-20:00", "07:00-20:00", "07:00-20:00", "07:00-20:00", "07:00-18:00", "11:00-16:00", "11:00-16:00"], "Sumar 01.06.-31.08", ["07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "10:00-18:00", "10:00-18:00"])}
<h2>Sundlaug Fáskrúðsfjarðar</h2>
${table("Vetur 01.09.-14.05", ["16:00-19:00", "16:00-20:00", "16:00-19:00", "16:00-19:00", "16:00-20:00", "Lokað", "Lokað"], "Sumar 15.05.-31.08", ["Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað"])}
<h2>Sundlaug Stöðvarfjarðar</h2>
${table("Vetur 01.09.-14.05", ["Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað"], "Sumar 15.05.-31.08", ["10:00-19:00", "10:00-19:00", "10:00-19:00", "10:00-19:00", "10:00-19:00", "13:00-17:00", "13:00-17:00"], false)}
<h2>Sundlaug Breiðdals</h2>
${table("Vetur 01.09.-14.05", ["Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað"], "Sumar 01.06.-15.09", ["14:00-20:00", "14:00-20:00", "14:00-20:00", "14:00-20:00", "14:00-20:00", "13:00-17:00", "13:00-17:00"])}
<h2>Líkamsræktarstöðvar</h2>
<table><tr><th>Gjaldskrá</th><th>Verð</th></tr><tr><td>Árskort</td><td>25.000 kr.</td></tr></table>
</main>`;

const I = (start, end) => [{ start, end }];

test("Fjarðabyggð: all five pools parse with captured winter weeks", () => {
  const nordfjordur = parseFjardabyggdPool(page, source, "stefanslaug-nordfjordur");
  assert.deepEqual(nordfjordur.hours[0].week, [I(420, 1200), I(420, 1200), I(420, 1200), I(420, 1200), I(420, 1080), I(660, 1080), I(780, 1080)]);
  assert.equal(nordfjordur.hours[0].validFrom, "2026-12-08");
  assert.equal(nordfjordur.hours[0].validTo, "2027-01-31");
  assert.ok(nordfjordur.exceptions.every(exception => exception.unconfirmed === true));
  assert.equal(nordfjordur.exceptions.length, 6);

  assert.deepEqual(parseFjardabyggdPool(page, source, "eskifjordur").hours[0].week,
    [I(420, 1200), I(420, 1200), I(420, 1200), I(420, 1200), I(420, 1080), I(660, 960), I(660, 960)]);
  assert.deepEqual(parseFjardabyggdPool(page, source, "faskrudsfjordur").hours[0].week,
    [I(960, 1140), I(960, 1200), I(960, 1140), I(960, 1140), I(960, 1200), [], []]);
  // Summer-only pools: winter week is all closed.
  assert.deepEqual(parseFjardabyggdPool(page, source, "stodvarfjordur").hours[0].week, [[], [], [], [], [], [], []]);
  assert.deepEqual(parseFjardabyggdPool(page, source, "breiddalur").hours[0].week, [[], [], [], [], [], [], []]);
});

test("Fjarðabyggð: refresh descriptors cover 5 pools on one URL", () => {
  const venues = fjardabyggdVenuesForRefresh();
  assert.equal(venues.length, 5);
  assert.ok(venues.every(venue => venue.url === "https://fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar"));
});

test("Fjarðabyggð: a changed winter time is read faithfully; missing rows and wrong labels throw", () => {
  const changed = page.replace("07:00-20:00", "07:00-19:00");
  const parsed = parseFjardabyggdPool(changed, source, "stefanslaug-nordfjordur");
  assert.deepEqual(parsed.hours[0].week[0], [{ start: 420, end: 1140 }]);
  const noWinter = page.replace("Vetur 01.09.-31.05", "Haust 01.09.-31.05");
  assert.throws(() => parseFjardabyggdPool(noWinter, source, "stefanslaug-nordfjordur"), /Missing/);
  const wrongLabel = page.replace("Vetur 01.09.-31.05", "Vetur 02.09.-31.05");
  assert.throws(() => parseFjardabyggdPool(wrongLabel, source, "stefanslaug-nordfjordur"), /Unexpected.*season label/);
  assert.throws(() => parseFjardabyggdPool(page, source, "sundlaug-akureyrar"), /Unknown/);
  assert.throws(() => parseFjardabyggdPool(page, { ...source, checkedAt: "2027-02-01T00:00:00Z" }, "eskifjordur"), /next edition/);
});
