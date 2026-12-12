import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { registerHooks } from "node:module";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { stykkisholmurPoolUrl, stykkisholmurNoticeUrl } from "../scripts/stykkisholmur-pool-hours.mjs";
import { hoursFor, plannedSwimWindows, swimProgrammeKey } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const poolId = "is-sundlaug-stykkisholms";
const ordinary = `<main id="main"><div class="boxTitle"><h1>Sundlaug &amp; Íþróttamiðstöð Stykkishólms</h1></div>
<div class="entry"><div class="entryContent"><p>Borgarbraut 4</p>
<section class="accordion"><p>Opnunartími</p>
<p>Athugið að hætt er að hleypa ofan í laugina 30 mínútum fyrir lokun<br><br><strong>Sumaropnunartími 1. júní til 31. ágúst</strong></p>
<p>Mánudaga-fimmtudaga<br>kl. 07.05 - 22.00</p><p>Föstudaga<br>kl. 07.05 - 19.00</p><p>Laugardaga-sunnudaga<br>kl. 10.00 - 18.00</p>
<p><strong>Vetraropnunartími 1. september til 31. maí.</strong></p>
<p>Mánudaga-fimmtudaga<br>kl. 07.05 - 22.00</p><p>Föstudaga<br>kl. 07.05 - 22.00</p><p>Laugardaga<br>kl. 10.00 - 17.00</p><p>Sunnudaga<br>kl. 12.00 - 17.00</p>
</section><section class="accordion"><p>Líkamsrækt</p><p>24/7</p></section></div></div></main>`;
const notice = `<main id="main"><div class="boxTitle"><h1>Styttri opnun í Íþróttamiðstöð Stykkishólms 12. desember</h1></div>
<div class="news__wrapper"><div class="news__header"><div class="news__date">07.12.2026</div></div>
<div class="news__view"><div class="news__content"><div>
<p>Laugardaginn 12. desember verður opnunartími Íþróttamiðstöðvar og Sundlaugar Stykkishólms styttur.</p>
<div>Lokað verður tveimur tímum fyrr en vant er þennan dag. Opið verður frá kl. <strong>10:00 til 15:00</strong> í stað kl. 10:00 til 17:00.</div>
</div></div></div></div></main>`;
const now = new Date("2026-12-10T12:00:00Z");
const getSeed = async () => {
  const full = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  return { ...full, facilities: full.facilities.filter(venue => venue.id === poolId) };
};
const accessibility = "https://sjalfsbjorg.is/thekkingarmidstod/tomstundir/ithrottir/sundlaugar/";
const collect = (seed, { at = now, page = ordinary, dated = notice, calls = [], noticeStatus = 200 } = {}) =>
  refreshNordicCatalogue(seed, { now: at, report: () => {}, fetchImpl: async url => {
    calls.push(url);
    if (url === accessibility) return new Response("<title>Sundlaugar – Sjálfsbjörg</title><main><h4>Sundlaugin Stykkishólmi</h4><ul><li>Sturtustólar eru til staðar í búningsklefunum.</li></ul></main>");
    assert.ok([stykkisholmurPoolUrl, stykkisholmurNoticeUrl].includes(url));
    return url === stykkisholmurPoolUrl ? new Response(page) : new Response(dated, { status: noticeStatus });
  } });

