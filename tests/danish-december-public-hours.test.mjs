import test from "node:test";
import assert from "node:assert/strict";
import { danishChristmasPools } from "../scripts/danish-december-public-hours.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";

const [gribskov, hornsyld, nordhavn] = danishChristmasPools;
const source = pool => ({ url: pool.url, checkedAt: "2026-12-12T10:00:00Z" });
function programme(pool, previous = {}) {
  const section = { id: pool.id, hours: [], exceptions: [], ...previous };
  return pool.parse("", source(pool), pool.id, section);
}

test("Gribskov separates call-out from admission, including split holiday sessions", () => {
  const { hours: [water, ticket], exceptions } = programme(gribskov);
  assert.equal(water.week[0], null);
  assert.equal(ticket.week[0][0].end, 480);
  assert.deepEqual(water.week[3], [{ start: 360, end: 690 }, { start: 840, end: 1230 }]);
  assert.deepEqual(ticket.week[3].map(i => i.end), [660, 1200]);
  assert.deepEqual(exceptions.slice(0, 2).map(o => [o.kind, ...o.intervals.map(i => i.end)]),
    [["swim", 450, 930], ["entry", 420, 900]]);
  assert.deepEqual(exceptions.at(-1), { from: "2026-12-31", to: "2027-01-01", intervals: [] });
});

test("Hornsyld separates club and advance booking from public swimming and New Year sauna", () => {
  const { hours: [swim, entry], exceptions, hoursSupplement } = programme(hornsyld);
  assert.equal(swim.week[0][0].restricted, true);
  assert.equal(swim.week[2][1].restricted, true);
  assert.deepEqual(swim.week[4][1], { start: 900, end: 1080 });
  assert.deepEqual(entry.week, Array(7).fill(null));
  assert.deepEqual(exceptions[0], { from: "2026-12-19", to: "2026-12-20", kind: "swim", intervals: [{ start: 540, end: 720 }] });
  assert.equal(exceptions.find(o => o.from === "2026-12-31").unconfirmed, true);
  assert.equal(exceptions.at(-1).to, swim.validTo);
  assert.equal(hoursSupplement.url, hornsyld.extraUrl);
});

test("Nordhavn shows facility hours without guaranteeing day passes or holiday opening", () => {
  const { hours: [facility, entry], exceptions, hoursSupplement } = programme(nordhavn);
  assert.equal(facility.facilityOnly, true);
  assert.equal(facility.validTo, "2027-01-03");
  assert.deepEqual(facility.week, Array(7).fill([{ start: 420, end: 1320 }]));
  assert.match(facility.notes[0], /dagsbilletter/);
  assert.deepEqual(entry.week, Array(7).fill(null));
  assert.deepEqual(exceptions, [{ from: "2026-12-24", to: "2027-01-01", unconfirmed: true }]);
  assert.equal(hoursSupplement.url, "https://saunahouse.dk/en/prices");
});

test("Danish Christmas adapters refuse source drift, other overrides and expired evidence", async () => {
  for (const [pool, website, name, municipalityCode] of [
    [gribskov, "https://xn--gribskovsvm-pgb.dk/", "Gribskov Svømmehal", "270"],
    [hornsyld, "https://www.hicenter.dk/svoemmehal.aspx", "Hornsyld Idrætscenter", "766"],
    [nordhavn, "https://saunahouse.dk/en/locations/nordhavn", "Sauna House Nordhavn", "101"],
  ]) {
    assert.deepEqual(danishPools.filter(row => row.id === pool.id), [pool]);
    const section = { id: pool.id, name,
      website, environment: "indoor", sources: { hours: { url: website, checkedAt: "" } }, hours: [], exceptions: [] };
    const facility = { id: pool.id, municipalityCode, sections: [section] };
    const context = { facility, section, source: source(pool), html: "<h1>Åbningstider</h1><p>LUKKET</p>" };
    await assert.rejects(pool.extra(context), /schedule or notices changed/);
    await assert.rejects(pool.extra({ ...context, source: { ...context.source, checkedAt: "2027-01-03T23:00:00Z" } }), /outside/);
    assert.throws(() => programme(pool, { exceptions: [{ from: "2026-12-15", to: "2026-12-18", intervals: [] }] }), /independent/);
  }
});
