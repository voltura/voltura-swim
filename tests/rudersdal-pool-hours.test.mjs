import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { load } from "cheerio";
import { rudersdalPools } from "../scripts/rudersdal-pool-hours.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const [birk, rund] = rudersdalPools;
const at = new Date("2026-12-11T02:11:00Z");
const getSource = pool => ({ url: pool.url, checkedAt: at.toISOString() });
const fixtures = new Map(await Promise.all(rudersdalPools.map(async e => [e.id,
  await readFile(new URL(`./fixtures/rudersdal/${e.id}.html`, import.meta.url), "utf8")])));
const fixture = e => fixtures.get(e.id);
const closure = html => html.replace("</main>",
  "<article><p>Midlertidigt lukket: bassinet er lukket fredag 11. december.</p></article></main>");
const datedNotice = (html, message) => html.replace("</main>",
  `<article><h3>Fredag 11. december</h3><p>${message}</p></article></main>`);
const parse = e => ({ ...e.parse(fixture(e), getSource(e), e.id), holidays: [] });
const range = (start, end) => [{ start, end }];

test("Rudersdal separates regular last entry and water-out for two facility-only public programmes", () => {
  const b = parse(birk), r = parse(rund);
  assert.deepEqual(b.hours.map(h => h.kind), ["swim", "entry"]);
  assert.deepEqual(r.hours.map(h => h.kind), ["swim", "entry"]);
  for (const section of [b, r]) {
    const [swim] = section.hours;
    assert.equal(swim.facilityOnly, true);
    assert.equal(swim.poolLength, undefined);
    assert.equal(swim.poolName, undefined);
  }
  assert.deepEqual(hoursFor(b, b.hours[0], "2026-12-15"), range(360, 900));
  assert.deepEqual(hoursFor(b, b.hours[1], "2026-12-15"), range(360, 870));
  assert.deepEqual(hoursFor(b, b.hours[0], "2026-12-19"), []);
  assert.deepEqual(hoursFor(b, b.hours[0], "2026-12-20"), [{ start: 420, end: 630 }, { start: 900, end: 1050 }]);
  assert.deepEqual(hoursFor(r, r.hours[0], "2026-12-17"), range(390, 585));
  assert.deepEqual(hoursFor(r, r.hours[1], "2026-12-17"), range(390, 540));
  assert.deepEqual(hoursFor(r, r.hours[0], "2026-12-16"), [{ start: 390, end: 705 }, { start: 900, end: 1155 }]);
  assert.equal(hoursFor(r, r.hours[0], "2027-01-18"), null);
});

test("Rudersdal Christmas only confirms the published ticket windows and explicit closures", () => {
  const b = parse(birk), r = parse(rund);
  for (const s of [b, r]) {
    const [swim, entry] = s.hours;
    assert.equal(hoursFor(s, swim, "2026-12-23"), null);
    assert.deepEqual(plannedSwimWindows(s, swim, at, { date: "2026-12-23", minute: 480, duration: 30 }), []);
    for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
      assert.deepEqual(hoursFor(s, swim, date), []);
      assert.deepEqual(hoursFor(s, entry, date), []);
    }
    for (const date of ["2027-01-02", "2027-01-03"]) {
      assert.equal(hoursFor(s, swim, date), null);
      assert.equal(hoursFor(s, entry, date), null);
    }
  }
  assert.deepEqual(hoursFor(b, b.hours[1], "2026-12-23"), range(480, 780));
  assert.deepEqual(hoursFor(r, r.hours[1], "2026-12-23"), range(390, 660));
  assert.deepEqual(hoursFor(b, b.hours[0], "2026-12-29"), []);
  assert.equal(hoursFor(r, r.hours[0], "2026-12-29"), null);
  assert.deepEqual(hoursFor(r, r.hours[1], "2026-12-29"), range(480, 900));
});

