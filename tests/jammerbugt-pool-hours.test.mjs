import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";

import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { jammerbugtPools } from "../scripts/jammerbugt-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

registerHooks({ resolve: (s, c, next) => next(c.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(s) ? s + ".ts" : s, c) });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const read = async relative => JSON.parse(await readFile(new URL(relative, import.meta.url), "utf8"));
const fixtures = await read("./fixtures/jammerbugt-municipal-schedules.json");
const seed = await read("../public/pilots/dk/catalog.v1.json");
seed.facilities = seed.facilities.filter(f => jammerbugtPools.some(v => v.id === f.id));
delete seed.cardThumbnails;
const [aaby, fj, jets] = jammerbugtPools;
const fjGym = "https://icjb.dk/motionscenter/";
fixtures[fjGym] = "<title>Motionscenter i Fjerritslev, Nordjylland | Styrke og cardio</title>";
const christmas = "https://dgihusetaabybro.dk/aabningstider/";
const now = new Date("2026-12-10T23:40:00Z");
const get = (snapshot, venue) => snapshot.facilities.find(f => f.id === venue.id);
const section = (snapshot, venue) => get(snapshot, venue).sections[0];
async function refresh(input = seed, { rewrite, reject, at = now } = {}) {
  const calls = [], report = [];
  const output = await refreshNordicCatalogue(input, { now: at, report: line => report.push(line),
    fetchImpl: async url => {
      calls.push(url);
      if (reject === url) return new Response("Not found", { status: 404 });
      assert.ok(fixtures[url], url);
      const html = rewrite?.(url, fixtures[url]) ?? fixtures[url];
      // Keep the venue identity and use only evidence already in the schedule excerpt.
      const identity = url === aaby.url ? "<title>DGI Badet - DGI Huset Aabybro</title><h1>Svøm en tur i DGI Badet</h1>"
        : url === fj.url ? "<title>Fjerritslev svømmehal -</title>"
        : url === jets.url ? "<title>ÅBNINGSTID – Jetsmark Idrætscenter</title><h1>ÅBNINGSTID</h1>" : "";
      return new Response(identity + html, { headers: { "content-type": "text/html" } });
    },
  });
  return { output, calls, report };
}

test("Jammerbugt imports three public operator editions, preserving unrelated data and the Aabybro year-bound holiday scope", async () => {
  const { output, calls, report } = await refresh();
  assert.deepEqual(new Set(calls), new Set([...jammerbugtPools.map(v => v.url), christmas, fjGym]));
  assert.equal(calls.length, 5);
  assert.deepEqual(report, []);
  for (const v of jammerbugtPools) {
    assert.equal(danishPools.filter(row => row.id === v.id).length, 1);
    const before = section(seed, v), s = section(output, v);
    assert.deepEqual(s.sources.hours, { url: v.url, checkedAt: now.toISOString() });
    for (const key of ["pools", "schedules", "photos", "booking", "environment"]) assert.deepEqual(s[key], before[key], key);
    if (v.id === jets.id) {
      // The programme mentions springboards only. It cannot verify a tower.
      assert.match(fixtures[v.url], /vipperne kan benyttes/u);
      assert.doesNotMatch(fixtures[v.url], /tårn|platform/iu);
      assert.deepEqual(s.amenities.divingTower, before.amenities.divingTower);
    }
    assert.deepEqual(s.amenities, before.amenities);
  }
  const s = section(output, aaby), h = s.hours[0];
  assert.equal(h.facilityOnly, true);
  assert.deepEqual(hoursFor(s, h, "2026-12-15"), []);
  assert.deepEqual(hoursFor(s, h, "2026-12-11"), [{ start: 360, end: 480 }, { start: 540, end: 600 }]);
  assert.deepEqual(hoursFor(s, h, "2026-12-12"), [{ start: 480, end: 540 }, { start: 660, end: 900 }]);
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) assert.deepEqual(hoursFor(s,h,date), []);
  assert.deepEqual(hoursFor(s,h,"2026-12-22"), [{start:360,end:480},{start:540,end:780}]);
  assert.deepEqual(hoursFor(s,h,"2026-12-28"), [{start:660,end:900}]);
  assert.deepEqual(hoursFor(s,h,"2027-01-03"), [{start:540,end:780}]);
  assert.equal(hoursFor(s,h,"2027-02-01"), null);
  const a = section(output, fj), k = a.hours[0];
  assert.deepEqual(hoursFor(a,k,"2026-12-15"), [{start:1080,end:1260}]);
  assert.deepEqual(hoursFor(a,k,"2026-12-12"), [{start:600,end:720}]);
  assert.equal(hoursFor(a,k,"2026-12-26"), null);
  const search = (venue, date, minute, length = 0) => findFacilities(
    [get(output,venue)], { ...initialFilters(), length, plan: {date, minute, duration: 30, length} }, "name", undefined, now, true);
  assert.equal(search(aaby,"2026-12-22",550).length,1);
  assert.equal(search(aaby,"2026-12-22",550,25).length,0);
  assert.equal(search(fj,"2026-12-15",1090).length,1);
  assert.equal(search(fj,"2026-12-15",1090,25).length,0);
});

