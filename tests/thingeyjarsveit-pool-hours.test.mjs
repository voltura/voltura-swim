import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { laugumPoolUrl, storutjornumPoolUrl, thingeyjarsveitPoolsUrl } from "../scripts/thingeyjarsveit-pool-hours.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { CHRISTMAS_DATES } from "../scripts/iceland-pool-hours-shared.mjs";
registerHooks({ resolve(s, c, next) {
  return next(c.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(s) ? s + ".ts" : s, c);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const laugum = "is-sundlaugin-laugum", storutjornum = "is-sundlaugin-storutjornum", illugastadir = "is-illugastadir";
const now = new Date("2026-12-11T01:05:00Z");
const base = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
const cohort = { ...base, cardThumbnails: undefined, facilities: base.facilities.filter(f => [laugum, storutjornum, illugastadir].includes(f.id)) };
const city = '<main><div><h3>Sundlaugin á Laugum</h3><a href="' + laugumPoolUrl + '">Opnunartími</a></div>' +
  '<div><h3>Sundlaugin á Stórutjörnum</h3><div>Vetraropnun frá 15. ágúst til 31. Maí, á mánudagskvöldum frá kl. 18:30-19:30 og á fimmtudagskvöldum frá kl. 19:30 - 21:30.</div></div>' +
  '<div><h3>Íþróttamiðstöðin í Reykjahlíð</h3><p>Opening hours in reception: 10:00–20:30</p></div></main>';
const laugumPage = '<h1>Sundlaugin Laugum</h1><div><h3>Afgreiðslutími</h3></div><div><div>' +
  '<p><em>Vetraropnun frá 7. september</em></p><ul><li>Mánudaga – fimmtudaga: 07:30 – 09:30 og 15:00 – 21:30</li>' +
  '<li>Föstudaga: 07:30 – 09:30 og 13:00 – 19:00</li><li>Laugardaga: 12:00 – 16:00</li><li>Sunnudaga: Lokað</li></ul>' +
  '<p>Jól og áramót</p><ul><li>Aðfangadagur – kl. 09:00-12:00</li></ul></div></div>';
const school = '<p>Sundlaug Stórutjarnaskóla er opin almenningi sem hér segir:</p>' +
  '<p>Vetraropnun frá 15. ágúst til 31. maí, á mánudagskvöldum frá kl. 18:30-19:30 og á fimmtudagskvöldum frá kl. 19:30 - 21:30.</p>' +
  '<footer><p>Opnunartími: mánudagskvöld frá kl. 18:30-20:30</p></footer>';
const sources = { [thingeyjarsveitPoolsUrl]: city, [laugumPoolUrl]: laugumPage, [storutjornumPoolUrl]: school };
const get = (snapshot, id) => snapshot.facilities.find(f => f.id === id);
const collect = (seed, { at = now, patches = {}, calls = [] } = {}) => refreshNordicCatalogue(seed, {
  now: at, reviewedSeed: cohort, report() {}, fetchImpl: async url => {
    url = String(url); calls.push(url);
    const html = { ...sources, ...patches }[url];
    return html === null ? new Response("", { status: 404 }) : new Response(html);
  },
});
const water = (section, date) => hoursFor(section, section.hours[0], date);

test("Þingeyjarsveit publishes only facility-level winter public water, without scope or admissions guesses", async () => {
  const calls = [];
  const snapshot = await collect(cohort, { calls });
  assert.equal(calls.filter(url => url === thingeyjarsveitPoolsUrl).length, 1);
  assert.deepEqual(get(snapshot, illugastadir), get(cohort, illugastadir));
  const [pool, schoolPool] = [laugum, storutjornum].map(id => get(snapshot, id).sections[0]);
  assert.deepEqual(water(pool, "2026-12-14"), [{ start: 450, end: 570 }, { start: 900, end: 1290 }]);
  assert.deepEqual(water(pool, "2026-12-18"), [{ start: 450, end: 570 }, { start: 780, end: 1140 }]);
  assert.deepEqual(water(pool, "2026-12-19"), [{ start: 720, end: 960 }]);
  assert.deepEqual(water(pool, "2026-12-20"), []);
  assert.deepEqual(water(schoolPool, "2026-12-14"), [{ start: 1110, end: 1170 }]);
  assert.deepEqual(water(schoolPool, "2026-12-17"), [{ start: 1170, end: 1290 }]);
  assert.deepEqual(water(schoolPool, "2026-12-18"), []);
  for (const [index, section] of [pool, schoolPool].entries()) {
    const id = [laugum, storutjornum][index], venue = get(snapshot, id);
    assert.deepEqual(section.hours.map(group => group.kind), ["swim"]);
    assert.equal(section.hours[0].facilityOnly, true);
    for (const date of [...CHRISTMAS_DATES, "2027-02-01", "2027-07-01"]) assert.equal(water(section, date), null);
    const plan = { date: "2026-12-14", minute: index ? 1110 : 930, duration: 30 };
    const search = (filters = {}) => findFacilities([venue], { ...initialFilters(), ...filters, plan }, "availability", undefined, now, true);
    assert.equal(search().length, 1);
    assert.equal(search({ length: 25 }).length, 0);
    assert.equal(plannedSwimWindows(section, section.hours[0], now, plan)[0].lastEntry, undefined);
    for (const key of ["photos", "pools", "amenities", "booking", "reservationOnly"]) {
      assert.deepEqual(section[key], get(cohort, id).sections[0][key], key);
    }
  }
});

test("Changed primary or shared municipality keeps per-venue last-good hours and stamps", async () => {
  const first = await collect(cohort);
  const at = new Date("2026-12-12T12:00:00Z");
  for (const patches of [{ [thingeyjarsveitPoolsUrl]: null },
    { [thingeyjarsveitPoolsUrl]: city.replace("Sundlaugin á Laugum", "Another venue").replace("31. Maí", "1. Maí") }]) {
    const retry = await collect(first, { at, patches });
    for (const id of [laugum, storutjornum]) assert.deepEqual(get(retry, id), get(first, id));
  }
  const retry = await collect(first, { at, patches: { [storutjornumPoolUrl]: school.replace("18:30-19:30", "18:30-20:30") } });
  assert.deepEqual(get(retry, storutjornum), get(first, storutjornum));
  assert.equal(get(retry, laugum).sections[0].sources.hours.checkedAt, at.toISOString());
  const expired = await collect(first, { at: new Date("2027-02-01T10:00:00Z") });
  for (const id of [laugum, storutjornum]) {
    const expected = structuredClone(get(first, id));
    // The later North Iceland article supplies measurements independently.
    // It must not extend or re-date either municipal timetable.
    if (id === laugum) {
      const temperatureSource = {
        url: "https://www.northiceland.is/en/experiences/bathing-wellness/swimming-pools/laugar-swimming-pool",
        checkedAt: "2026-12-30T05:53:47.684Z",
      };
      // Independent, dated Janus classes are neither public swimming
      // hours nor a renewal of either municipal timetable.
      const programme = {
        url: "https://www.janusheilsuefling.is/heilsuefling/thingeyjarsveit-laugar",
        checkedAt: "2027-01-01T00:05:55.953Z",
      };
      assert.equal(expected.sections[0].amenities.classes.available,null);
      expected.sections[0].amenities.classes = {
        available: true, source: programme,
        guidance: "Janus heilsuefling býður skipulagða styrktar- og þolþjálfun í íþróttamiðstöðinni. Sérskráning og skilmálar hjá Janusi; venjulegur sundmiði staðfestir ekki aðgang.",
      };
      expected.sections[0].visit.links.push({title:"Janus heilsuefling – æfingaáætlun og skráning",url:programme.url});
      // A separate physical review at Laugum is newer than the last-good
      // timetable stamps. Preserve the full-object regression below.
      assert.equal(expected.sections[0].amenities.divingTower, undefined);
      expected.sections[0].amenities.divingTower = {
        available: false,
        source: {
          url: "https://www.thingeyjarsveit.is/is/thjonusta/stofnanir/sundlaugar-og-ithrottahus/sundlaugin-a-laugum",
          checkedAt: "2027-01-02T11:11:10.423Z",
        },
        validTo: "2027-06-30",
        guidance: "Þingeyjarsveit lýsir 25 m laug, tveimur heitum pottum og vaðlaug við íþróttahöllina á Laugum. Myndir af allri afmarkaðri laugaraðstöðunni sýna lága bakka og startpalla en engan fastan stökkturn. Startpallar eru ekki stökkturnar. Ekki leyfi til stökkva eða köfunar.",
      };
      const pools = expected.sections[0].pools;
      Object.assign(pools[0], { temperatureApproximate: 30, temperatureSource });
      pools.push(
        { name: "Heitur pottur 40 °C", kind: "leisure", temperature: [40, 40], temperatureSource },
        { name: "Annar heitur pottur", kind: "leisure", temperatureApproximate: 37, temperatureSource },
      );
    } else {
      // The fixed-tower assessment is independently dated after the
      // initial transport test. Keep every other last-good field exact.
      assert.equal(expected.sections[0].amenities.divingTower, undefined);
      expected.sections[0].amenities.divingTower = {
        available: false,
        source: {
          url: "https://www.thingeyjarsveit.is/is/thjonusta/stofnanir/sundlaugar-og-ithrottahus",
          checkedAt: "2027-01-02T10:34:25.277Z",
        },
        validTo: "2027-06-30",
        guidance: "Þingeyjarsveit lýsir lítilli sundlaug og einum heitum potti við Stórutjarnaskóla. Mynd sveitarfélagsins af sjálfri lauginni sýnir lága laugarbakka og ekkert fast stökkvirki. Uppgefið á við sundlaugina, ekki íþrótta- eða skólastarfsemi, og segir ekki til um hvort leyfilegt sé að stökkva.",
      };
    }
    assert.deepEqual(get(expired, id), expected);
    assert.equal(water(get(expired, id).sections[0], "2027-02-01"), null);
  }
});
