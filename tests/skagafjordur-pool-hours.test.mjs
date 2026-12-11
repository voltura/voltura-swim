import assert from "node:assert/strict";
import test from "node:test";
import { parseSkagafjordurPool, skagafjordurVenuesForRefresh } from "../scripts/skagafjordur-pool-hours.mjs";

const source = { url: "https://skagafjordur.is/moya/page/opnunartimar", checkedAt: "2026-12-08T10:00:00Z" };

// Raw-HTML page shape, fetched 2026-12-09 (curl): the pools sit in an
// accordion <section> labelled <p>Sundlaugar</p>; pool headings are h5
// except Hofsós (<p><strong>); seasons are h6; hour lines are one per
// day in <p>s. A nav "Sundlaugar" link and the waste-station section
// follow, to lock in the scoping.
const pool = (heading, winterLabel, winter, summerLabel, summer) => `
${heading.startsWith("Sundlaugin á Hofsósi") ? `<p><strong>${heading}</strong></p>` : `<h5>${heading}</h5>`}
<h6>${summerLabel}</h6>
${summer.map(line => `<p>${line}</p>`).join("\n")}
<h6>${winterLabel}</h6>
${winter.map(line => `<p>${line}</p>`).join("\n")}`;

const page = `<html><body>
<nav><ul><li><a href="/is"><span>Sundlaugar</span></a></li></ul></nav>
<main>
<h1>Opnunartímar</h1>
<section class="accordion">
<p>Sundlaugar</p>
${pool("Sundlaug Sauðárkróks", "Vetraropnun 24. ágúst - 30. maí",
  ["Mánudaga-fimmtudaga kl. 06:50–20:30", "Föstudaga kl. 06:50 – 20:00", "Laugardaga kl. 10:00 – 16:00", "Sunnudaga kl. 10:00 – 16:00"],
  "Sumaropnun 1. júní - 23. ágúst",
  ["Mánudaga - föstudaga kl. 06:50 - 21:00", "Laugardaga - sunnudaga kl. 10:00 - 18:00"])}
${pool("Sundlaugin á Hofsósi", "Vetraropnun 28. september - 30.maí",
  ["Mánudaga - föstudaga kl. 07:00 - 13:00 og 17:00 - 20:00", "Laugardaga kl. 11:00 - 16:00", "Sunnudaga kl. 11:00 - 16:00"],
  "Sumaropnun 1. júní - 23. ágúst",
  ["Mánudaga - föstudaga kl. 07:00 - 20:00", "Laugardaga - sunnudaga kl. 10:00 - 20:00"])}
${pool("Sundlaugin í Varmahlíð", "Vetraropnun 24. ágúst - 30. maí",
  ["Mánudaga - föstudaga kl. 08:00 - 21:00", "Laugardaga kl. 10:00 – 16:00", "Sunnudaga kl. 10:00 – 16:00"],
  "Sumaropnun 1. júní - 23. ágúst",
  ["Mánudaga - föstudaga kl. 12:00 - 21:00", "Laugardaga - sunnudaga kl. 10:00 - 18:00"])}
${pool("Sundlaugin Sólgörðum í Fljótum", "Vetraropnun 24. ágúst - 31.maí",
  ["Mánudaga LOKAÐ", "Þriðjudaga kl. 17:00 - 19:00", "Miðvikudaga LOKAÐ", "Fimmtudaga LOKAÐ", "Föstudaga kl. 19:30 - 22:00", "Laugardaga kl. 13:00 – 17:00", "Sunnudaga LOKAÐ"],
  "Sumaropnun 1. júní - 23. ágúst",
  ["Mánudaga LOKAÐ", "Þriðjudagur - föstudagur kl. 15:00 - 21:00", "Laugardagur - sunnudagur kl. 12:00 - 17:00"])}
<h6>Sorpmóttökustöðvar</h6>
<h6>Opnunartímar Flokku, Borgarteig 12 Sauðárkróki:</h6>
<p>Mánudaga til föstudaga Kl. 10 - 18</p>
<p>Sunnudaga Kl. 12 - 15</p>
<h6>Héraðsbókasafn Skagfirðinga</h6>
<p>Alla virka daga kl. 11 - 18</p>
</section>
</main>
</body></html>`;

