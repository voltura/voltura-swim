import assert from "node:assert/strict";
import test from "node:test";
import { refreshStockholmHolidayActivities } from "../scripts/stockholm.mjs";
const url = "https://motionera.stockholm/aktuellt/kalendarium/2026/12/prova-pa-familjevattengympa/";
const text = '<link rel="canonical" href="' + url + '"><main><h1>Prova på familjevattengympa</h1>' +
  '<p class="m-none">Datum: <time datetime="2026-12-23">23 december</time></p>' +
  '<p class="m-none">Tid: 12.15–13.00</p><p class="m-none">Plats: Husbybadet, Edvard Griegsgången 30</p></main>';
const today = "2026-12-13T16:00:00Z";
const make = () => ({ id: "husbybadet", environment: "indoor", hours: [{ label: "Simhall" }], notices: [] });
const soft = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };

test("Stockholm holiday activities are dated notices only; wrong facility and cancellation do not qualify", async () => {
  const section = make();
  const response = html => async target => { if (target !== url) throw Error("offline"); return html; };
  await refreshStockholmHolidayActivities(section, undefined, response(text), soft, today);
  assert.deepEqual(section.hours, [{ label: "Simhall" }]);
  assert.equal(section.notices.length, 1);
  assert.equal(section.notices[0].from, "2026-12-23");
  assert.equal(section.notices[0].url, url);
  const old = structuredClone(section);
  await refreshStockholmHolidayActivities(section, old, response(text.replace("Husbybadet", "Farsta simhall")), soft, today);
  assert.deepEqual(section.notices, []);
  await refreshStockholmHolidayActivities(section, old, response(text.replace("</main>", "<p>Aktiviteten är inställt.</p></main>")), soft, today);
  assert.deepEqual(section.notices, []);
  await refreshStockholmHolidayActivities(section, old, async () => { throw Error("offline"); }, soft, today);
  assert.deepEqual(section.notices, old.notices);
  await refreshStockholmHolidayActivities(section, old, async () => { throw Error("offline"); }, soft, "2026-12-23T23:10:00Z");
  assert.deepEqual(section.notices, []);
});

test("Stockholm citywide youth offer is a dated training notice, never swimming admission", async () => {
  const { refreshStockholmYouthTraining } = await import("../scripts/stockholm.mjs");
  const url = "https://motionera.stockholm/trana-gymma-simma/trana/";
  const html = '<link rel="canonical" href="' + url + '"><main><h1>Träna hos oss</h1>' +
    '<h2>Aktiviteter och gratis träning under jullovet</h2>' +
    '<p>I slutet av jullovet får du som är 13–19 år träna i våra gym eller prova våra gruppträningspass gratis!</p>' +
    '<p>Erbjudandet gäller 4–10 januari 2027, i alla våra simhallar.</p></main>';
  const make = id => ({ id, environment: "indoor", amenities: { gym: { available: true }, classes: { available: true } },
    admission: { test: "unchanged" }, hours: [{ label: "Simhall" }], notices: [] });
  const stamp = "2026-12-31T12:00:00Z";
  const get = source => async target => { assert.equal(target, url); return source; };
  const eligible = make("farsta-simhall");
  await refreshStockholmYouthTraining(eligible, undefined, get(html), soft, stamp);
  assert.equal(eligible.notices.length, 1);
  assert.match(eligible.notices[0].text, /inte badentré/);
  assert.equal(eligible.notices[0].from, "2027-01-04");
  assert.equal(eligible.notices[0].to, "2027-01-10");
  assert.deepEqual(eligible.admission, { test: "unchanged" });
  assert.deepEqual(eligible.hours, [{ label: "Simhall" }]);
  const prior = structuredClone(eligible);
  await refreshStockholmYouthTraining(eligible, prior, async () => { throw Error("offline"); }, soft, stamp);
  assert.deepEqual(eligible.notices, prior.notices);
  await refreshStockholmYouthTraining(eligible, prior, get(html.replace("i alla våra simhallar", "i ett gym")), soft, stamp);
  assert.deepEqual(eligible.notices, []);
  await refreshStockholmYouthTraining(eligible, prior, get(html), soft, "2027-01-10T23:10:00Z");
  assert.deepEqual(eligible.notices, []);
  for (const excluded of [make("vallingby-simhall"),
    { ...make("farsta-simhall"), closure: { text: "Stängt" } },
    { ...make("farsta-simhall"), environment: "outdoor" },
    { ...make("farsta-simhall"), amenities: { gym: { available: null }, classes: { available: true } } }]) {
    await refreshStockholmYouthTraining(excluded, undefined, get(html), soft, stamp);
    assert.deepEqual(excluded.notices, []);
  }
});

test("Stockholm January calendar dates survive year rollover but do not modify pool hours", async () => {
  const url = "https://motionera.stockholm/aktuellt/kalendarium/2027/01/prova-pa-styrka-och-flow-1319-ar/";
  const html = '<link rel="canonical" href="' + url + '"><main><h1>Prova på styrka och flow, 13–19 år</h1>' +
    '<p class="m-none">Datum: <time datetime="2027-01-04">4 januari 2027</time></p>' +
    '<p class="m-none">Tid: 16.30–17.30</p><p class="m-none">Plats: Husbybadet, Edvard Griegsgången 30</p></main>';
  const section = make();
  await refreshStockholmHolidayActivities(section, undefined, async target => { assert.equal(target, url); return html; }, soft, "2026-12-31T12:00:00Z");
  assert.equal(section.notices.length, 1);
  assert.equal(section.notices[0].from, "2027-01-04");
  assert.deepEqual(section.hours, [{ label: "Simhall" }]);
});
