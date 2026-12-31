import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { itakeskusHoursUrl, itakeskusPoolId, parseItakeskusPool } from "../scripts/helsinki-itakeskus-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

// Trimmed fixture from the Helsinki Service Map (41835), 10 December 2026.
const html = `<h3>Itäkeskus swimming hall</h3>
<p>Valid for the time being:
– Mon-Wed 6.15-22.00
– Thu 11.00-22.00
– Fri 6.15-22.00
– Sat-Sun 8.00-22.00 Entry until 8:30 pm. Swim time until 9:30 pm. Then 30 min to exit.
Day before Christmas Eve: Dec. 23, 2026 - 6.15-15.00
Christmas Eve: Dec. 24, 2026 closed
Christmas Day: Dec. 25, 2026 closed
Date period: Dec. 31, 2026 closed
Date period: Jan. 1, 2027 closed</p>
<p>The large pool is divided in half from Monday to Friday and on Sundays at 8.00 p.m., and on Saturdays at 6.00 p.m. After these times, the deep end of the pool is reserved exclusively for swimming clubs.</p>`;
const now = new Date("2026-12-10T20:59:31.962Z");
const getFixture = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: snapshot.facilities.filter(facility => facility.id === itakeskusPoolId) };
};

const refresh = (snapshot, body, time = now) => refreshNordicCatalogue(snapshot, {
  now: time,
  fetchImpl: async url => {
    assert.equal(url, itakeskusHoursUrl);
    return new Response(body, { status: 200 });
  },
  report: () => {},
});

test("Itäkeskus separates access, swim end, 50 m pool division and holiday uncertainty", async () => {
  const result = await refresh(await getFixture(), html);
  const section = result.facilities[0].sections[0];
  const [swim, entry, longCourse] = section.hours;
  assert.equal(section.sources.hours.checkedAt, now.toISOString());
  // February gate (C 1117 r9): "valid for the time being" + no
  // February exception/holiday, so all three programmes run to
  // 2027-02-28 and no February exception is emitted.
  assert.deepEqual(section.hours.map(h => h.validTo),
    ["2027-02-28", "2027-02-28", "2027-02-28"]);
  assert.equal(section.exceptions.some(x => x.from >= "2027-02-01"), false);
  assert.deepEqual(swim.week[5], [{ start: 480, end: 1290 }]);
  assert.deepEqual(entry.week[5], [{ start: 480, end: 1230 }]);
  assert.equal(longCourse.poolLength, 50);
  assert.deepEqual(longCourse.week[5], [{ start: 480, end: 1080 }]);
  assert.deepEqual(longCourse.week[6], [{ start: 480, end: 1200 }]);
  for (const kind of ["swim", "entry"]) {
    assert.deepEqual(section.exceptions.find(x => x.kind === kind && x.from === "2026-12-24").intervals, []);
    assert.deepEqual(section.exceptions.find(x => x.kind === kind && x.from === "2027-01-01").intervals, []);
    for (const date of ["2026-12-23", "2026-12-26", "2027-01-06"]) {
      assert.equal(section.exceptions.find(x => x.kind === kind && x.from === date).unconfirmed, true);
    }
  }
});

test("Itäkeskus keeps last-good data and timestamps when the source changes or edition expires", async () => {
  const fixture = await getFixture();
  const prior = await refresh(fixture, html);
  const section = prior.facilities[0].sections[0];
  const tomorrow = new Date("2026-12-11T20:59:31.962Z");
  // 2027-02-28T22:05Z is already 1.3 in Helsinki: March not claimed.
  const expiredLocal = new Date("2027-02-28T22:05:00Z");
  for (const [body, time] of [
    [html.replace("swimming clubs", "public swimmers"), tomorrow],
    [html.replace("Entry until 8:30 pm.", "Entry until 8:00 pm."), tomorrow],
    [html.replace("Christmas Day: Dec. 25, 2026 closed", ""), tomorrow],
    // A February exception inside the timetable paragraph breaks the
    // exact edition pin; one in a separate paragraph trips the
    // February-date token scan. Both preserve last-good.
    [html.replace("Date period: Jan. 1, 2027 closed",
      "Date period: Jan. 1, 2027 closed\nDate period: Feb. 15, 2027 closed"), tomorrow],
    [`${html}\n<p>Maintenance break 15.2.2027, hall closed.</p>`, tomorrow],
    [`${html}\n<p>Poikkeusaukiolo helmikuussa ilmoitetaan myöhemmin.</p>`, tomorrow],
    [html, expiredLocal],
  ]) {
    const result = await refresh(prior, body, time);
    assert.deepEqual(result.facilities[0].sections[0], section);
  }
});