const I = (start, end) => [{ start, end }];

test("Skagafjörður: all four pools parse with captured winter weeks", () => {
  assert.deepEqual(parseSkagafjordurPool(page, source, "saudarkrokur").hours[0].week,
    [I(410, 1230), I(410, 1230), I(410, 1230), I(410, 1230), I(410, 1200), I(600, 960), I(600, 960)]);
  assert.deepEqual(parseSkagafjordurPool(page, source, "hofsos").hours[0].week,
    [[{ start: 420, end: 780 }, { start: 1020, end: 1200 }], [{ start: 420, end: 780 }, { start: 1020, end: 1200 }],
     [{ start: 420, end: 780 }, { start: 1020, end: 1200 }], [{ start: 420, end: 780 }, { start: 1020, end: 1200 }],
     [{ start: 420, end: 780 }, { start: 1020, end: 1200 }], I(660, 960), I(660, 960)]);
  assert.deepEqual(parseSkagafjordurPool(page, source, "varmahlid").hours[0].week,
    [I(480, 1260), I(480, 1260), I(480, 1260), I(480, 1260), I(480, 1260), I(600, 960), I(600, 960)]);
  assert.deepEqual(parseSkagafjordurPool(page, source, "solgardar").hours[0].week,
    [[], I(1020, 1140), [], [], I(1170, 1320), I(780, 1020), []]);
  assert.ok(parseSkagafjordurPool(page, source, "saudarkrokur").exceptions.every(exception => exception.unconfirmed === true));
});

test("Skagafjörður: throws on a missing winter season and a wrong season label", () => {
  const noWinter = page.replace("Vetraropnun 24. ágúst - 30. maí", "Haustopnun 24. ágúst - 30. maí");
  assert.throws(() => parseSkagafjordurPool(noWinter, source, "saudarkrokur"), /Missing/);
  const wrongLabel = page.replace("Vetraropnun 28. september - 30.maí", "Vetraropnun 21. september - 30.maí");
  assert.throws(() => parseSkagafjordurPool(wrongLabel, source, "hofsos"), /Unexpected.*season label/);
  assert.throws(() => parseSkagafjordurPool(page, source, "sundlaug-akureyrar"), /Unknown/);
});

test("Skagafjörður: refresh descriptors cover 4 pools on one URL", () => {
  assert.equal(skagafjordurVenuesForRefresh().length, 4);
});

test("Skagafjörður: published seasons remain separate and Sauðárkrókur is facility-only", () => {
  const june = { ...source, checkedAt: "2027-06-02T10:00:00Z" };
  const [winter, summer] = parseSkagafjordurPool(page, june, "saudarkrokur").hours;
  assert.equal(winter.validTo, "2027-05-30");
  assert.equal(summer.validFrom, "2027-06-01");
  assert.equal(summer.validTo, "2027-08-23");
  assert.deepEqual(summer.week[5], I(600, 1080));
  assert.equal(winter.facilityOnly, true);
  assert.equal(summer.facilityOnly, true);
  const [, varmaSummer] = parseSkagafjordurPool(page, june, "varmahlid").hours;
  assert.deepEqual(varmaSummer.week[0], I(720, 1260));
  assert.throws(() => parseSkagafjordurPool(page, { ...june, checkedAt: "2027-08-24T00:00:00Z" }, "varmahlid"), /next season/u);
  const changedSummer = page.replace("Sumaropnun 1. júní - 23. ágúst", "Sumaropnun 1. júní - 30. ágúst");
  assert.throws(() => parseSkagafjordurPool(changedSummer, source, "saudarkrokur"), /Unexpected Icelandic season label/u);
});

test("municipal hall timetable does not verify exact-date Planner entry",()=>{
  for (const slug of ["saudarkrokur","hofsos","varmahlid"]) {
    const { hours }=parseSkagafjordurPool(page,source,slug);
    const entries=hours.filter(x=>x.kind==="entry");
    assert.equal(entries.length,2,slug);
    assert.ok(entries.every(e=>e.week.every(window=>window===null)),slug);
    assert.ok(hours.some(x=>x.kind==="swim"&&x.week.some(w=>w?.length)),slug);
  }
});
