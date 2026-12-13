import test from "node:test";
import assert from "node:assert/strict";
import {importRegistered, parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue = venues.find(v => v.id === "ormobadet");
const html = '<div class="box"><h2 class="box__heading">Örmobadet</h2><div class="customContent">Öppettider 2026<br>13/6 11.00–17.00<br>Avgifter<br>Fr.o.m. 16 år 25 kr</div></div>';
const parse = (date, page = html) => parseRegistered(venue, page, undefined, date, date + "T10:00:00Z");
test("Örmobadet never extrapolates an old edition into the next summer", () => {
  const served = parse("2026-06-13").sections[0];
  assert.equal(served.exceptions.length, 1);
  assert.equal(parse("2026-12-13").sections[0].closure.to, "2026-12-31");
  const next = parse("2027-07-14").sections[0];
  assert.equal(next.closure, undefined);
  assert.deepEqual(next.hours, []);
  assert.equal(next.sources.hours.checkedAt, "");
  assert.equal(parse("2027-06-13", html.replace("2026", "2027")).sections[0].exceptions.length, 1);
  assert.throws(() => parse("2027-06-13", html.replace("Örmobadet", "Grannbadet")), /Missing Örmobadet/);
});
test("an unavailable Örmobadet source cannot revive an unbounded legacy closure", async () => {
  const prior = parse("2026-12-13");
  delete prior.sections[0].closure.to;
  const offline = (today) => importRegistered(async () => { throw Error("offline"); }, async (_name, f) => {
    try { return await f(); } catch { return undefined; }
  }, {facilities: [prior]}, today + "T10:00:00Z", today);
  const inSeason = (await offline("2026-12-14")).find(f => f.id === venue.id);
  assert.equal(inSeason.sections[0].closure.to, "2026-12-31");
  assert.equal(inSeason.sections[0].sources.hours.checkedAt, prior.sections[0].sources.hours.checkedAt);
  const result = (await offline("2027-07-14")).find(f => f.id === venue.id);
  assert.equal(result.sections[0].closure.to, "2026-12-31");
  assert.equal(result.sections[0].sources.hours.checkedAt, prior.sections[0].sources.hours.checkedAt);
});