test("Itäkeskus February edition parses in February and stops at 28.2", () => {
  const source = { url: itakeskusHoursUrl, checkedAt: "2027-02-15T10:00:00Z" };
  const parsed = parseItakeskusPool(html, source);
  assert.deepEqual(parsed.hours.map(h => [h.label, h.kind, h.validTo]), [
    ["Yleisöuinti", "swim", "2027-02-28"],
    ["Kassan aukiolo", "entry", "2027-02-28"],
    ["Yleisöuinti 50 m", "swim", "2027-02-28"],
  ]);
  assert.equal(parseItakeskusPool(html,
    { ...source, checkedAt: "2027-02-28T10:00:00Z" }).hours[0].validTo, "2027-02-28");
  assert.throws(() => parseItakeskusPool(html,
    { ...source, checkedAt: "2027-03-01T10:00:00Z" }), /requires review/u);
});

test("Itäkeskus reviewed facts reach an existing live section even when refresh is unavailable", async () => {
  const reviewedSeed = await getFixture();
  const prior = structuredClone(reviewedSeed);
  const old = prior.facilities[0].sections[0];
  const oldSource = source => ({ ...source, checkedAt: "2026-12-07T18:34:10.479Z" });
  delete old.poolCount;
  old.amenities.sauna = { available: true, source: oldSource(old.amenities.sauna.source) };
  old.amenities.gym = { available: null };
  old.amenities.classes = { available: null };
  old.sources.poolMeasurements = oldSource(old.sources.poolMeasurements);
  delete old.sources.visit;
  // Metadata has its own check dates and must merge even if the existing
  // live hours timestamp is already newer than the seed.
  old.sources.hours.checkedAt = new Date(Date.parse(old.sources.hours.checkedAt) + 60_000).toISOString();
  old.visit = { notes: ["Preserve a previous visit note."], links: [] };
  const result = await refreshNordicCatalogue(prior, { reviewedSeed, canStartSource: () => false, report: () => {} });
  const section = result.facilities[0].sections[0];
  assert.equal(section.poolCount, 5);
  assert.equal(section.amenities.sauna.count, 7);
  assert.equal(section.amenities.gym.count, 2);
  assert.equal(section.amenities.classes.available, true);
  assert.ok(section.visit.notes.some(note => note.includes("26.12.2026")));
  assert.ok(section.visit.notes.includes("Preserve a previous visit note."));
  assert.equal(section.sources.hours.checkedAt, old.sources.hours.checkedAt);
});

test("Itäkeskus renews the remaining official holidays without guessing Epiphany swim cutoffs", () => {
  const current = html.replace(/Day before Christmas Eve: Dec\. 23, 2026 - 6\.15-15\.00\nChristmas Eve: Dec\. 24, 2026 closed\nChristmas Day: Dec\. 25, 2026 closed\n/u,"")
    .replace("Date period: Jan. 1, 2027 closed","Date period: Jan. 1, 2027 closed\nEpiphany: Jan. 6, 2027 - 8.00-20.30");
  const source = {url:itakeskusHoursUrl,checkedAt:"2026-12-31T08:30:00Z"};
  const result = parseItakeskusPool(current,source);
  for (const kind of ["swim","entry"]) {
    assert.deepEqual(result.exceptions.find(e=>e.kind===kind&&e.from==="2026-12-31").intervals,[]);
    assert.equal(result.exceptions.find(e=>e.kind===kind&&e.from==="2027-01-06").unconfirmed,true);
  }
  assert.throws(() => parseItakeskusPool(current.replace("Epiphany: Jan. 6, 2027 - 8.00-20.30",""),source));
  assert.throws(() => parseItakeskusPool(current.replace("Date period: Dec. 31, 2026 closed",""),source));
});
