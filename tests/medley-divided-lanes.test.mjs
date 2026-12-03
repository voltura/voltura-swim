import test from "node:test";
import assert from "node:assert/strict";
import { parseMedley } from "../scripts/medley.mjs";
import { dividedGroups, dividedLaneWindows } from "../scripts/medley-divided-lanes.mjs";

const date = "2026-12-03";
function booking(label, from, to) {
  return { product: { name: label }, duration: { start: date + "T" + from + ":00Z", end: date + "T" + to + ":00Z" } };
}
function group(names, bookings, startId) {
  const resources = names.map((name, i) => ({ id: startId + i, name }));
  return { resources, schedule: resources.map((resource, i) => ({ resource: { ...resource, bookings: bookings[i] } })) };
}

test("a full-length lane requires agreeing simultaneous bookings on both halves of the same lane", () => {
  const motion = booking(".Motionssim 50m", "06:00", "10:00");
  const short = booking(".Motionssim 23,5m", "06:00", "10:00");
  const school = booking("Skolbad", "08:00", "08:30");
  const [deep, shallow] = dividedGroups("jarfallabadet");
  const data = new Map([
    [deep, group(["Bana0, 25:an", "Bana1, 25:an"], [[motion], [motion]], 100)],
    [shallow, group(["Bana0, 23.5:an", "Bana1, 23.5:an"], [[booking(".Motionssim 50m", "07:00", "09:00"), school], [short]], 200)],
  ]);
  const result = dividedLaneWindows("jarfallabadet", data, date, date);
  assert.equal(result.lanes, 2);
  assert.deepEqual(result.windows.map(w => [w.start, w.end, w.publicLanes]), [[480, 540, 1], [570, 600, 1]]);
  data.get(shallow).schedule = [];
  assert.deepEqual(dividedLaneWindows("jarfallabadet", data, date, date).windows, []);
  data.get(shallow).resources.pop();
  assert.throws(() => dividedLaneWindows("jarfallabadet", data, date, date), /differ/u);
});

test("Munktell only reports explicitly activated full-length tracks without treating them as the pool capacity", () => {
  const whole = [booking("*MOTIONSIM - crawl", "09:00", "12:00")];
  const short = [booking("*Se 50 m", "10:00", "11:00")];
  const elsewhere = [booking("*MOTIONSIM - motion", "09:00", "12:00")];
  const [name] = dividedGroups("munktellbadet");
  const data = new Map([[name, group(["Bana 0, 50m", "Bana 1, 50m", "Bana0, 25m", "Bana1, 25m", "Bana2, 25m"],
    [whole, whole, short, elsewhere, elsewhere], 1)]]);
  const result = dividedLaneWindows("munktellbadet", data, date, date);
  assert.equal(result.lanes, undefined);
  assert.deepEqual(result.windows, [{ date, start: 660, end: 720, publicLanes: 1, activities: ["MOTIONSIM - crawl"] }]);
});

test("abbreviated basin lengths attach lanes to the lap pool without treating its width as another pool", () => {
  const page = '<script type="application/ld+json">{"geo":{"latitude":58,"longitude":15},"address":{"streetAddress":"Gatan 1"}}</script>';
  const hours = "<table><tbody><tr><td>Simhall</td>" + '<td class="closed">Stängt</td>'.repeat(7) + "</tr></tbody></table>";
  const venue = { id: "ljungsbro-fritidscenter", name: "Ljungsbro", url: "https://www.medley.se/ljungsbro-fritidscenter/", environment: "indoor" };
  const parse = row => parseMedley(venue, page, hours, "<main><p>" + row + "</p></main>", date, date + "T06:00:00Z").sections[0].pools;
  assert.equal(parse("Vi har 3 bassänger. En undervisningsbassäng, en 25-m bassäng och en hoppbassäng.").find(p => p.kind === "lap").length, 25);
  for (const dimensions of ["50x25", "50 × 25"]) {
    assert.deepEqual(parse("En delbar " + dimensions + " m bassäng och två multibassänger.").filter(p => p.length).map(p => p.length), [50]);
  }
});
