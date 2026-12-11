import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { funenPoolHours, munkeboPoster } from "../scripts/funen-pool-hours.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const [haarby, munkebo] = funenPoolHours;
const sibling = "dk-oelstykke-svoemmehal";
const now = new Date("2026-12-11T09:00:00Z");
const later = new Date("2026-12-11T09:15:00Z");
const get = (snapshot, id) => snapshot.facilities.find(f => f.id === id);
const section = (snapshot, id) => get(snapshot, id).sections[0];

test("Only exact Funen indoor venues are registered, and unreviewed sources cannot populate hours", async () => {
  const cat = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  for (const pool of funenPoolHours) {
    assert.equal(danishPools.find(p => p.id === pool.id), pool);
    const facility = get(cat, pool.id), indoor = facility.sections[0];
    const source = { url: pool.url, checkedAt: now.toISOString() };
    assert.throws(() => pool.parse("", source, pool.id), /not verified/u);
    await assert.rejects(pool.extra({ html: "", facility, section: indoor, source }), /page identity/u);
    await assert.rejects(pool.extra({ html: "", facility: { ...facility, municipalityCode: "851" }, section: indoor, source }), /venue identity/u);
  }
});

test("Actual Haarby, Munkebo and independent Ølstykke replay from immutable DK",
  { skip: !process.env.FUNEN_LIVE }, async () => {
    const root = "https://voltura.se/swim/data/dk/";
    const { release: current } = await (await fetch(root + "current.v1.json")).json();
    const release = process.env.FUNEN_REPLAY_RELEASE ?? current;
    const r = await fetch(root + "releases/" + release + "/catalog.v1.json");
    assert.equal(r.status, 200);
    const prior = await r.json();
    const ids = [haarby.id, munkebo.id, sibling];
    const clean = { ...prior, cardThumbnails: undefined, facilities: ids.map(id => get(prior, id)) };
    const fixtures = new Map(), diagnostics = [];
    const real = async (url, opts) => {
      if (!fixtures.has(url)) fixtures.set(url, fetch(url, opts));
      return (await fixtures.get(url)).clone();
    };
    const run = (base, at, fetchImpl = real) => refreshNordicCatalogue(base, { now: at, fetchImpl, report: line => diagnostics.push(line) });
    const first = await run(clean, now);
    for (const id of ids) {
      assert.equal(section(first, id).sources.hours.checkedAt, now.toISOString(), diagnostics.join("\n"));
      for (const key of ["photos", "pools", "visit", "website", "booking", "amenities", "admission", "closure", "schedules"]) {
        assert.deepEqual(section(first, id)[key], section(clean, id)[key], id + " " + key);
      }
    }
    const h = section(first, haarby.id), m = section(first, munkebo.id);
    assert.deepEqual(hoursFor(h, h.hours[0], "2026-12-14"), [{ start:350,end:465 }, { start:570,end:675 }, { start:1140,end:1245 }]);
    assert.deepEqual(hoursFor(h, h.hours[0], "2026-12-23"), [{ start:350,end:465 }, { start:600,end:825 }, { start:1140,end:1245 }]);
    assert.deepEqual(hoursFor(h, h.hours[0], "2027-01-02"), [{ start:600,end:825 }]);
    assert.deepEqual(hoursFor(h, h.hours[0], "2027-01-03"), [{ start:600,end:945 }]);
    assert.equal(hoursFor(h, h.hours[0], "2027-01-04"), null);
    assert.equal(hoursFor(h, h.hours[1], "2026-12-23"), null);
    for (const date of ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) {
      assert.deepEqual(hoursFor(h, h.hours[0], date), []);
      assert.deepEqual(hoursFor(h, h.hours[1], date), []);
    }
    assert.equal(m.sources.hoursSupplement.url, munkeboPoster);
    assert.deepEqual(hoursFor(m, m.hours[0], "2026-12-24"), [{ start:390,end:720 }]);
    assert.equal(hoursFor(m, m.hours[1], "2026-12-24"), null);
    assert.match(m.hours[0].notes.join(" "), /24\. december kl\. 11\.25/u);
    assert.deepEqual(hoursFor(m, m.hours[0], "2026-12-29"), [{ start:420,end:780 }]);
    assert.deepEqual(hoursFor(m, m.hours[0], "2026-12-31"), []);
    assert.equal(hoursFor(m, m.hours[0], "2027-01-01"), null);
    const plan = (s, date, minute) => plannedSwimWindows(s, s.hours[0], now, { date, minute, duration:15 });
    assert.deepEqual(plan(h, "2026-12-21", 365), []);
    assert.deepEqual(plan(m, "2026-12-24", 480), []);
    validateMarketCatalogue("dk", first);
    const same = await run(first, later);
    for (const id of ids) assert.equal(section(same, id).sources.hours.checkedAt, later.toISOString(), diagnostics.join("\n"));

    for (const [pool, sourceUrl, change] of [
      [haarby, haarby.url, html => html.replace("</body>", "<aside><h3>22. december</h3><div><p>Lukket hele dagen.</p></div></aside></body>")],
      [haarby, "https://haarby-hallerne.dk/svoemmehal.aspx", html => html.replace("</body>", '</body><aside><img src="/replacement-calendar.png"></aside>')],
      [munkebo, munkebo.url, html => html.replace("Kalender_2026_a4.png", "Kalender_2026_revised.png")],
      [munkebo, "https://www.kertemindesport.dk/aabningstider/", html => html.replace("</body>", "<aside><h3>24. december</h3><p>Lukket.</p></aside></body>")],
      [munkebo, "https://www.kertemindesport.dk/portfolio/svoemmehal/", html => html.replace("</body>", "<aside><h3>24. december</h3><p>Lukket.</p></aside></body>")],
      [munkebo, munkeboPoster],
    ]) {
      const original = await fixtures.get(sourceUrl);
      assert.equal(original.status, 200);
      const html = change ? await original.clone().text() : null;
      const altered = change ? change(html) : Uint8Array.of(1,2,3);
      if (change) assert.notEqual(altered, html);
      let injected = false;
      const failed = await run(first, later, (url, opts) => {
        if (url !== sourceUrl) return real(url, opts);
        injected = true;
        const response = new Response(altered, { headers: original.headers });
        Object.defineProperty(response, "url", { value: url });
        return response;
      });
      assert.equal(injected, true);
      assert.deepEqual(get(failed, pool.id), get(first, pool.id), sourceUrl);
      for (const id of ids.filter(id => id !== pool.id)) assert.equal(section(failed, id).sources.hours.checkedAt, later.toISOString());
    }
    for (const pool of funenPoolHours) {
      const altered = structuredClone(first), owned = section(altered, pool.id);
      owned.exceptions.push({ from:"2026-12-20",to:"2026-12-20",kind:"swim",intervals:[] });
      const protectedCatalogue = await run(altered, later);
      assert.deepEqual(get(protectedCatalogue, pool.id), get(altered, pool.id));
      for (const id of ids.filter(id => id !== pool.id)) assert.equal(section(protectedCatalogue, id).sources.hours.checkedAt, later.toISOString());
    }
    console.log("Funen immutable DK release:", release);
  });
