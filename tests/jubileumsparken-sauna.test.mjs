import assert from "node:assert/strict";
import test from "node:test";
import { addDays } from "../src/availability.ts";
import { collectJubileumsparkenSauna, jubileumsparkenSaunaUrl as page, seasonalSaunaDropIns } from "../scripts/jubileumsparken-sauna.mjs";

const today = "2026-12-13";
const fixture = { entries: Array.from({ length: 32 }, (_, i) => ({
  date: addDays(today, i),
  entries: [{ type: "function", name: "Bastun i Jubileumsparken", ...(i ? { deviatingPeriod: {} } : {}),
    visit: { open: true, times: [{ start: "08:00", end: "08:30", comment: i <= 1 ? "Drop-in" : "Bokade pass" }] } }],
})) };
const simplePage = '<main><h1>Basta</h1><div class="serviceguiden-kalender-frontend" data-settings=' +
  '\'{"id":"666c08902d3fc40b32ec04b2","isFunction":true,"serviceUrl":"https://microservices.goteborg.se/ua/sdw-service/"}\'></div></main>';
const section = () => ({ id: "hamnbadet-jubileumsparken", hours: [{ label: "Allmänhetens bad" }], notices: [] });
const soft = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };

test("Jubileumsparken displays exceptional sauna drop-in separately from bookable blocks and swim hours", async () => {
  const x = section();
  const read = async (url, type) => { if (url === page) return simplePage; assert.equal(type, "json"); return fixture; };
  await collectJubileumsparkenSauna(x, undefined, read, soft, today);
  assert.deepEqual(x.hours, section().hours);
  assert.deepEqual(x.notices, [{ url: page, from: "2026-12-14", to: "2026-12-14", text: "Särskilt drop-in-pass i bastun kl. 08.00–08.30." }]);
  const old = structuredClone(x);
  const offline = async () => { throw Error("offline"); };
  await collectJubileumsparkenSauna(x, old, offline, soft, today);
  assert.deepEqual(x.notices, old.notices);
  await collectJubileumsparkenSauna(x, old, offline, soft, "2026-12-15");
  assert.deepEqual(x.notices, []);
  const wrong = structuredClone(fixture);
  wrong.entries[1].entries[0].name = "Hamnbadet";
  assert.throws(() => seasonalSaunaDropIns(wrong, today), /Unexpected Jubileumsparken sauna calendar/u);
  await collectJubileumsparkenSauna(x, old, async () => simplePage.replace("Basta", "Bada"), soft, today);
  assert.deepEqual(x.notices, []);
});
