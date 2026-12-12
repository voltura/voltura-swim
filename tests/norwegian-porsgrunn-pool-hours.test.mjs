import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { porsgrunnPools } from "../scripts/norwegian-porsgrunn-pool-hours.mjs";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const [kjolnes, stridsklev] = porsgrunnPools;
const url = kjolnes.url(kjolnes.id), calendarUrl = kjolnes.extraUrl;
const stamp = "2026-12-11T04:30:00Z", at = new Date(stamp);
const [hall, calendar] = await Promise.all(["hours", "dec"].map(name =>
  readFile(new URL(`./fixtures/porsgrunn-hours/${name}.html`, import.meta.url), "utf8")));
const source = {url, checkedAt: stamp};
const parse = (pool, a = hall, b = calendar, checked = source) => pool.parse(a, checked, pool.id, b);
const minutes = (start, end) => ({ start, end });
const section = (catalogue, pool) => catalogue.facilities.find(f => f.id === pool.id).sections[0];

test("both 2026 water-only schedules retain the water-out rule and no arrival certainty", () => {
  for (const pool of porsgrunnPools) {
    const data = parse(pool), [swim, entry] = data.hours;
    assert.equal(norwegianPools.filter(candidate => candidate.id === pool.id).length, 1);
    assert.equal(swim.facilityOnly, true);
    assert.equal(swim.poolKind, undefined);
    assert.equal(swim.poolLength, undefined);
    assert.deepEqual(entry.week, Array(7).fill(null));
    assert.deepEqual(hoursFor(data, swim, "2026-12-11"), [minutes(960,1245)]);
    assert.deepEqual(hoursFor(data, swim, "2026-12-12"), [minutes(660,1005)]);
    assert.deepEqual(plannedSwimWindows(data, swim, at, { date:"2026-12-11", minute:980, duration:15 }), []);
    assert.deepEqual(hoursFor(data, swim, "2026-12-24"), []);
    assert.deepEqual(hoursFor(data, swim, "2026-12-25"), []);
    assert.deepEqual(hoursFor(data, swim, "2026-12-26"), []);
    assert.deepEqual(hoursFor(data, swim, "2026-12-31"), []);
    assert.deepEqual(hoursFor(data, swim, "2027-01-01"), []);
    assert.equal(hoursFor(data, swim, "2027-01-02"), null);
  }
  const kj = parse(kjolnes), st = parse(stridsklev);
  assert.deepEqual(hoursFor(kj, kj.hours[0], "2026-12-16"), [minutes(375,675),minutes(960,1245)]);
  assert.deepEqual(hoursFor(kj, kj.hours[0], "2026-12-23"), [minutes(375,945)]);
  assert.deepEqual(plannedSwimWindows(kj, kj.hours[0], at, {date:"2026-12-23",minute:800,duration:20}), []);
  assert.deepEqual(hoursFor(st, st.hours[0], "2026-12-23"), []);
  assert.throws(() => parse(kjolnes, hall, calendar, {...source,checkedAt:"2026-12-10T22:59:00Z"}), /review window/u);
  assert.throws(() => parse(stridsklev, hall, calendar, {...source,checkedAt:"2027-01-01T23:00:00Z"}), /review window/u);
});

