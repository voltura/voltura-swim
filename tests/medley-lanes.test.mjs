import test from "node:test";
import assert from "node:assert/strict";
import { collectMedleyLanes, medleyLaneWindows } from "../scripts/medley-lanes.mjs";

const date = "2026-12-03", stamp = date + "T06:00:00Z";
const slug = "tinnerbacksbadet", site = "https://www.medley.se/" + slug + "/", url = site + "bassangschema/";
const config = key => '<script>const facility = {"slug":"tinnerbacksbadet","key":' + key + '};</script>';
const home = '<link rel="canonical" href="' + site + '">' + config(1543);
const schedule = key => '<link rel="canonical" href="' + url + '">' + config(key) + "<medley-pool-schedule></medley-pool-schedule>";
const inventory = [{ id: 20, name: "Bassäng 25:an Bana 1" }, { id: 21, name: "Bassäng 25:an Bana 2" }];
const rows = inventory.map(resource => ({ resource: { ...resource, bookings: [{
  product: { name: "*Motionssim för allmänheten" }, duration: { start: date + "T06:00:00Z", end: date + "T11:00:00Z" },
}] } }));
const groups = [{ id: 375, name: "1. 50:an" }, { id: 379, name: "2. 25:an" }, { id: 44, name: "9. Tinnis utebadet" }];
const section = () => ({
  website: site, schedules: [{ title: "Bassängschema", url }], pools: [{ name: "50 m", length: 50 }, { name: "25 m", length: 25 }],
  exceptions: [], holidays: [], hours: [
    { kind: "swim", label: "Simhall", week: Array(7).fill([{ start: 300, end: 1000 }]) },
    { kind: "swim", label: "25-meters bassäng", poolLength: 25, week: Array(7).fill([{ start: 460, end: 560 }, { start: 600, end: 680, restricted: true }]) },
    { kind: "entry", label: "Entré", week: Array(7).fill([{ start: 480, end: 1200 }]) },
  ],
});
const base = "https://api-brp.medley.se/BusinessUnits/1543/BookableResources";
function sources({ page = schedule(1543), bookings = rows, pools = groups } = {}) {
  const values = new Map([[url, page], [base, pools], [base + "/379/Items", inventory],
    [base + "/379/Schedule?itemId=0&periodStart=2026-12-03&periodEnd=2026-12-09", bookings]]);
  return async request => { assert(values.has(request), "Collector fetched an unrelated pool"); return values.get(request); };
}

test("Medley selects the identified basin and clips lane counts to that basin's public admission times", async () => {
  const fresh = section();
  await collectMedleyLanes(fresh, undefined, home, sources(), (_, fn) => fn(), stamp, date);
  assert.equal(fresh.pools[0].lanes, undefined);
  assert.deepEqual(fresh.pools[1].lanesSource, { url, checkedAt: stamp });
  assert.equal(fresh.pools[1].lanes, 2);
  assert.equal(fresh.schedules[0].length, 25);
  assert.deepEqual(fresh.schedules[0].windows.map(w => [w.start, w.end, w.publicLanes]), [[480, 560, 2]]);

  const asPreviousFacts = () => ({ ...section(), pools: structuredClone(fresh.pools) });
  const closed = asPreviousFacts();
  closed.exceptions = [{ from: date, to: date, intervals: [] }];
  await collectMedleyLanes(closed, fresh, home, async () => { throw Error("offline"); }, async (_, fn) => {
    try { return await fn(); } catch { return undefined; }
  }, "2026-12-03T08:00:00Z", date);
  assert.deepEqual(closed.schedules[0].windows, []);
  assert.equal(closed.schedules[0].checkedAt, stamp);
  assert.equal(closed.pools[1].lanes, 2);

  for (const change of [{ page: schedule(999) }, { page: "<main>Timetable removed</main>" }, { pools: [groups[0]] }]) {
    const changed = asPreviousFacts();
    await collectMedleyLanes(changed, fresh, home, sources(change), (_, fn) => fn(), stamp, date);
    assert.deepEqual(changed.schedules, [{ title: "Bassängschema", url }]);
    assert.equal(changed.pools[1].lanes, undefined);
  }
  const empty = asPreviousFacts();
  await collectMedleyLanes(empty, fresh, home, sources({ bookings: [] }), (_, fn) => fn(), stamp, date);
  assert.deepEqual(empty.schedules[0].windows, []);
  assert.equal(empty.pools[1].lanes, 2);
});

test("Medley whole-lane numbers handle zero-based inventories, ambiguous layouts and restricted labels", () => {
  const summer = "2026-07-14";
  const resources = [{ id: 1, name: "Simbana 0" }, { id: 2, name: "Simbana 1" }];
  const schedule = resources.map(resource => ({ resource: { ...resource, bookings: [{
    duration: { start: summer + "T06:00:00Z", end: summer + "T07:00:00Z" },
    product: { name: resource.id === 1 ? ".Motionsim" : "*Motionssim från 12år" },
  }] } }));
  const result = medleyLaneWindows(resources, schedule, summer, summer, "harjagersbadet");
  assert.deepEqual(result.windows.map(w => [w.start, w.end, w.publicLanes]), [[480, 540, 1]]);
  assert.throws(() => medleyLaneWindows(resources.slice(1), schedule, summer, summer, "harjagersbadet"), /inventory/u);
  assert.throws(() => medleyLaneWindows([...resources, { id: 3, name: "Bana 0 Grunda" }], schedule, summer, summer, "harjagersbadet"), /Ambiguous/u);
});
