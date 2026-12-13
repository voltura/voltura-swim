import assert from "node:assert/strict";
import test from "node:test";
import { cloudSpaDayVisitUrl, collectCloudSpaDayVisit, parseCloudSpaDayVisit } from "../scripts/cloud-spa-day-visit.mjs";

const date = "2026-12-13";
const stamp = date + "T04:44:00Z";
const body = {
  HotelDate: date + "T00:00:00+01:00",
  ItemGroups: [{ WareGroupNumber: 39, Title: "Spa" }, { WareGroupNumber: 9, Title: "Restaurang" }],
  Items: [{
    WareGroupNumber: 39, WareNumber: 1327, Title: "Dagspa vuxen sön-tors", Price: 395, PriceNoDiscount: 395,
    Description: "18 år. Vi erbjuder mat och dryck i spabaren under hela vistelsen.",
    AvailabilityTimeSlots: [{ start: "20:00", end: "00:00" }],
  }, {
    WareGroupNumber: 39, WareNumber: 1329, Title: "Spa med trerätters middag", Price: 795, PriceNoDiscount: 795,
    Description: "Middag i restaurangen.",
  }],
};
const page = (data = body, title = "Hotell Östersund - Dagaktiviteter") =>
  '<title>' + title + '</title><script>ReservationOrder.OnLoad(' + JSON.stringify(data) + ');</script>';
const quiet = async (_label, run) => {
  try { return await run(); } catch { return undefined; }
};

test("Cloud day visit reads the regular anonymous adult product without using available clocks", () => {
  assert.deepEqual(parseCloudSpaDayVisit(page(), date), { price: 395, food: true });
  assert.throws(() => parseCloudSpaDayVisit(page(body, "Sibling Hotel"), date), /identity/u);
  assert.throws(() => parseCloudSpaDayVisit(page(), "2026-12-14"), /Stale/u);
  assert.throws(() => parseCloudSpaDayVisit(page({ ...body, Items: [body.Items[0], ...body.Items] }), date), /unique/u);
  assert.throws(() => parseCloudSpaDayVisit(page({ ...body, Items: [{ ...body.Items[0], Price: 295 }] }), date), /regular/u);
});

test("Cloud day visit changes only its own visitor facts and retains them on HTTP failure", async () => {
  const section = {
    id: "hotell-ostersund-cloud-spa", amenities: {},
    hours: [{ label: "Previous verified programme" }], photos: [{ url: "https://example.test/keep.jpg" }],
    visit: { notes: ["Keep existing note"], links: [] },
  };
  const get = async url => {
    assert.equal(url, cloudSpaDayVisitUrl);
    return page();
  };
  await collectCloudSpaDayVisit(section, undefined, get, quiet, stamp, date);
  assert.equal(section.amenities.cafe.available, true);
  assert.equal(section.amenities.cafe.source.checkedAt, stamp);
  assert.match(section.visit.notes[1], /395 kr/u);
  assert.deepEqual(section.hours, [{ label: "Previous verified programme" }]);
  assert.deepEqual(section.photos, [{ url: "https://example.test/keep.jpg" }]);

  const next = structuredClone(section);
  next.amenities = {};
  await collectCloudSpaDayVisit(next, section, async () => { throw Error("HTTP 503"); }, quiet, "2026-12-14T05:00:00Z", "2026-12-14");
  assert.deepEqual(next, section);
  const sibling = { ...section, id: "another-hall", amenities: {} };
  await collectCloudSpaDayVisit(sibling, undefined, () => { assert.fail("Should not fetch sibling"); }, quiet, stamp, date);
  assert.deepEqual(sibling.amenities, {});
});
