import test from "node:test";
import assert from "node:assert/strict";
import { piteaDayNotices, piteaDayNoticesUrl } from "../scripts/pitea-day-notices.mjs";
const today = "2026-12-13";
const groups = [{ label: "Pool", kind: "swim", validFrom: "2026-10-05", validTo: "2027-04-25" }];
const venue = { id: "hortlax-simhall" };
const fixture = '<h1>Piteå simhallar</h1><h2>Aktuellt alla simhallar</h2><p>Texten uppdaterad 1 december</p>' +
  '<p><strong>Öjeby simhall</strong></p><ul><li>Måndag 14/12 receptionen Öjeby simhall stänger 16.00 pga planeringdag</li>' +
  '<li>Tisdag 15/12 receptionen Öjeby simhall stängd 10.45-13.00. Lunchsim utgår.</li></ul>' +
  '<p>&nbsp;<strong>Hortlax simhall</strong></p><ul><li>Måndag 14/12 är simhallen stängd pga planeringsdag</li></ul>';

test("Piteå planning closures use the matching venue and never turn a reception notice into a pool closure", () => {
  const full = piteaDayNotices(venue, fixture, today, groups);
  assert.deepEqual(full.exceptions, [{ from: "2026-12-14", to: "2026-12-14", label: "Pool", kind: "swim", intervals: [] }]);
  assert.equal(full.notices[0].url, piteaDayNoticesUrl);
  const scope = piteaDayNotices({ id: "ojeby-simhall" }, fixture, today, groups);
  assert.deepEqual(scope.exceptions, []);
  assert.equal(scope.notices.length, 2, JSON.stringify(scope));
  assert.match(scope.notices[1].text, /Lunchsim utgår/);
  assert.deepEqual(piteaDayNotices(venue, undefined, today, groups, full), full);
  assert.deepEqual(piteaDayNotices(venue, fixture, "2026-12-15", groups, full), { exceptions: [], notices: [] });
  assert.deepEqual(piteaDayNotices(venue, fixture.replace("Måndag 14/12 är", "Tisdag 14/12 är"), today, groups).exceptions, []);
});

test("Öjeby cancels only one explicitly identified lunch swim, independent of reception and other basins", () => {
  const tuesday = [{ start:480,end:510 }, { start:660,end:710,note:"Lunchsim" }, { start:900,end:1230 }];
  const regular = { ...groups[0], label:"Stora bassängen", week:[[], tuesday, [], [], [], [], []] };
  const warm = { ...groups[0], label:"Varmbadet", week:[[], [{start:960,end:1170}], [], [], [], [], []] };
  const ojeby = { id:"ojeby-simhall" };
  const exact = piteaDayNotices(ojeby, fixture, today, [regular, warm]);
  const expected = {from:"2026-12-15", to:"2026-12-15", kind:"swim", label:regular.label, intervals:[tuesday[0], tuesday[2]]};
  assert.deepEqual(exact.exceptions, [expected]);
  assert.deepEqual(piteaDayNotices(ojeby, null, today, [regular,warm], exact), exact);
  assert.deepEqual(piteaDayNotices(ojeby, null, "2026-12-16", [regular,warm], exact).exceptions, []);
  assert.deepEqual(piteaDayNotices(ojeby, fixture.replace(" Lunchsim utgår.", ""), today, [regular,warm]).exceptions, []);
  assert.deepEqual(piteaDayNotices(ojeby, fixture, today, [regular,warm], undefined, [{...expected,intervals:[]}]).exceptions, []);
  const unlabeled = {...regular,week:[[],tuesday.map(({start,end})=>({start,end})),[],[],[],[],[]]};
  assert.deepEqual(piteaDayNotices(ojeby, fixture, today, [unlabeled,warm]).exceptions, []);
});
