import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { norwayAuditPools } from "../scripts/norway-audit-winter-hours.mjs";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";

const venue = id => structuredClone(catalogue.facilities.find(f => f.id === id));
const schedule = id => norwayAuditPools.find(p => p.id === id).schedule();

test("Norway winter reviews require exact venue and current public evidence", () => {
  for (const pool of norwayAuditPools) {
    const facility = venue(pool.id);
    const section = facility.sections[0];
    assert.ok(pool.matches(facility, section));
    assert.ok(!pool.matches({ ...facility, municipalityCode: "9999" }, section));
    assert.ok(!pool.matches(facility, { ...section, website: section.website + "other" }));
    const source = { url: pool.url(pool.id), checkedAt: "2026-12-12T10:00:00Z" };
    assert.throws(() => pool.parse("<main>08:00–20:00</main>", source, pool.id), /needs review/u);
  }
});

test("Alta water exit, Arendal last tickets and Hovden morning sessions remain distinct", () => {
  const alta = schedule("no-nordlysbadet");
  assert.deepEqual(alta.week[1], [{ start: 390, end: 1200 }]);
  assert.deepEqual(alta.exceptions[0].intervals, [{ start: 660, end: 1020 }]);
  const stinta = schedule("no-stinta-svommehall");
  assert.equal(stinta.week[2][0].restricted, true);
  assert.equal(stinta.entry[4][0].end, 1140);
  assert.equal(stinta.week[4][0].end, 1200);
  assert.deepEqual(stinta.exceptions[0], { from: "2026-12-20", to: "2027-01-04", intervals: [] });
  const hovden = schedule("no-hovden-badeland");
  assert.deepEqual(hovden.exceptions.filter(x => x.intervals.length > 1).map(x => x.from),
    ["2026-12-28", "2026-12-30"]);
  assert.deepEqual(hovden.exceptions.at(-1).intervals, [{ start: 660, end: 1200 }]);
});

test("Hemnes family, youth and adult sessions follow the winter row for Aurskog-Høland", () => {
  const id = "no-folkebadet-hemnes";
  const { week, exceptions } = schedule(id);
  assert.deepEqual(week[4].map(t => [t.start, t.end]), [[1050, 1110], [1110, 1170], [1170, 1230]]);
  assert.ok(week[4].every(slot => slot.restricted));
  assert.equal(exceptions[0].unconfirmed, true);
  const facility = venue(id);
  const section = facility.sections[0];
  const sauna = amenityPages("no", facility).find(p => p.url === "https://www.shiul.no/folkebadet");
  const checkedAt = "2026-12-12T10:00:00Z";
  applyAmenityPage(sauna, section, "<title>SHIUL FOLKEBADET</title><p hidden>BADSTUE PÅ FREDAGER.</p>", checkedAt);
  assert.equal(section.amenities.sauna.available, null);
  applyAmenityPage(sauna, section, "<title>SHIUL FOLKEBADET</title><p>BADSTUE PÅ FREDAGER.</p>", checkedAt);
  assert.equal(section.amenities.sauna.available, true);
});
