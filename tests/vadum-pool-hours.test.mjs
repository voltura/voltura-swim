import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { vadumId, vadumPool, vadumUrl } from "../scripts/vadum-pool-hours.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const time = new Date("2026-12-11T08:30:00Z");
const updated = new Date("2026-12-11T09:00:00Z");
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const sibling = "dk-center-thyregod";
const thyregodUrl = "https://centerthyregod.dk/svommehal-badeland";
const get = (snapshot, id = vadumId) => snapshot.facilities.find(f => f.id === id);
const first = (snapshot, id) => get(snapshot, id).sections[0];
const narrow = snapshot => ({ ...snapshot, cardThumbnails: undefined, facilities: [get(snapshot), get(snapshot, sibling)] });

function verify(snapshot) {
  const facility = get(snapshot), section = facility.sections[0], [water, gate] = section.hours;
  const avail = (date, minute) => availability(facility, time, true, [section], { date, minute });
  const plan = (date, minute, duration = 20) =>
    findFacilities([facility], { ...initialFilters(), length: 25, plan: { date, minute, duration } }, "name", undefined, time, true);
  assert.equal(water.kind, "swim");
  assert.equal(gate.kind, "entry");
  assert.deepEqual(hoursFor(section, gate, "2026-12-15"), [{ start: 840, end: 1140 }]);
  assert.deepEqual(hoursFor(section, gate, "2026-12-16"), [{ start: 840, end: 1200 }]);
  assert.deepEqual(hoursFor(section, gate, "2026-12-19"), [{ start: 540, end: 840 }]);
  assert.equal(hoursFor(section, water, "2026-12-15")[1].end, 1180);
  assert.equal(hoursFor(section, water, "2026-12-16")[0].end, 1240);
  assert.equal(hoursFor(section, water, "2026-12-19")[0].end, 880);
  for (const date of ["2026-12-14", "2026-12-15", "2026-12-17"]) {
    assert.equal(hoursFor(section, water, date)[0].end, 580);
    assert.deepEqual(plannedSwimWindows(section, water, time, { date, minute: 555, duration: 10 }), []);
    assert.equal(plan(date, 555, 10).length, 0);
  }
  assert.equal(avail("2026-12-15", 1139).lastEntry, true);
  assert.equal(plan("2026-12-15", 1139, 40)[0].planMatches.get(vadumId).end, 1180);
  assert.equal(plan("2026-12-15", 1140, 15).length, 0);
  assert.deepEqual(plan("2026-12-15", 995)[0].laneInfo, [{ length: 25, count: 3 }]);
  assert.deepEqual(plan("2026-12-15", 989)[0].laneInfo, []);
  const lane = section.schedules.find(s => s.url === vadumUrl);
  const on = (date, count) => lane.windows.filter(s => s.date === date && s.publicLanes === count).map(s => [s.start, s.end]);
  assert.deepEqual(on("2026-12-15", 3), [[990, 1155]]);
  assert.deepEqual(on("2026-12-17", 3), [[990, 1170]]);
  assert.deepEqual(on("2026-12-14", 2), [[480, 555]]);
  assert.deepEqual(on("2026-12-15", 2), [[540, 580]]);
  assert.deepEqual(on("2026-12-17", 2), [[540, 580]]);
  assert.ok(lane.windows.every(s => s.date < "2026-12-24"));
  assert.equal(section.exceptions.length, 18);
  for (const date of ["2026-12-24", "2026-12-28", "2026-12-31", "2027-01-01"]) {
    assert.deepEqual(hoursFor(section, water, date), []);
    assert.deepEqual(hoursFor(section, gate, date), []);
  }
  assert.equal(hoursFor(section, water, "2027-01-02"), null);
  assert.equal(plan("2027-01-02", 580).length, 0);
}

test("Vadum refuses incomplete evidence and a venue collision before any supplemental fetch", async () => {
  const f = structuredClone(get(seed));
  const options = { facility: f, section: f.sections[0], source: { url: vadumUrl, checkedAt: time.toISOString() },
    html: "<h1>Different page</h1>", fetchImpl: () => assert.fail("Unreviewed evidence must not download") };
  await assert.rejects(vadumPool.extra(options), /page identity/);
  f.sections[0].website = "https://www.vadumsvoemmehal.dk/another-pool";
  await assert.rejects(vadumPool.extra(options), /catalogue identity/);
  assert.throws(() => vadumPool.parse("", options.source, vadumId), /not verified/);
});

test("Actual Vadum public/closure and conflicting club pages replay through the DK collector", { skip: !process.env.VADUM_LIVE }, async () => {
  const root = "https://voltura.se/swim/data/dk/";
  const p = await (await fetch(root + "current.v1.json")).json();
  const prior = await (await fetch(root + "releases/" + p.release + "/catalog.v1.json")).json();
  const responses = new Map(), diagnostics = [];
  const real = async (url, opts) => {
    if (!responses.has(url)) responses.set(url, fetch(url, opts));
    return (await responses.get(url)).clone();
  };
  const collect = (snapshot, now, fetchImpl = real) =>
    refreshNordicCatalogue(snapshot, { now, report: line => diagnostics.push(line), fetchImpl });
  const result = await collect(narrow(prior), time);
  assert.equal(first(result).sources.hours.checkedAt, time.toISOString(), diagnostics.join("\n"));
  assert.equal(first(result).sources.hoursSupplement.url, "https://www.vadumsvoemmehal.dk/lukkedage");
  for (const key of ["photos", "pools", "visit", "website", "booking", "amenities"]) {
    assert.deepEqual(first(result)[key], first(prior)[key]);
  }
  verify(result);
  validateMarketCatalogue("dk", result);
  const sources = [...responses.keys()].filter(k => k.startsWith("https://www.vadumsvoemmehal.dk"));
  assert.equal(sources.length, 5);
  for (const url of sources) {
    const original = await (await responses.get(url)).clone().text();
    const altered = original.replace("</body>", '<aside role="alert"><h3>22. december</h3><p>Lukket hele dagen.</p></aside></body>');
    assert.notEqual(altered, original);
    const changed = await collect(result, updated, async (u, opts) => {
      if (u !== url) return real(u, opts);
      const response = new Response(altered, { headers: { "content-type": "text/html" } });
      Object.defineProperty(response, "url", { value: url });
      return response;
    });
    assert.deepEqual(get(changed), get(result), url);
    assert.equal(first(changed, sibling).sources.hours.checkedAt, updated.toISOString());
  }
  for (const mutate of [
    f => { f.operator = "Different operator"; },
    f => { f.sections[0].pools[0].length = 12; },
    f => { f.sections[0].exceptions.push({ from: "2026-12-22", to: "2026-12-22", kind: "swim", intervals: [] }); },
  ]) {
    const collision = structuredClone(result);
    mutate(get(collision));
    const requested = [];
    const checked = await collect(collision, updated, (url, opts) => { requested.push(url); return real(url, opts); });
    assert.deepEqual(get(checked), get(collision));
    assert.equal(first(checked, sibling).sources.hours.checkedAt, updated.toISOString());
    assert.ok(!requested.includes("https://www.vadumsvoemmehal.dk/lukkedage"));
  }
  assert.ok(responses.has(thyregodUrl));
  const expired = await collect(result, new Date("2027-01-02T09:00:00Z"));
  assert.deepEqual(get(expired), get(result));
  console.log("Vadum immutable release:", p.release);
});
