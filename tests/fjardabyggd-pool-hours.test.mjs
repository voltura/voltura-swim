import assert from "node:assert/strict";
import test from "node:test";
import { publicHoursFor } from "../src/availability.ts";
import { parseFjardabyggdPool, fjardabyggdVenuesForRefresh } from "../scripts/fjardabyggd-pool-hours.mjs";

const source = { url: "https://fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar", checkedAt: "2026-12-08T10:00:00Z" };

const table = (winterLabel, winter, summerLabel, summer, header = true) => `
<table>
${header ? "<tr><th>Opnun</th><th>Mánudagur</th><th>Þriðjudagur</th><th>Miðvikudagur</th><th>Fimmtudagur</th><th>Föstudagur</th><th>Laugardagur</th><th>Sunnudagur</th></tr>" : ""}
<tr><td>${winterLabel}</td>${winter.map(cell => `<td>${cell}</td>`).join("")}</tr>
<tr><td>${summerLabel}</td>${summer.map(cell => `<td>${cell}</td>`).join("")}</tr>
</table>`;

// Raw-HTML page shape, fetched 2026-12-09 (curl): each pool is a
// section.accordion (label + description <p> + timetable in
// div.wrap > div.tableWrapper) inside div.accordionContainer; the gym
// price table follows outside the accordion.
const section = (label, desc, tableHtml) => `
<section class="accordion v1">
<label>${label}</label>
<div><p>${desc}</p><div class="wrap"><div class="tableWrapper">${tableHtml}</div></div></div>
</section>`;

// Captured winter/summer rows, 2026-12-08 (fresh crawl) — values verified
// cell by cell against the raw HTML.
const page = `<main>
<h1>Sundlaugar</h1>
<div class="accordionContainer">
${section("Stefánslaug Neskaupstað á Norðfirði", "Útilaug, pottar, gufubað.",
  table("Vetur 01.09.-31.05", ["07:00-20:00", "07:00-20:00", "07:00-20:00", "07:00-20:00", "07:00-18:00", "11:00-18:00", "13:00-18:00"], "Sumar 01.06.-31.08", ["07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "10:00-18:00", "10:00-18:00"]))}
${section("Sundlaug Eskifjarðar", "Góð útilaug með heitum pottum.",
  table("Vetur 01.09.-31.05", ["07:00-20:00", "07:00-20:00", "07:00-20:00", "07:00-20:00", "07:00-18:00", "11:00-16:00", "11:00-16:00"], "Sumar 01.06.-31.08", ["07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "10:00-18:00", "10:00-18:00"]))}
${section("Sundlaug Fáskrúðsfjarðar", "Innilaug með heitum útipotti.",
  table("Vetur 01.09.-14.05", ["16:00-19:00", "16:00-20:00", "16:00-19:00", "16:00-19:00", "16:00-20:00", "Lokað", "Lokað"], "Sumar 15.05.-31.08", ["Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað"]))}
${section("Sundlaug Stöðvarfjarðar", "Lítil útilaug og heitur pottur. Opin á sumrin.",
  table("Vetur 01.09.-14.05", ["Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað"], "Sumar 15.05.-31.08", ["10:00-19:00", "10:00-19:00", "10:00-19:00", "10:00-19:00", "10:00-19:00", "13:00-17:00", "13:00-17:00"], false))}
${section("Sundlaug Breiðdals", "Lítil útilaug og heitur pottur.",
  table("Vetur 01.09.-14.05", ["Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað", "Lokað"], "Sumar 01.06.-15.09", ["14:00-20:00", "14:00-20:00", "14:00-20:00", "14:00-20:00", "14:00-20:00", "13:00-17:00", "13:00-17:00"]))}
</div>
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

test("Only Stöðvarfjörður’s explicit winter closure settles the six holiday dates", () => {
  for (const { slug } of fjardabyggdVenuesForRefresh()) {
    const { hours, exceptions } = parseFjardabyggdPool(page, source, slug);
    const section = { hours, exceptions, holidays: [] };
    assert.deepEqual(exceptions.map(x => x.from), ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]);
    for (const { from } of exceptions) {
      assert.deepEqual(publicHoursFor(section, hours[0], from), slug === "stodvarfjordur" ? [] : null);
    }
  }
  for (const revisedPage of [
    page.replace("Opin á sumrin.", "Sérstök opnun um jól."),
    page.replace("Opin á sumrin.", "Opin á sumrin. Opið 24. desember kl. 12–14."),
    page.replace("Opin á sumrin.", "Opin á veturna."),
    page.replace("</main>", '<aside role="alert"><h3>Sundlaug Stöðvarfjarðar</h3><p>Opið 24. desember 10–12.</p></aside></main>'),
    page.replace("</main>", "<h3>Jólin á Stöðvarfirði</h3><div><p>Sundlaugin opnar kl. 10.</p></div></main>"),
    ...["h4", "p"].map(tag => page.replace("</main>",
      `<article><h3>Sundlaug Stöðvarfjarðar</h3><${tag}>24. desember</${tag}><p>Opið frá 10:00 til 12:00.</p></article></main>`)),
    page.replace(/(<label>Sundlaug Stöðvarfjarðar<\/label>[\s\S]*?<td>Vetur 01\.09\.-14\.05<\/td>)<td>Lokað<\/td>/u, "$1<td>10:00-19:00</td>"),
  ]) {
    const revised = parseFjardabyggdPool(revisedPage, source, "stodvarfjordur");
    assert.ok(revised.exceptions.every(x => x.unconfirmed));
  }
  const siblingNotice = page.replace("</main>", "<h3>Sundlaugin á Breiðdal</h3><p>Opið 24. desember 10–12.</p></main>");
  const hidden = page.replace("</main>", '<aside hidden><h3>Sundlaug Stöðvarfjarðar</h3><p>Opið 24. desember 10–12.</p></aside></main>');
  for (const updated of [siblingNotice, hidden]) {
    const revised = parseFjardabyggdPool(updated, source, "stodvarfjordur");
    assert.ok(revised.exceptions.every(x => Array.isArray(x.intervals) && x.intervals.length === 0));
  }
});
