import test from "node:test";
import assert from "node:assert/strict";
import { collectSkarblacka } from "../scripts/skarblacka.mjs";
import { collectMedleyLanes, medleyLaneWindows } from "../scripts/medley-lanes.mjs";

const date = "2026-12-03", stamp = date + "T06:00:00Z";
const site = "https://www.medley.se/skarblackabadet/", url = site + "bassangschema/";
const inventory = [{ id: 21, name: "Bana 2" }, { id: 11, name: "Bana 1" }, { id: 10, name: "Simtest" }];
const lane = (id, name, ...activities) => ({ resource: { id, name, bookings: activities.map(([name, start, end]) =>
  ({ product: { name }, duration: { start: date + "T" + start + ":00Z", end: date + "T" + end + ":00Z" } })) } });
const times = [
  lane(11, "Bana 1", ["*Motionssim", "07:00", "08:00"], ["*Skolsim", "08:00", "09:00"], ["*Lek", "09:00", "10:00"]),
  lane(21, "Bana 2", ["*Lek", "07:00", "08:00"], ["*Bokat", "08:00", "09:00"]),
];

test("Medley's dated lane windows count explicit lap swimming and omit unproven availability", () => {
  const snapshot = medleyLaneWindows(inventory, times, date, date);
  assert.equal(snapshot.lanes, 2);
  assert.deepEqual(snapshot.windows.map(w => [w.start, w.end, w.publicLanes]), [[480, 540, 1], [540, 600, 0], [600, 660, null]]);
  assert.deepEqual(medleyLaneWindows(inventory, [], date, date).windows, []);
  assert.throws(() => medleyLaneWindows(inventory, times.slice(1), date, date), /Incomplete/u);
  assert.throws(() => medleyLaneWindows([{ id: 11, name: "Bana 2" }], times, date, date), /inventory/u);
});

test("Skärblacka refresh updates venue features and dates independently of source outages", async () => {
  const source = { url: "https://norrkoping.se/download/example.pdf#page=7", checkedAt: "2026-11-30T12:00:00Z" };
  const make = () => ({ website: site, exceptions: [], holidays: [],
    hours: [{ kind: "swim", week: Array(7).fill([{ start: 0, end: 1440 }]) }], pools: [], amenities: {}, sources: { hours: { url: site + "oppettider/", checkedAt: stamp } },
    schedules: [{ title: "Bassängschema", url }] });
  const old = { ...make(), pools: [{ kind: "lap", length: 25 }], sources: { details: source } };
  const home = '<script>const facility = {"slug":"skarblackabadet","key":17174};</script>' + '<link rel="canonical" href="' + site + '"><header class="header-v2-facility-hero"><ul class="feature-list">' +
    ["Bastu", "Café", "Barnplask", "Hopptorn & trampolin"].map(label => '<li><span title="' + label + '"></span></li>').join("") +
    '</ul></header><article class="post-footer"><h3>Skärblackabadet driftas av Medley.</h3><p>Här finns två bassänger.</p></article>';
  const fetchPage = async request => {
    if (request === url) return '<link rel="canonical" href="' + url + '"><script>const facility = {"slug":"skarblackabadet","key":17174};</script><medley-pool-schedule/>';
    if (request.endsWith("/17174/BookableResources")) return [{ name: "1 Simhall", id: 457 }];
    if (request.endsWith("/457/Items")) return inventory;
    if (request.endsWith("/457/Schedule?itemId=0&periodStart=2026-12-03&periodEnd=2026-12-09")) return times;
    throw new Error("Temporary source outage");
  };
  const attempt = async (_, read) => { try { return await read(); } catch { return undefined; } };
  const collect = async (section, prior, fetchPage, checkedAt, today) => {
    await collectSkarblacka(section, prior, home, fetchPage, attempt, checkedAt);
    await collectMedleyLanes(section, prior, home, fetchPage, attempt, checkedAt, today);
  };
  const fresh = make();
  await collect(fresh, old, fetchPage, stamp, date);
  assert.deepEqual(fresh.pools, [{ name: "25-metersbassäng", kind: "lap", length: 25, lanes: 2, lanesSource: { url, checkedAt: stamp } }, { name: "Barnplask", kind: "leisure" }]);
  assert.equal(fresh.poolCount, 2);
  assert.equal(fresh.amenities.divingTower, undefined);
  assert.deepEqual(fresh.sources.details, source);
  assert.equal(fresh.schedules[0].windows.length, 3);
  assert.equal(fresh.schedules[0].checkedAt, stamp);
  const retry = make();
  await collect(retry, fresh, async () => { throw new Error("Unavailable"); }, "2026-12-04T06:00:00Z", "2026-12-04");
  assert.equal(retry.schedules[0].checkedAt, stamp);
  assert.deepEqual(retry.schedules[0].windows, []);
  const expired = make();
  await collect(expired, fresh, async () => { throw new Error("Unavailable"); }, "2026-12-10T06:00:00Z", "2026-12-10");
  assert.equal(expired.schedules[0].windows, undefined);
});
