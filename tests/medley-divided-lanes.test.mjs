import test from "node:test";
import assert from "node:assert/strict";
import { importMedley, parseMedley } from "../scripts/medley.mjs";
import { dividedGroups, dividedLaneWindows } from "../scripts/medley-divided-lanes.mjs";
import { collectMedleyLanes } from "../scripts/medley-lanes.mjs";

const date = "2026-12-03";
function booking(label, from, to) {
  return { product: { name: label }, duration: { start: date + "T" + from + ":00Z", end: date + "T" + to + ":00Z" } };
}
function group(names, bookings, startId) {
  const resources = names.map((name, i) => ({ id: startId + i, name }));
  return { resources, schedule: resources.map((resource, i) => ({ resource: { ...resource, bookings: bookings[i] } })) };
}

test("a full-length lane requires agreeing simultaneous bookings on both halves of the same lane", () => {
  const motion = booking(".Motionssim 50m", "06:00", "10:00");
  const short = booking(".Motionssim 23,5m", "06:00", "10:00");
  const school = booking("Skolbad", "08:00", "08:30");
  const [deep, shallow] = dividedGroups("jarfallabadet");
  const data = new Map([
    [deep, group(["Bana0, 25:an", "Bana1, 25:an"], [[motion], [motion]], 100)],
    [shallow, group(["Bana0, 23.5:an", "Bana1, 23.5:an"], [[booking(".Motionssim 50m", "07:00", "09:00"), school], [short]], 200)],
  ]);
  const result = dividedLaneWindows("jarfallabadet", data, date, date);
  assert.equal(result.lanes, 2);
  assert.deepEqual(result.windows.map(w => [w.start, w.end, w.publicLanes]), [[480, 540, 1], [570, 600, 1]]);
  data.get(shallow).schedule = [];
  assert.deepEqual(dividedLaneWindows("jarfallabadet", data, date, date).windows, []);
  data.get(shallow).resources.pop();
  assert.throws(() => dividedLaneWindows("jarfallabadet", data, date, date), /differ/u);
});

