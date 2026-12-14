import assert from "node:assert/strict";
import test from "node:test";
import { cloudPublicSlotPage, collectCloudSpaDatedSessions, parseCloudDatedProduct, cloudSpaPublicPage } from "../scripts/cloud-spa-dated-sessions.mjs";

const day = "2026-12-13", date = "2026-12-19", checked = day + "T10:00:00Z";
const official = '<link rel="canonical" href="' + cloudSpaPublicPage + '"><h1>Cloud Spa</h1>' +
  '<div><h3>En hel dag på Cloud</h3><div><p>Fre – lör</p><p>495 kr</p></div><p>Slottider</p><div>' +
  '<span>09 – 12</span><span>12 – 16</span><span>16 – 20</span><span>20 – 22</span></div>' +
  '<p>Fre – lör erbjuds sista slottiden 20 – 23. Tider kan variera under sommaren.</p></div><p>Dubbla jacuzzis inomhus</p>';

function buyer(selected = date, sold = day, pairs = [["12:00", "16:00"], ["20:00", "23:00"]]) {
  const item = { WareNumber: 1565, WareGroupNumber: 39, Title: "Dagspa vuxen fre-lör", Price: 495, PriceNoDiscount: 495,
    Description: "Cloud Spa vuxen",
    DeliveryHours: pairs.map(([a, b]) => ({ WareNumber: 1565, RuleType: 28,
      From: selected + "T" + a + ":00", To: selected + "T" + b + ":00" })),
    AvailabilityTimeSlots: [{ From: selected + "T09:00:00", To: selected + "T12:00:00" }],
  };
  return '<title>Hotell Östersund - Dagaktiviteter</title><script>ReservationOrder.OnLoad(' +
    JSON.stringify({ HotelDate: sold + "T00:00:00+01:00", SelectedDate: selected + "T00:00:00",
      ItemGroups: [{ WareGroupNumber: 39, Title: "Spa" }], Items: [item] }) + ');</script>';
}
const soft = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };

test("Cloud Spa intersects only the exact dated adult product with the published booking clock", () => {
  const menu = cloudPublicSlotPage(official);
  const a = parseCloudDatedProduct(buyer(date, day, [["12:00", "16:00"], ["20:00", "22:00"]]), day, date, menu);
  assert.deepEqual(a.intervals, [{ start: 720, end: 960, restricted: true, publicBookable: true }]);
  assert.equal(a.weekendRate, 495);
  assert.equal(parseCloudDatedProduct(buyer("2026-12-18"), day, date, menu), null);
  assert.equal(parseCloudDatedProduct(buyer(date, "2026-12-12"), day, date, menu), null);
  assert.equal(cloudPublicSlotPage(official.replace("Cloud Spa", "Another venue")), null);
});

test("Cloud Spa checks today and up to seven future dates, records a dated pass, and does not roll forward during failures", async () => {
  const section = () => ({ id: "hotell-ostersund-cloud-spa", hours: [], pools: [],
    sources: { hours: { url: cloudSpaPublicPage, checkedAt: "" } } });
  const a = section(), calls = [];
  await collectCloudSpaDatedSessions(a, undefined, async u => {
    calls.push(u);
    if (u === cloudSpaPublicPage) return official;
    if (u.endsWith(date)) return buyer();
    return "<title>no dated receipt</title>";
  }, soft, checked, day);
  assert.equal(calls.length, 9);
  assert(calls.some(url => url.endsWith("?date=" + day)));
  assert.equal(a.hours.length, 1);
  assert.equal(a.hours[0].validFrom, date);
  assert.equal(a.hours[0].validTo, date);
  assert(a.pools.some(p => p.name === "Jacuzzier inomhus" && p.quantity === 2));
  assert(a.visit.notes.some(t => t.includes("495 kr")));
  const b = section(), down = async () => { throw Error("offline"); };
  await collectCloudSpaDatedSessions(b, a, down, soft, day + "T11:00:00Z", day);
  assert.deepEqual(b, a);
  const c = section();
  await collectCloudSpaDatedSessions(c, a, down, soft, "2026-12-20T11:00:00Z", "2026-12-20");
  assert.deepEqual(c.hours, []);
  const changed = section();
  await collectCloudSpaDatedSessions(changed, a, async url => url === cloudSpaPublicPage ? official.replace("12 – 16",
    "13 – 17").replace("20 – 22", "20 – 21").replace("sista slottiden 20 – 23", "sista slottiden 20 – 21") : "<title>no dated receipt</title>",
  soft, "2026-12-19T10:00:00Z", "2026-12-19");
  assert.deepEqual(changed.hours, []);
});