test("Jetsmark treats member-only mornings and club-sharing separately from public visits", async () => {
  const { output } = await refresh(), j = section(output,jets);
  const [normal, play, morning] = j.hours;
  const visit = (date, minute, duration, length = 25) => findFacilities(
    [get(output,jets)], { ...initialFilters(), length, plan: {date, minute, duration, length} }, "name", undefined, now, true);
  assert.equal(visit("2026-12-14", 945, 30).length, 1);
  assert.equal(visit("2026-12-16", 1050, 30).length, 1);
  assert.equal(visit("2026-12-16", 380, 30).length, 0);
  assert.equal(visit("2026-12-11", 400, 30).length, 0);
  assert.equal(visit("2026-12-14", 945, 30, 50).length, 0);
  assert.equal(visit("2026-12-26", 750, 30).length, 0);
  assert.equal(hoursFor(j,play,"2026-12-26"), null);
  assert.equal(hoursFor(j,morning,"2026-12-16")[0].restricted, true);
  assert.match(normal.notes.join(" "), /Varmtvandsbassinet kan være reserveret/u);
  assert.equal(plannedSwimWindows(j,normal,now,{date:"2026-12-14", minute:945,duration:30})[0].lastEntry, undefined);
  assert.equal(JSON.stringify(j.schedules), JSON.stringify(section(seed,jets).schedules));
});

test("missing, altered or expired operator evidence keeps last-good exact while other hosts advance", async () => {
  const { output: prior } = await refresh();
  const next = new Date("2026-12-11T01:00:00Z");
  const change = (origin, old, newer) => (url, html) => url === origin ? html.replace(old,newer) : html;
  for (const [v, scenario] of [
    [aaby,{ reject: christmas }],
    [aaby,{ rewrite: change(christmas,"Åbningstider Julen 2026","Åbningstider Julen 2025") }],
    [aaby,{ rewrite: change(christmas,"kl. 11 – 15","kl. 11 – 16") }],
    [fj,{ reject: fj.url }],
    [fj,{ rewrite: change(fj.url,"Billetpriser:","Medlemmer") }],
    [jets,{ rewrite: change(jets.url,"kun for gæster med et aktivt abonnement","åben for alle") }],
    [jets,{ rewrite: change(jets.url,"17.00 - 21.00","17.00 - 22.00") }],
  ]) {
    const { output, report } = await refresh(prior,{ at:next,...scenario });
    assert.ok(report.length);
    assert.deepEqual(get(output,v),get(prior,v));
    assert.equal(output.facilities.filter(row => row.id !== v.id && row.sections[0].sources.hours.checkedAt === next.toISOString()).length,2);
  }
  const overdue = await refresh(prior,{at:new Date("2027-02-01T10:00:00Z")});
  assert.deepEqual(overdue.output.facilities,prior.facilities);
});
