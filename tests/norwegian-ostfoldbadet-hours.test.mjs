import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { ostfoldbadetPool } from "../scripts/norwegian-ostfoldbadet-hours.mjs";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const { id, url, parse } = ostfoldbadetPool;
const now = new Date("2026-12-11T01:06:00Z");
const source = { url: url(id), checkedAt: now.toISOString() };
const table = rows => "<table><tbody>" + rows.map(row => "<tr>" + row.map(value => "<td>" + value + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
const fixture = `<head><link rel="canonical" href="${source.url}"></head>
<main><h3>Åpningstider</h3>
<h3><strong>Ordinære åpningstider badeland (*avvikende på cafè)</strong></h3>
${table([["Mandag", "15 – 21"], ["Tirsdag og torsdag", "6 – 21"], ["Onsdag og fredag", "10 – 21"], ["Lørdag og søndag", "10 – 18"]])}
<p>Årskortinnehavere (fra 18 år) og medlemmer på treningssenteret har tilgang til å svømme i badeland alle dager i badelandets åpningstid, men onsdag, fredag, lørdag og søndag fra kl. 08:15 (selvom badeland ikke åpner før kl. 10). Avvik, 26.des kl. 11.15 og 1.jan fra kl. 10</p>
<p>Åpent alle dager unntatt: 17.mai og 23.-25.desember</p>
<p>I uke 34 er vi stengt for vedlikehold</p>
<h3>Julens åpningstider</h3>
${table([["", "", ""], ["21.desember", "", "10 – 21"], ["22.desember", "", "6 – 21"],
  ["23. – 25. desember", "", "Stengt"], ["26. desember", "", "12 – 18"], ["27. – 30. desember", "", "10 – 18"],
  ["31. desember", "", "10 – 16"], ["1. januar", "", "12 – 18"], ["2. januar", "", "10 – 18"]])}
<h3>Vinterferien uke 8 (22. – 28.februar)</h3><h3>Påsken (21. – 29.mars)</h3>
<h3>Åpningstider 1.mai og 6.mai</h3>${table([["1.mai og 6.mai (kristi himmelfartsdag)", "10 – 18"]])}
<h3>Åpningstider café</h3>${table([["Mandag", "15 – 19.30"]])}</main>`;

test("Østfoldbadet publishes the public facility timetable without cafe hours, member access, a gate, or a pool claim", () => {
  assert.equal(norwegianPools.filter(pool => pool.id === id).length, 1);
  const section = { ...parse(fixture, source, id), holidays: [] };
  assert.equal(section.hours.length, 1);
  const [swim] = section.hours;
  assert.equal(swim.facilityOnly, true);
  assert.equal(swim.poolLength, undefined);
  assert.equal(swim.poolName, undefined);
  assert.deepEqual(hoursFor(section, swim, "2026-12-14"), [{ start: 900, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-16"), [{ start: 600, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-21"), [{ start: 600, end: 1260 }]);
  for (const date of ["2026-12-23", "2026-12-24", "2026-12-25"]) assert.deepEqual(hoursFor(section, swim, date), []);
  for (const date of ["2026-12-26", "2027-01-01"]) {
    assert.deepEqual(hoursFor(section, swim, date), [{ start: 720, end: 1080 }]);
    assert.deepEqual(plannedSwimWindows(section, swim, now, { date, minute: 675, duration: 30 }), []);
    assert.deepEqual(plannedSwimWindows(section, swim, now, { date, minute: 720, duration: 30 }),
      [{ start: 720, end: 1080, swimFrom: 720, lastEntry: undefined }]);
  }
  assert.deepEqual(hoursFor(section, swim, "2026-12-30"), [{ start: 600, end: 1080 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-31"), [{ start: 600, end: 960 }]);
  assert.deepEqual(hoursFor(section, swim, "2027-01-03"), [{ start: 600, end: 1080 }]);
  assert.equal(hoursFor(section, swim, "2027-01-04"), null);
});

test("Østfoldbadet rejects a different year marker, concurrent update, or expired Oslo edition", () => {
  for (const body of [fixture.replace("21. – 29.mars", "9. – 17.april"),
    fixture.replace("kristi himmelfartsdag", "offentlig fridag"), fixture.replace("22. – 28.februar", "21. – 27.februar"),
    fixture.replace("<h3>Vinterferien", "<p>Oppdatert: 26. desember åpner badeland kl. 13.00.</p><h3>Vinterferien"),
    fixture.replace("<h3>Julens åpningstider</h3>", "<h3 hidden>Julens åpningstider</h3>")]) {
    assert.throws(() => parse(body, source, id), /changed/u);
  }
  assert.throws(() => parse(fixture, { ...source, checkedAt: "2027-01-03T23:00:00Z" }, id), /edition/u);
});

test("Østfoldbadet collector leaves the original facility proof and timestamp intact on drift, expiry, or outage", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  const old = { ...seed, facilities: seed.facilities.filter(facility => facility.id === id) };
  assert.equal(old.facilities.length, 1);
  const refresh = (data, instant, body, status = 200) => refreshNordicCatalogue(data, {
    now: instant, report() {},
    fetchImpl: async requested => {
      assert.equal(requested, source.url);
      return new Response(body, { status, headers: { "content-type": "text/html" } });
    },
  });
  const result = await refresh(old, now, fixture);
  const section = result.facilities[0].sections[0];
  assert.equal(section.sources.hours.checkedAt, now.toISOString());
  assert.equal(section.hours.length, 1);
  assert.deepEqual(section.pools, old.facilities[0].sections[0].pools);
  const later = new Date("2026-12-11T02:03:00Z");
  for (const [body, status, instant] of [
    [fixture.replace("15 – 21", "15 – 20"), 200, later],
    [fixture.replace("</main>", "<p>Midlertidig stengt</p></main>"), 200, later],
    ["source unavailable", 503, later],
    [fixture, 200, new Date("2027-01-03T23:00:00Z")],
  ]) {
    assert.deepEqual((await refresh(result, instant, body, status)).facilities[0].sections[0], section);
  }
});