test("Stykkishólmur refreshes only pool water and admission, including Dec 12, never Christmas or summer", async () => {
  const calls = [];
  const { facilities: [venue] } = await collect(await getSeed(), { calls });
  const [section] = venue.sections;
  const [swim, entry] = section.hours;
  assert.deepEqual(calls, [accessibility, stykkisholmurPoolUrl, stykkisholmurNoticeUrl]);
  assert.deepEqual(section.hours.map(item => item.kind), ["swim", "entry"]);
  assert.ok(section.hours.every(item => !item.poolLength));
  assert.equal(swim.facilityOnly, true);
  assert.equal(entry.facilityOnly, undefined);
  assert.deepEqual(section.sources.specialHours, { url: stykkisholmurNoticeUrl, checkedAt: now.toISOString() });
  assert.deepEqual(hoursFor(section, swim, "2026-12-12"), [{ start: 600, end: 900 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-12"), [{ start: 600, end: 870 }]);
  assert.deepEqual(plannedSwimWindows(section, swim, now, { date: "2026-12-12", minute: 860, duration: 35 }),
    [{ start: 600, end: 900, swimFrom: 860, lastEntry: 870 }]);
  assert.deepEqual(plannedSwimWindows(section, swim, now, { date: "2026-12-12", minute: 875, duration: 10 }), []);
  assert.deepEqual(hoursFor(section, swim, "2026-12-13"), [{ start: 720, end: 1020 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-14"), [{ start: 425, end: 1290 }]);
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-07-01"]) {
    assert.equal(hoursFor(section, swim, date), null);
    assert.equal(hoursFor(section, entry, date), null);
  }
});

test("Stykkishólmur preserves last-good before Dec 13 on missing or changed pool/supplement proof, then retires the past notice", async () => {
  const prior = await collect(await getSeed());
  const at = new Date("2026-12-11T12:00:00Z");
  for (const options of [{ dated: notice.replace("07.12.2026", "07.12.2025") },
    { dated: notice.replace(" og Sundlaugar Stykkishólms", "") }, { dated: notice.replace("15:00", "16:00") },
    { noticeStatus: 404 }, { page: ordinary.replace("30 mínútum", "15 mínútum") }]) {
    assert.deepEqual((await collect(prior, { at, ...options })).facilities, prior.facilities);
  }
  const calls = [];
  const next = await collect(prior, { at: new Date("2026-12-13T00:00:00Z"), calls, noticeStatus: 404 });
  assert.deepEqual(calls, [accessibility, stykkisholmurPoolUrl]);
  const [section] = next.facilities[0].sections;
  assert.equal(hoursFor(section, section.hours[0], "2026-12-12"), null);
  assert.ok(!section.exceptions.some(override => override.from === "2026-12-12"));
});

test("facility-only Stykkishólmur hours cannot imply an individual basin or temperature schedule", async () => {
  const { facilities: [venue] } = await collect(await getSeed());
  const [section] = venue.sections;
  const teaching = section.pools.find(pool => pool.length === 12);
  const outdoor = section.pools.find(pool => pool.length === 25);
  assert.ok(teaching && outdoor);
  // Distinct exact temperature here deliberately exercises the search filter,
  // rather than testing rejection of an approximate source temperature.
  teaching.temperature = [33, 33];
  const search = (plan, filters = {}) => findFacilities(
    [venue], { ...initialFilters(), ...filters, plan }, "availability", undefined, now, true,
  );
  for (const date of ["2026-12-12", "2026-12-14"]) {
    const plan = { date, minute: 860, duration: 35 };
    const [found] = search(plan);
    assert.ok(found);
    assert.equal(found.planMatches.get(section.id).hours.facilityOnly, true);
    for (const filters of [{ length: 12 }, { length: 25 }, { temperature: 33 }]) {
      assert.equal(search(plan, filters).length, 0);
      assert.equal(search({ ...plan, ...filters }).length, 0, "a shared plan alone cannot assert a basin either");
      assert.equal(search(undefined, filters).length, 1, "physical basin discovery still works");
    }
  }
  assert.equal(search({ date: "2026-12-12", minute: 875, duration: 10 }).length, 0);
  assert.equal(search({ date: "2026-12-24", minute: 720, duration: 20 }).length, 0);

  const { facilityOnly: _facilityOnly, ...generic } = section.hours[0];
  const named = { ...generic, label: "Independent verified outdoor swim", poolName: outdoor.name, poolLength: 25 };
  section.hours.push(named);
  const plan = { date: "2026-12-14", minute: 860, duration: 35 };
  const [found] = search(plan, { length: 25 });
  assert.equal(found.planMatches.get(section.id).hours, named);
  assert.equal(search(plan, { length: 12 }).length, 0);
  assert.equal(search({ ...plan, programme: swimProgrammeKey(named) }, { length: 25 }).length, 1);
});

test("facility-only flag is additive and rejects basin-scoped or non-swim combinations", async () => {
  const snapshot = await collect(await getSeed());
  assert.equal(isCatalogue(snapshot), true);
  const group = snapshot.facilities[0].sections[0].hours[0];
  const legacyKey = swimProgrammeKey(group);
  group.kind = "entry";
  assert.equal(isCatalogue(snapshot), false);
  group.kind = "swim";
  group.poolLength = 12;
  assert.equal(isCatalogue(snapshot), false);
  delete group.poolLength;
  group.facilityOnly = false;
  assert.equal(isCatalogue(snapshot), false);
  delete group.facilityOnly;
  assert.equal(swimProgrammeKey(group), legacyKey);
  assert.equal(isCatalogue(snapshot), true);

  const swedish = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
  const venue = swedish.facilities.find(entry => entry.id === "medley-balsta-simhall");
  assert.ok(venue);
  assert.ok(venue.sections.every(section => section.hours.every(item => item.facilityOnly === undefined)));
  const pool = venue.sections.flatMap(section => section.pools).find(item => item.length && !item.restricted);
  const results = findFacilities([venue], { ...initialFilters(), length: pool.length }, "availability", undefined, now, false);
  assert.equal(results.length, 1);
  assert.equal(results[0].status.kind, "unconfirmed");
});
