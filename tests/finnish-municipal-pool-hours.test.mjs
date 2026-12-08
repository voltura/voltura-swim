import assert from "node:assert/strict";
import test from "node:test";
import { lahtiPoolUrl, parseLahtiPool, kuopioPoolUrl, parseKuopioPool, poriPoolUrl, tamperePoolUrl, jyvaskylaPoolUrl } from "../scripts/finnish-municipal-pool-hours.mjs";

const source = { url: "https://example.test/lahti", checkedAt: "2026-12-08T17:00:00Z" };
const lahtiHtml = `<main><p>– ma-pe 6.00-20.00<br>– la-su 9.00-19.00<br>
  Jouluaatto: 24.12.2026 - 6.00-11.00<br>Joulupäivä: 25.12.2026 suljettu</p>
  <p>Uintiaika päättyy 30 minuuttia kassan sulkemisen jälkeen.</p></main>`;

test("Lahti URL helpers map the four reviewed halls", () => {
  assert.equal(lahtiPoolUrl("fi-lahden-uimahalli"), "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/lahden-uimahalli/");
  assert.equal(lahtiPoolUrl("fi-kivimaan-uimahalli"), "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/kivimaan-uimahalli/");
  assert.equal(lahtiPoolUrl("fi-nastolan-uimahalli"), "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/nastolan-uimahalli/");
  assert.equal(lahtiPoolUrl("fi-saksalan-uimahalli"), "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/saksalan-uimahalli/");
  assert.equal(lahtiPoolUrl("fi-tampereen-uintikeskus"), undefined);
  assert.equal(kuopioPoolUrl("fi-kuntolaakson-uimahalli"), "https://www.kuopio.fi/kohteet/kuntolaakson-uimahalli/");
  assert.equal(poriPoolUrl("fi-porin-keskustan-uimahalli"), "https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/keskustan-uimahalli/");
  assert.equal(tamperePoolUrl("fi-pyynikin-uimahalli"), "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/pyynikin-uimahalli");
  assert.equal(jyvaskylaPoolUrl("fi-aaltoalvari"), "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/aaltoalvari");
});

test("Lahti parser applies the +30 min swim exit and dated Christmas exceptions", () => {
  const { hours: [swim, entry], exceptions } = parseLahtiPool(lahtiHtml, source, "fi-lahden-uimahalli");
  assert.equal(swim.kind, "swim");
  assert.equal(entry.kind, "entry");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 1170 }]);
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1200 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
  const christmasEve = exceptions.find(item => item.from === "2026-12-24" && item.kind === "swim");
  assert.deepEqual(christmasEve.intervals, [{ start: 360, end: 690 }]);
  const christmasDay = exceptions.find(item => item.from === "2026-12-25" && item.kind === "swim");
  assert.deepEqual(christmasDay.intervals, []);
  const unconfirmed = exceptions.find(item => item.from === "2026-12-23" && item.kind === "swim");
  assert.equal(unconfirmed.unconfirmed, true);
});

test("Lahti parser fails closed without the exit rule", () => {
  const html = `<main><p>– ma-pe 6.00-20.00</p></main>`;
  assert.throws(() => parseLahtiPool(html, source, "fi-lahden-uimahalli"), /Missing public swim exit rule/u);
});

test("Lahti parser fails closed after the edition window", () => {
  const late = { ...source, checkedAt: "2027-02-01T10:00:00Z" };
  assert.throws(() => parseLahtiPool(lahtiHtml, late, "fi-lahden-uimahalli"), /needs review for the next edition/u);
});

test("Kuopio parser rejects a non-Kuopio venue", () => {
  assert.throws(() => parseKuopioPool(lahtiHtml, source, "fi-lahden-uimahalli"), /Not a Kuopio pool/u);
});
