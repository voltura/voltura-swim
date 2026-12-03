import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { collectMedleyLanes, medleyLaneWindows } from "../scripts/medley-lanes.mjs";
import { medleyHours } from "../scripts/medley.mjs";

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

test("Täby only reports a matched full-length booking during the advertised 50 m hours", async () => {
  const slug = "taby-simhall", site = `https://www.medley.se/${slug}/`, url = site + "bassangschema/";
  const today = "2026-12-03";
  const config = `<script>const facility = {"slug":"${slug}","key":512};</script>`;
  const schedule = { title: "Bassängschema", url };
  const hours = (label, start, end) => ({ label, kind: "swim", poolLength: 50, poolKind: "lap",
    week: Array.from({ length: 7 }, () => [{ start, end }]) });
  const section = { website: site, schedules: [schedule], notices: [], exceptions: [], holidays: [],
    hours: [hours("50-m motionssim", 360, 960), hours("50-m snabbsim", 480, 900)],
    pools: [{ name: "50 m", length: 50, kind: "lap", lanes: 3 }] };
  const resources = ["Bana 0, grund", "Bana 0, djup", "Bana 1, grund", "Bana 1, djup", "Bana 2, grund", "Bana 2, djup"]
    .map((name, id) => ({ id, name }));
  const booking = (order, label) => ({ duration: { start: today + "T05:00:00Z", end: today + "T17:00:00Z" },
    product: { name: label }, order: { id: order } });
  const bookings = [booking(1, "Motionssim"), booking(1, "Motionssim"), booking(2, "Snabbana"), booking(2, "Snabbana"),
    booking(3, "Motionssim"), booking(4, "Motionssim")];
  const api = "https://api-brp.medley.se/BusinessUnits/512/BookableResources";
  const sources = new Map([
    [url, `<link rel="canonical" href="${url}">${config}<medley-pool-schedule></medley-pool-schedule>`],
    [api, [{ id: 389, name: "2. Simhallen 50:an" }]],
    [api + "/389/Items", resources],
    [api + "/389/Schedule?itemId=0&periodStart=2026-12-03&periodEnd=2026-12-09",
      resources.map((resource, index) => ({ resource: { ...resource, bookings: [bookings[index]] } }))],
  ]);
  await collectMedleyLanes(section, undefined, `<link rel="canonical" href="${site}">${config}`, request => {
    assert(sources.has(request));
    return sources.get(request);
  }, (_, fn) => fn(), stamp, today);
  assert.equal(section.pools[0].lanes, 3);
  assert.equal(schedule.length, 50);
  assert.deepEqual(schedule.windows, [{ date: today, start: 480, end: 900, publicLanes: 2, activities: ["Motionssim", "Snabbana"] }]);
});

test("Medley imports advertised play without using play hours to clip lap lanes", () => {
  const row = (name, day) => `<tr><td>${name}</td>${day.repeat(7)}</tr>`;
  const play = '<td><time datetime="11:15"></time><time datetime="15:30"></time><time datetime="16:00"></time><time datetime="17:00"></time></td>';
  const hall = '<td><time datetime="06:15"></time><time datetime="21:30"></time></td>';
  const $ = load(`<main><table><tbody>${row("Simhall", hall)}${row("Lek i 25m bassängen", play)}
    ${row("Lek i multibassängen", play)}</tbody></table>
    <h4>Simhall</h4><ul><li>Såväl åldersgräns på 12 år som simkunnighet krävs i motionssimmet.</li></ul></main>`);
  const hours = medleyHours($, { id: "tyreso-aquarena", url: "https://www.medley.se/tyreso-aquarena/" }, date, stamp).hours;
  assert.equal(hours[0].notes.length, 1);
  assert.deepEqual(hours.slice(1).map(group => [group.poolKind, group.poolLength, group.week[0]]), [
    ["leisure", undefined, [{ start: 675, end: 930 }, { start: 960, end: 1020 }]],
    ["teaching", undefined, [{ start: 675, end: 930 }, { start: 960, end: 1020 }]],
  ]);
});

test("Solna distinguishes partial maintenance from full closure and reads timed public teaching and multipool bookings", async () => {
  const id = "solna-simhall", site = "https://www.medley.se/" + id + "/", url = site + "bassangschema/";
  const winter = "2026-12-14", stamp = winter + "T06:00:00Z";
  const config = '<script>const facility = {"slug":"solna-simhall","key":1};</script>';
  const row = name => `<tr><td>${name}</td>${'<td><time datetime="06:30"></time><time datetime="20:30"></time></td>'.repeat(7)}</tr>`;
  const exception = name => `<li class="price-item"><span class="price-label">${name}</span><span class="price-value">Stängt</span></li>`;
  const hours = medleyHours(load(`<main><table><tbody>${row("Entré &amp; insläpp")}${row("Simhall")}</tbody></table>
    <div class="info-box"><div><h4>Simhall</h4><ul>${exception("Underhåll, 25:an + Bassäng 2 (14 Dec)")}
    ${exception("Underhåll, Bassäng 3 (17 Dec)")}${exception("Julafton (24 Dec)")}</ul></div></div></main>`),
  { id, url: site }, winter, stamp);
  assert.deepEqual(hours.exceptions.map(item => item.from), ["2026-12-24"]);
  assert.deepEqual(hours.notices.map(item => item.from), [winter, "2026-12-17"]);
  const section = { ...hours, website: site, holidays: [], schedules: [{ title: "Bassängschema", url }],
    pools: [{ name: "25 m", length: 25, kind: "lap" }] };
  const resources = ["Bana 0", "Bassäng 2A", "Bassäng 2B", "Bassäng 3"].map((name, id) => ({ id, name }));
  const booking = (date, start, end, name) => ({ duration: { start: date + "T" + start + ":00Z", end: date + "T" + end + ":00Z" },
    product: { name } });
  const thursday = "2026-12-17";
  const bookings = [
    [booking(winter, "05:30", "19:30", "*Stängt")],
    [booking(winter, "07:00", "12:00", "*Allmänhet"), booking(thursday, "07:00", "08:00", "*Allmänhet")],
    [booking(thursday, "07:30", "09:00", "*Allmänhet")],
    [booking(winter, "07:00", "12:00", "*Allmänhet"), booking(winter, "08:00", "09:00", "*Bokat"),
      booking(thursday, "07:00", "12:00", "*Allmänhet")],
  ];
  const api = "https://api-brp.medley.se/BusinessUnits/1/BookableResources";
  const sources = new Map([
    [url, '<link rel="canonical" href="' + url + '">' + config + "<medley-pool-schedule></medley-pool-schedule>"],
    [api, [{ id: 418, name: "1. Simhall" }]],
    [api + "/418/Items", resources],
    [api + "/418/Schedule?itemId=0&periodStart=2026-12-14&periodEnd=2026-12-20",
      resources.map((resource, index) => ({ resource: { ...resource, bookings: bookings[index] } }))],
  ]);
  await collectMedleyLanes(section, undefined, '<link rel="canonical" href="' + site + '">' + config, request => {
    assert(sources.has(request));
    return sources.get(request);
  }, (_, fn) => fn(), stamp, winter);
  assert.deepEqual(section.schedules[0].windows.map(w => w.publicLanes), [0]);
  assert.deepEqual(section.schedules[1].windows.map(w => [w.date, w.start, w.end]), [[thursday, 480, 600]]);
  assert.deepEqual(section.schedules[2].windows.map(w => [w.date, w.start, w.end]), [[winter, 480, 540], [winter, 600, 780]]);
});