test("Järfällabadet separates the booked short-course lanes from full-length and transverse formats", async () => {
  const slug = "jarfallabadet";
  const [deep, shallow] = dividedGroups(slug);
  const deepMotion = booking(".Motionssim 25m", "06:00", "10:00");
  const shortFast = booking(".Snabb-bana 25m", "06:00", "10:00");
  const whole = booking(".Motionssim 50m", "06:00", "07:00");
  const deepData = group(["Bana0, 25:an", "Bana1, 25:an", "Bana2, 25:an"], [[deepMotion], [shortFast], [whole]], 100);
  const shallowData = group(["Bana0, 23.5:an", "Bana1, 23.5:an", "Bana2, 23.5:an"], [
    [booking(".Motionssim 23,5m", "06:00", "10:00")],
    [booking("50 m, Järfällaförening", "07:00", "08:00"), booking(".Snabb-bana 23,5m", "08:00", "10:00")],
    [whole, booking(".Snabb-bana tvären 25m", "08:15", "08:45")],
  ], 200);
  const result = dividedLaneWindows(slug, new Map([[deep, deepData], [shallow, shallowData]]), date, date);
  const counts = windows => windows.map(window => [window.start, window.end, window.publicLanes]);
  assert.equal(result.lanes, 3);
  assert.deepEqual(counts(result.windows), [[420, 480, 1]]);
  assert.deepEqual(result.shortCourses.map(course => course.length), [25, 23.5]);
  assert.deepEqual(counts(result.shortCourses[0].windows), [[420, 480, 2], [480, 540, 1], [540, 660, 2]]);
  assert.deepEqual(counts(result.shortCourses[1].windows), [[420, 540, 1], [540, 555, 2], [585, 660, 2]]);

  const website = "https://www.medley.se/jarfallabadet/";
  const url = website + "bassangschema/";
  const config = '<script>const facility = {"slug":"jarfallabadet","key":12443};</script>';
  const home = '<link rel="canonical" href="' + website + '">' + config;
  const page = '<link rel="canonical" href="' + url + '">' + config + "<medley-pool-schedule></medley-pool-schedule>";
  const base = "https://api-brp.medley.se/BusinessUnits/12443/BookableResources";
  const query = "/Schedule?itemId=0&periodStart=2026-12-03&periodEnd=2026-12-09";
  const feeds = new Map([
    [url, page], [base, [{ id: 315, name: deep }, { id: 316, name: shallow }]],
    [base + "/315/Items", deepData.resources], [base + "/315" + query, deepData.schedule],
    [base + "/316/Items", shallowData.resources], [base + "/316" + query, shallowData.schedule],
  ]);
  const section = () => ({
    website, schedules: [{ title: "Bassängschema", url }], pools: [{ name: "50 m", length: 50, kind: "lap" }],
    holidays: [], notices: [], exceptions: [],
    hours: [
      { kind: "swim", label: "Simhall & Gym", week: Array(7).fill([{ start: 450, end: 645 }]) },
      { kind: "entry", label: "Reception & Café", week: Array(7).fill([{ start: 420, end: 600 }]) },
    ],
  });
  const stamp = date + "T06:00:00Z";
  const fresh = section();
  await collectMedleyLanes(fresh, undefined, home, async request => {
    assert(feeds.has(request));
    return feeds.get(request);
  }, (_, fn) => fn(), stamp, date);
  assert.deepEqual(fresh.pools.map(pool => [pool.length, pool.lanes]), [[50, 3]]);
  assert.deepEqual(fresh.schedules.map(schedule => [schedule.length, counts(schedule.windows)]), [
    [50, [[450, 480, 1]]],
    [25, [[450, 480, 2], [480, 540, 1], [540, 600, 2]]],
    [23.5, [[450, 540, 1], [540, 555, 2], [585, 600, 2]]],
  ]);

  const retry = section();
  retry.exceptions.push({ label: "Reception & Café", kind: "entry", from: date, to: date, intervals: [{ start: 480, end: 600 }] });
  await collectMedleyLanes(retry, fresh, home, async () => { throw Error("offline"); }, async (_, fn) => {
    try { return await fn(); } catch { return undefined; }
  }, date + "T07:00:00Z", date);
  assert.ok(retry.schedules.every(schedule => schedule.checkedAt === stamp));
  assert.deepEqual(retry.schedules.map(schedule => counts(schedule.windows)[0]?.[0]), [undefined, 480, 480]);
});

test("Munktell only reports explicitly activated full-length tracks without treating them as the pool capacity", () => {
  const whole = [booking("*MOTIONSIM - crawl", "09:00", "12:00")];
  const short = [booking("*Se 50 m", "10:00", "11:00")];
  const elsewhere = [booking("*MOTIONSIM - motion", "09:00", "12:00")];
  const [name] = dividedGroups("munktellbadet");
  const data = new Map([[name, group(["Bana 0, 50m", "Bana 1, 50m", "Bana0, 25m", "Bana1, 25m", "Bana2, 25m"],
    [whole, whole, short, elsewhere, elsewhere], 1)]]);
  const result = dividedLaneWindows("munktellbadet", data, date, date);
  assert.equal(result.lanes, undefined);
  assert.deepEqual(result.windows, [{ date, start: 660, end: 720, publicLanes: 1, activities: ["MOTIONSIM - crawl"] }]);
});

