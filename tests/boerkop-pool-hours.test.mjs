import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { registerHooks } from "node:module";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { boerkopPool as pool } from "../scripts/boerkop-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const now = new Date("2026-12-11T09:00:00Z");
const later = new Date("2026-12-11T09:15:00Z");
const root = "https://voltura.se/swim/data/dk/";
const old = pool.url.replace("/fritid-og-faellesskaber/", "/oplevelser/idraet-og-fritid/");
const siblingId = "dk-oelstykke-svoemmehal";
const get = (snapshot, id = pool.id) => snapshot.facilities.find(facility => facility.id === id);
const section = (snapshot, id) => get(snapshot, id).sections[0];

test("Børkop refuses another venue, missing evidence, and later operating editions", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const source = { url: pool.url, checkedAt: now.toISOString() };
  const facility = get(seed), reviewedSection = section(seed);
  assert.throws(() => pool.parse("", source, pool.id, true), /canonical venue identity/);
  assert.throws(() => pool.parse("", source, "different-facility", true), /record not verified/);
  assert.throws(() => pool.parse("", source, pool.id), /record not verified/);
  assert.throws(() => pool.extra({ source, facility, section: { ...reviewedSection, website: old } }), /catalogue identity/);
  assert.throws(() => pool.extra({ source, facility, section: { ...reviewedSection, reservationOnly: true } }), /catalogue identity/);
  assert.throws(() => pool.extra({ source: { ...source, checkedAt: "2027-01-01T23:00:00Z" }, facility, section: reviewedSection }), /expired/);
});

test("Børkop accepts only the independently reviewed exact additional warm basin",async()=>{
  const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  const f=get(seed),s=f.sections[0],source={url:pool.url,checkedAt:"2026-12-31T12:00:00Z"};
  s.pools=[{name:"25 m bassin",kind:"lap",length:25},{name:"Varmtvandsbassin",kind:"leisure",temperature:[32,32],
    temperatureSource:{url:"https://www.visitdenmark.dk/danmark/explore/boerkop-svoemmehal-gdk1077835",checkedAt:"2026-12-31T09:58:00Z"}}];
  assert.equal(pool.extra({source,facility:f,section:s}),true);
  s.pools[1].temperature=[33,33];assert.throws(()=>pool.extra({source,facility:f,section:s}),/catalogue identity/);
});

