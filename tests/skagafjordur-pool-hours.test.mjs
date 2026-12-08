import assert from "node:assert/strict";
import test from "node:test";
import { parseSkagafjordurPool, skagafjordurVenuesForRefresh } from "../scripts/skagafjordur-pool-hours.mjs";

const source = { url: "https://skagafjordur.is/moya/page/opnunartimar", checkedAt: "2026-12-08T10:00:00Z" };

const pool = (heading, winterLabel, winter, summerLabel, summer) => `
<h5>${heading}</h5>
<h6>${summerLabel}</h6>
<ul>${summer.map(line => `<li>${line}</li>`).join("")}</ul>
<h6>${winterLabel}</h6>
<ul>${winter.map(line => `<li>${line}</li>`).join("")}</ul>`;

// Captured page text, 2026-12-08 (fresh crawl).
const page = `<main>
<h2>Sundlaugar</h2>
${pool("Sundlaug Sauðárkróks", "Vetraropnun 24. ágúst - 30. maí",
  ["Mánudaga-fimmtudaga kl. 06:50–20:30", "Föstudaga kl. 06:50–20:00", "Laugardaga-sunnudaga kl. 10:00–16:00"],
  "Sumaropnun 1. júní - 23. ágúst",
  ["Mánudaga-föstudaga kl. 06:50–21:00", "Laugardaga-sunnudaga kl. 10:00–18:00"])}
${pool("Sundlaugin á Hofsósi", "Vetraropnun 28. september - 30.maí",
  ["Mánudaga-föstudaga kl. 07:00–13:00 og 17:00–20:00", "Laugardaga-sunnudaga kl. 11:00–16:00"],
  "Sumaropnun 1. júní - 27. september",
  ["Mánudaga-föstudaga kl. 07:00–20:00", "Laugardaga-sunnudaga kl. 10:00–20:00"])}
${pool("Sundlaugin í Varmahlíð", "Vetraropnun 24. ágúst - 30. maí",
  ["Mánudaga-föstudaga kl. 08:00–21:00", "Laugardaga-sunnudaga kl. 10:00–16:00"],
  "Sumaropnun 1. júní - 23. ágúst",
  ["Mánudaga-föstudaga kl. 12:00–21:00", "Laugardaga-sunnudaga kl. 10:00–18:00"])}
${pool("Sundlaugin Sólgörðum í Fljótum", "Vetraropnun 24. ágúst - 31.maí",
  ["Mánudaga LOKAÐ", "Þriðjudaga kl. 17:00–19:00", "Miðvikudaga LOKAÐ", "Fimmtudaga LOKAÐ", "Föstudaga kl. 19:30–22:00", "Laugardaga kl. 13:00–17:00", "Sunnudaga LOKAÐ"],
  "Sumaropnun 1. júní - 23. ágúst",
  ["Mánudaga LOKAÐ", "Þriðjudaga-föstudaga kl. 15:00–21:00", "Laugardaga-sunnudaga kl. 12:00–17:00"])}
<h2>Sorpmóttaka</h2>
<p>Opnunartími sorpmóttöku: Kl. 10 - 18 virka daga.</p>
<h2>Bókasafn</h2>
<p>Opnunartími bókasafns: Kl. 10 - 18 virka daga, Kl. 11 - 15 laugardaga.</p>
</main>`;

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
