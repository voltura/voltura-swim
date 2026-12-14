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
