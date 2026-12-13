import assert from "node:assert/strict";
import test from "node:test";
import { collectDuvaFamilySwim, parseDuvaFamilySessions } from "../scripts/swedish-duva-family-swim.mjs";

const stamp = "2026-12-13T16:08:00Z", today = "2026-12-13";
const url = "https://mona.on-courze.app/sv/schedule?facilities=11&groups=103";
const site = "https://duvapool.se/familjesim/";
const roster = [[{ facility_no: 11, facility_name: "Duva pool", facility_city: "Linköping", facility_address1: "Snickaregatan 34 B" }]];
const ordinary = { facility: "Duva pool", group_no: 100, course: "Simskola" };
const event = {
  facility: "Duva pool", course_no: 11691, course: "Familjesim", group: "Familjesim", group_no: 103,
  timetable: true, wait_only: false, group_current_cust_only: false, group_is_product: false, group_header_no: null,
  prerequisites: [], age_min: null, age_max: null, course_age_min: null, course_age_max: null,
  web_info: "Familjesim – mysiga stunder för hela familjen!", course_start: "2026-12-19T23:00:00.000Z",
  course_end: "2026-12-19T23:00:00.000Z", first_timeslot_start: "2026-12-20T14:30:00.000Z",
  first_timeslot_end: "2026-12-20T17:30:00.000Z", web_start: "2026-12-08T23:00:00.000Z",
  web_end: "2026-12-19T23:00:00.000Z", first_week_timeslots: [{ start: "2026-12-20T14:30:00.000Z", end: "2026-12-20T17:30:00.000Z" }],
  regs: "0", total_quantity: "0", wait_list: "0", total_wait_quantity: "0", max_participants: 20,
};
const feed = (...rows) => [[ordinary, ...rows], [], [{}], [], {}, []];
const candidate = () => ({ id: "duva-pool-motion", address: "Snickaregatan 34 B", website: site, reservationOnly: true,
  booking: [{ url }], hours: [], sources: { hours: { url: site, checkedAt: "" } } });
const trySource = async (_, attempt) => { try { return await attempt(); } catch { return undefined; } };
const sources = rows => (address, format, options) => {
  if (address === site) return '<h1>Familjesim</h1><a href="' + url + '">Boka</a>';
  if (address.endsWith("oncourse-facilities-map?database=mona")) {
    assert.equal(format, "json");
    return roster;
  }
  assert.equal(address, "https://mona.on-courze.app/api/oncourse-schedule/load");
  assert.equal(format, "json");
  assert.equal(options.method, "POST");
  assert.deepEqual(JSON.parse(options.body), { database: "mona", facilities: "11" });
  return feed(...rows);
};

test("Duva family swim is a dated booking-only session and never regular swim hours", () => {
  const [slot] = parseDuvaFamilySessions(roster, feed(event), stamp);
  assert.deepEqual(slot, { kind: "swim", label: "Familjesim", facilityOnly: true, bookingSlots: true,
    validFrom: "2026-12-20", validTo: "2026-12-20",
    week: [null, null, null, null, null, null, [{ start: 930, end: 1110, restricted: true, publicBookable: true }]],
    notes: [], source: { url, checkedAt: stamp } });
  assert.equal(parseDuvaFamilySessions(roster, feed({ ...event, facility_no: 11 }), stamp).length, 1);
  assert.deepEqual(parseDuvaFamilySessions(roster, feed({ ...event, facility_no: 12 }), stamp), []);
  assert.deepEqual(parseDuvaFamilySessions(roster, feed(event), "2026-12-19T23:00:00Z"), []);
  assert.deepEqual(parseDuvaFamilySessions(roster, feed(event), "2026-12-08T22:59:59Z"), []);
  for (const change of [{ wait_only: true }, { regs: "20" }, { total_wait_quantity: "1" }, { age_min: 5 },
    { web_info: "Hyr hela poolen för hela familjen" }, { course_start: "2026-12-20T23:00:00Z" },
    { web_end: "2026-12-19T22:00:00Z" }, { first_week_timeslots: [] }]) {
    assert.deepEqual(parseDuvaFamilySessions(roster, feed({ ...event, ...change }), stamp), []);
  }
  assert.throws(() => parseDuvaFamilySessions([[{ ...roster[0][0], facility_address1: "Wrong Address" }]], feed(event), stamp), /identity/u);
  assert.throws(() => parseDuvaFamilySessions(roster, feed({ ...event, regs: null }), stamp), /inventory counts/u);
  assert.throws(() => parseDuvaFamilySessions(roster, feed(event, event), stamp), /Invalid Duva/u);
});

test("Duva refresh drops sold-out and expired sessions, and does not widen or replace someone else's hours", async () => {
  const saved = candidate();
  await collectDuvaFamilySwim(saved, undefined, sources([event]), trySource, stamp, today);
  assert.equal(saved.hours.length, 1);
  assert.equal(saved.reservationOnly, true);
  const offline = candidate();
  await collectDuvaFamilySwim(offline, saved, () => { throw Error("offline"); }, trySource, "2026-12-14T08:00:00Z", "2026-12-14");
  assert.deepEqual(offline.hours, saved.hours);
  assert.equal(offline.sources.hours.checkedAt, stamp);
  const expired = candidate();
  await collectDuvaFamilySwim(expired, saved, () => { throw Error("offline"); }, trySource, "2026-12-19T23:00:00Z", "2026-12-20");
  assert.deepEqual(expired.hours, []);
  const soldOut = candidate();
  await collectDuvaFamilySwim(soldOut, saved, sources([{ ...event, total_quantity: "20" }]), trySource, stamp, today);
  assert.deepEqual(soldOut.hours, []);
  const independent = candidate();
  independent.hours = [{ label: "Ordinarie öppettider" }];
  await collectDuvaFamilySwim(independent, saved, sources([event]), trySource, stamp, today);
  assert.deepEqual(independent.hours, [{ label: "Ordinarie öppettider" }]);
});