test("visible adjacent conflicts fail closed, but a separately scoped sibling remains usable", () => {
  const local = hall.replace("<h2><strong>Svømmehallen på Stridsklev</strong></h2>",
    "<h3>23. desember</h3><div>Badet er stengt hele dagen.</div><h2><strong>Svømmehallen på Stridsklev</strong></h2>");
  assert.notEqual(local,hall);
  assert.throws(() => parse(kjolnes, local), /Kjølnesbadet section/u);
  assert.doesNotThrow(() => parse(stridsklev, local));
  const alert = hall.replace("</main>", "<aside><h3>Kjølnesbadet, 23. desember</h3><p>Badet holder stengt.</p></aside></main>");
  assert.throws(() => parse(kjolnes, alert), /visible operational notice/u);
  assert.doesNotThrow(() => parse(stridsklev, alert));

  for (const notice of ["Ingen publikumsbading.", "Badet er åpent 12–16.", "12–16"]) {
    const changed = hall.replace("</main>",
      "<aside><h3>Kjølnesbadet, 23. desember</h3><p>" + notice + "</p></aside></main>");
    assert.throws(() => parse(kjolnes, changed), /visible operational notice/u);
    assert.doesNotThrow(() => parse(stridsklev, changed));
  }
  const youth = "<aside><h3>Stridsklev fritidssenter, 23. desember</h3><p>Åpent 12–16.</p></aside>";
  for (const pool of porsgrunnPools) assert.doesNotThrow(() => parse(pool, hall.replace("</main>", youth + "</main>")));
  assert.doesNotThrow(() => parse(kjolnes, hall, calendar.replace("</main>", youth + "</main>")));
  const both = hall.replace("</body>", "<aside role=alert><h3>Juleferien</h3><p>Svømmehallene holder stengt til 4. januar.</p></aside></body>");
  for (const pool of porsgrunnPools) assert.throws(() => parse(pool, both), /visible operational notice/u);
  assert.throws(() => parse(kjolnes, hall, calendar.replace("06.15-16.00","06.15-13.00")), /23 December/u);
  assert.throws(() => parse(kjolnes, hall, calendar.replace("</main>","<aside><div>Kjølnesbadet: Stengt 23. desember.</div></aside></main>")), /23 December/u);
  assert.doesNotThrow(() => parse(kjolnes, hall.replace("</body>",
    "<aside hidden>Kjølnesbadet: Stengt 23. desember.</aside></body>")));
});

test("actual importer preserves a failed candidate with old hours and proof, refreshes the sibling independently", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  snapshot.facilities = snapshot.facilities.filter(f => porsgrunnPools.some(p => p.id === f.id));
  delete snapshot.cardThumbnails;
  const later = new Date("2026-12-11T05:10:00Z");
  const run = (base, now, hallHtml = hall, calendarHtml = calendar, status = 200) =>
    refreshNordicCatalogue(base, { now, report(){}, fetchImpl: async requested => {
      assert.ok([url, calendarUrl].includes(requested), requested);
      return new Response(requested === url ? hallHtml : calendarHtml,
        { status: requested === url ? 200 : status, headers: { "content-type":"text/html" } });
    }});
  const first = await run(snapshot, at);
  for (const pool of porsgrunnPools) {
    const before = section(snapshot,pool), after = section(first,pool);
    assert.equal(after.sources.hours.checkedAt, at.toISOString());
    const proof = { available: true, source: { url, checkedAt: at.toISOString() } };
    assert.deepEqual(after.amenities, { ...before.amenities, sauna: proof, classes: proof });
    for (const field of ["pools","booking","photos","admission","visit","holidays","closure"]) {
      assert.deepEqual(after[field], before[field]);
    }
  }
  assert.equal(section(first,kjolnes).sources.hoursSupplement.url, calendarUrl);
  const localConflict = hall.replace("Vanngymnastikk kl. 16.15", "Stengt mandag. Vanngymnastikk kl. 16.15");
  assert.notEqual(localConflict,hall);
  const failedStridsklev = await run(first,later,localConflict);
  assert.deepEqual(section(failedStridsklev,stridsklev),section(first,stridsklev));
  assert.equal(section(failedStridsklev,kjolnes).sources.hours.checkedAt,later.toISOString());
  for (const status of [200,404]) {
    const failedKjolnes = await run(first,later,hall,"missing calendar",status);
    assert.deepEqual(section(failedKjolnes,kjolnes),section(first,kjolnes));
    assert.equal(section(failedKjolnes,stridsklev).sources.hours.checkedAt,later.toISOString());
  }
});