test("Actual Børkop and Ølstykke replay preserves failed records while healthy neighbours advance",
  { skip: !process.env.BOERKOP_LIVE }, async () => {
    const headers = { "user-agent": "VolturaSwim/1.0 (+https://swim.voltura.se)" };
    const [page, alias, directory, pointer] = await Promise.all(
      [pool.url, old, new URL("..", pool.url).href, root + "current.v1.json"].map(url => fetch(url, { headers })));
    assert.equal(page.status, 200);
    assert.equal(page.url, pool.url);
    assert.equal(alias.url, pool.url);
    const html = await page.text();
    assert.match(await directory.text(), /href="\/da\/fritid-og-faellesskaber\/svoemmehaller-og-friluftsbade\/boerkop-svoemmehal\/"/u);
    const { release: current } = await pointer.json();
    const release = process.env.BOERKOP_REPLAY_RELEASE || current;
    const publicResponse = await fetch(root + "releases/" + release + "/catalog.v1.json", { headers });
    assert.equal(publicResponse.status, 200);
    const prior = await publicResponse.json();
    const snapshot = { ...prior, cardThumbnails: undefined, facilities: [get(prior), get(prior, siblingId)] };
    const pinned = new Map();
    const collect = (base, at, override) => refreshNordicCatalogue(base, {
      now: at, report() {},
      fetchImpl: async (url, options) => {
        if (url === pool.url) return override ?? new Response(html, { headers: { "content-type": "text/html" } });
        if (!pinned.has(url)) pinned.set(url, fetch(url, options));
        return (await pinned.get(url)).clone();
      },
    });
    const first = await collect(snapshot, now);
    const entry = section(first);
    const [water, gate] = entry.hours;
    assert.equal(entry.sources.hours.checkedAt, now.toISOString());
    assert.equal(section(first, siblingId).sources.hours.checkedAt, now.toISOString());
    for (const field of ["photos", "pools", "visit", "website", "booking", "amenities", "admission", "closure", "schedules"]) {
      assert.deepEqual(entry[field], section(snapshot)[field], field);
    }
    const span = (start, end) => [{ start, end }];
    assert.deepEqual(hoursFor(entry, water, "2026-12-14"), [{ start: 420, end: 465 }, { start: 720, end: 930 }]);
    assert.deepEqual(hoursFor(entry, gate, "2026-12-14"), [{ start: 420, end: 450 }, { start: 720, end: 900 }]);
    assert.deepEqual(hoursFor(entry, water, "2026-12-16"), span(420, 465));
    assert.deepEqual(hoursFor(entry, gate, "2026-12-16"), span(420, 450));
    assert.deepEqual(hoursFor(entry, water, "2026-12-15")[0], { start: 840, end: 1200 });
    assert.equal(hoursFor(entry, gate, "2026-12-15"), null);
    assert.match(gate.notes.join(" "), /21\.00 gælder kun voksentiden fra kl\. 20\.00/u);
    assert.match(water.notes.join(" "), /op af vandet før voksentiden, er ikke særskilt oplyst/u);
    for (const minute of [860, 900, 1140, 1170]) {
      const at = { date: "2026-12-15", minute };
      const status = availability(get(first), now, true, [entry], at);
      assert.equal(status.kind, "unconfirmed");
      assert.notEqual(status.date, "2026-12-16");
      const filters = { ...initialFilters(), plan: { ...at, duration: 15 } };
      const facilities = [get(first)];
      const [directory] = findFacilities(facilities, filters, "name", undefined, now, true, undefined, { includeOutsideHours: true });
      assert.equal(directory.status.kind, "unconfirmed");
      assert.deepEqual(findFacilities(facilities, filters, "name", undefined, now, true), []);
      assert.deepEqual(plannedSwimWindows(entry, water, now, { ...at, duration: 15 }), []);
    }
    assert.deepEqual(hoursFor(entry, water, "2026-12-15")[1], { start: 1200, end: 1290, restricted: true, note: "Kun for voksne" });
    assert.deepEqual(hoursFor(entry, gate, "2026-12-18")[0], { start: 420, end: 540, restricted: true, note: "Kun for voksne" });
    assert.deepEqual(plannedSwimWindows(entry, water, now, { date: "2026-12-14", minute: 449, duration: 16 })
      .map(({ swimFrom, end }) => [swimFrom, end]), [[449, 465]]);
    for (const [date, minute] of [["2026-12-14", 450], ["2026-12-15", 1140], ["2026-12-15", 1210], ["2026-12-18", 450]]) {
      assert.deepEqual(plannedSwimWindows(entry, water, now, { date, minute, duration: 15 }), []);
    }
    for (const date of ["2026-12-21", "2026-12-24", "2026-12-31", "2027-01-01"]) {
      assert.equal(availability(get(first), now, true, [entry], { date, minute: 720 }).kind, "closed");
    }
    assert.equal(hoursFor(entry, water, "2027-01-02"), null);
    for (const changed of [
      html.replace("21. december 2026 til 1. januar 2027", "23. december 2026 til 1. januar 2027"),
      html.replace("</main>", "<aside><h3>20. december</h3><div><p>Lukket.</p></div></aside></main>"),
      html.replace("</main>", "</main><aside><h3>20. december</h3><p>Lukket.</p></aside>"),
      html.replace("</main>", '</main><aside><img src="/media/revised-hours.png"></aside>'),
    ]) {
      assert.notEqual(changed, html);
      const refreshed = await collect(first, later, new Response(changed, { headers: { "content-type": "text/html" } }));
      assert.deepEqual(get(refreshed), get(first));
      assert.equal(section(refreshed, siblingId).sources.hours.checkedAt, later.toISOString());
    }
    for (const mutate of [
      facility => { facility.operator = "Aalborg Kommune"; facility.municipality = "Aalborg"; facility.municipalityCode = "851"; },
      facility => { facility.sections[0].pools = [{ name: "Replacement", length: 12, kind: "lap" }]; },
      facility => { facility.sections[0].exceptions.push({ from: "2026-12-20", to: "2026-12-20", kind: "swim", intervals: [] }); },
      facility => { facility.sections[0].hours[0].week[1][0].end = 1180; },
    ]) {
      const conflict = structuredClone(first);
      mutate(get(conflict));
      const retained = await collect(conflict, later);
      assert.deepEqual(get(retained), get(conflict));
      assert.equal(section(retained, siblingId).sources.hours.checkedAt, later.toISOString());
    }
    const healthy = await collect(first, later);
    assert.equal(section(healthy).sources.hours.checkedAt, later.toISOString());
    const expired = await collect(first, new Date("2027-01-02T09:00:00Z"));
    assert.deepEqual(get(expired), get(first));
    console.log("Børkop immutable release:", release);
  });