test("Munktellbadet imports independent physical and dated public lane counts", async () => {
  const slug = "munktellbadet";
  const website = "https://www.medley.se/munktellbadet/";
  const url = website + "bassangschema/";
  const facts = website + "bad/";
  const api = "https://api-brp.medley.se/BusinessUnits/16781/BookableResources";
  const config = '<script>const facility = {"slug":"munktellbadet","key":16781};</script>';
  const canonical = url => '<link rel="canonical" href="' + url + '">';
  const home = canonical(website) + config +
    '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":16},"address":{"streetAddress":"Holger Lindmarks plats 4"}}</script>' +
    '<a href="' + url + '">Bassängschema</a>';
  const day = '<td><time datetime="11:00">11:00</time>–<time datetime="11:45">11:45</time></td>';
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + Array.from({ length: 12 }, (_, i) =>
    '<a href="/unused-' + i + '/">Unused</a>').join("") + '</div><div class="region"><h4>Övriga Sverige</h4>' +
    '<a href="/munktellbadet/">Munktellbadet</a></div>';
  const [name] = dividedGroups(slug);
  const data = group(["Bana 0, 50m", "Bana0, 25m"], [[booking("*MOTIONSIM - crawl", "09:00", "12:00")],
    [booking("*Se 50 m", "10:00", "11:00")]], 1);
  const feeds = new Map([
    ["https://www.medley.se/vara-anlaggningar/", directory],
    ["https://www.medley.se/sitemap-0.xml", "<urlset/>"],
    [website, home],
    [website + "oppettider/", "<table><tbody><tr><td>Simhall</td>" + day.repeat(7) + "</tr></tbody></table>"],
    [facts, canonical(facts) + "<main><p>En delbar 50x25 m bassäng och två multibassänger.</p></main>"],
    [url, canonical(url) + config + "<medley-pool-schedule></medley-pool-schedule>"],
    [api, [{ id: 425, name }]],
    [api + "/425/Items", data.resources],
    [api + "/425/Schedule?itemId=0&periodStart=2026-12-03&periodEnd=2026-12-09", data.schedule],
  ]);
  const stamp = date + "T08:00:00Z";
  const { venues } = await importMedley(async (request, format) => {
    assert.equal(format, request.startsWith(api) ? "json" : undefined);
    return feeds.get(request);
  }, (source, fn) => feeds.has(source) || source === website ? fn() : undefined, undefined, stamp, date);
  const [section] = venues.find(venue => venue.id === "medley-" + slug).sections;
  const [lap] = section.pools.filter(pool => pool.kind === "lap");
  assert.deepEqual([lap.length, lap.lanes], [50, 10]);
  assert.ok(section.pools.filter(pool => pool.kind !== "lap").every(pool => pool.lanes === undefined));
  assert.match(lap.lanesSource.url, /^https:\/\/svensksimidrott.se\/download\//u);
  assert.deepEqual(section.schedules[0].windows, [{ date, start: 660, end: 705, publicLanes: 1, activities: ["MOTIONSIM - crawl"] }]);
  assert.equal(section.schedules[0].checkedAt, stamp);
});

test("abbreviated basin lengths attach lanes to the lap pool without treating its width as another pool", () => {
  const page = '<script type="application/ld+json">{"geo":{"latitude":58,"longitude":15},"address":{"streetAddress":"Gatan 1"}}</script>';
  const hours = "<table><tbody><tr><td>Simhall</td>" + '<td class="closed">Stängt</td>'.repeat(7) + "</tr></tbody></table>";
  const venue = { id: "ljungsbro-fritidscenter", name: "Ljungsbro", url: "https://www.medley.se/ljungsbro-fritidscenter/", environment: "indoor" };
  const parse = row => parseMedley(venue, page, hours, "<main><p>" + row + "</p></main>", date, date + "T06:00:00Z").sections[0].pools;
  assert.equal(parse("Vi har 3 bassänger. En undervisningsbassäng, en 25-m bassäng och en hoppbassäng.").find(p => p.kind === "lap").length, 25);
  for (const dimensions of ["50x25", "50 × 25"]) {
    assert.deepEqual(parse("En delbar " + dimensions + " m bassäng och två multibassänger.").filter(p => p.length).map(p => p.length), [50]);
  }
});