test("Rudersdal Jan 2 ordinary edition removes only the elapsed holiday's unconfirmed weekend rows", () => {
  for (const pool of rudersdalPools) {
    const $ = load(fixture(pool));
    $("h2").filter((_,h) => $(h).text().trim()==="Åbningstider i julen 2026").closest("article").remove();
    const html=$.html(), source={url:pool.url,checkedAt:"2027-01-02T04:14:00Z"};
    const before=parse(pool), after={...pool.parse(html,source,pool.id),holidays:[]};
    assert.deepEqual(after.hours.map(h=>h.week),before.hours.map(h=>h.week));
    assert.deepEqual(after.exceptions,before.exceptions.filter(e=>e.from<"2027-01-02"));
    assert.deepEqual(hoursFor(after,after.hours[0],"2027-01-02"),pool===birk?[]:range(480,945));
    assert.deepEqual(hoursFor(after,after.hours[0],"2027-01-03"),pool===birk?[{start:420,end:630},{start:900,end:1050}]:range(480,945));
    assert.throws(()=>pool.parse(html,{...source,checkedAt:"2027-01-01T04:14:00Z"},pool.id),/changed/u);
    assert.throws(()=>pool.parse(html.replace("</main>","<aside><h3>Lørdag 2. januar</h3><p>Ingen offentlig svømning.</p></aside></main>"),source,pool.id),/changed/u);
  }
});

test("Rudersdal fails closed when displayed evidence changes, duplicates, disappears or expires", () => {
  const f = fixture(rund), source = getSource(rund);
  for (const changed of [
    f.replace("06.30 - 10.00", "06.30 - 11.00"),
    f.replace("15 minutter", "30 minutter"),
    f.replace("Billetsalget lukker en time", "Billetsalget lukker 45 minutter"),
    f.replace("</ul>", "<li>D. 27/12 holder Rundforbi lukket.</li></ul>"),
    f.replace("</table>", "<tr><td>Mandag</td><td>08.00-11.00</td></tr></table>"),
    f.replace("<h2>Åbningstider i julen 2026", "<h2 hidden>Åbningstider i julen 2026"),
    f.replace("<h2>Åbningstider</h2>", "<h2>Åbningstider</h2><h2>Åbningstider</h2>"),
    f.replace("<article> <h2>Åbningstider</h2>", "<article><p>Ændret svømmetid.</p></article><article> <h2>Åbningstider</h2>"),
    f.replace("</main>", "<article><h2>Nye åbningstider</h2><p>09.00–10.00.</p></article></main>"),
    closure(f),
    datedNotice(f, "Ingen offentlig svømning."),
    datedNotice(f, "Billetsalget lukker tidligere end normalt."),
    f.replace("</main>", "<aside><div>Fredag <strong>ændres åbningstiden</strong> til kl. 12.30.</div></aside></main>"),
    f.replace("</main>", "<article><h2>Stævner i svømmehallen</h2><p>Her kan du se, hvor der er planlagt stævner i svømmehallerne, som gør at svømmehallen er lukket. Lukket 11/12.</p></article></main>"),
  ]) assert.throws(() => rund.parse(changed, source, rund.id), /changed/);
  assert.throws(() => rund.parse(f, { ...source, checkedAt: "2027-01-17T23:00:00Z" }, rund.id), /edition/);
  assert.throws(() => rund.parse(f, source, "toString"), /venue/);
  assert.throws(() => birk.parse(f, getSource(birk), birk.id), /identity/);
});

test("Rudersdal Nordic refresh keeps last-good evidence for the failed venue and updates its sibling", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const old = { ...seed, facilities: seed.facilities.filter(a => fixtures.has(a.id)), cardThumbnails: undefined };
  assert.equal(old.facilities.length, 2);
  assert.deepEqual(danishPools.filter(row => fixtures.has(row.id)), rudersdalPools);
  const byId = (data, id) => data.facilities.find(a => a.id === id).sections[0];
  const refresh = (data, now, breakBirk) => refreshNordicCatalogue(data, { now, report() {},
    fetchImpl: async requested => {
      const e = rudersdalPools.find(row => row.url === requested);
      assert.ok(e);
      const body = breakBirk && e === birk ? datedNotice(fixture(e), breakBirk) : fixture(e);
      return new Response(body, { headers: { "content-type": "text/html" } });
    },
  });
  const good = await refresh(old, at, false);
  for (const e of rudersdalPools) {
    const section = byId(good, e.id);
    assert.equal(section.sources.hours.checkedAt, at.toISOString());
    assert.equal(section.hours.length, 2);
    assert.deepEqual(section.pools, byId(old, e.id).pools);
  }
  const later = new Date("2026-12-11T02:42:00Z");
  for (const notice of ["Ingen offentlig svømning.", "Billetsalget lukker tidligere end normalt."]) {
    const result = await refresh(good, later, notice);
    assert.deepEqual(byId(result, birk.id), byId(good, birk.id));
    assert.equal(byId(result, rund.id).sources.hours.checkedAt, later.toISOString());
  }
});
