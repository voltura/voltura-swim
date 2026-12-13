import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "ugglebadet");
const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const page = modified => `<head><meta property="article:modified_time" content="${modified}"></head>
  <div id="main-content"><div class="et_pb_toggle"><h5>Höst och Vårsäsong</h5>
  <p>Bassängerna stänger 30 minuter innan angiven tid. Kassan och receptionen stänger 60 min innan angiven tid på kvällarna.</p>
  <p>Motionsimning: Måndag – Torsdag 6.00 – 8.00 Tisdagar 10.00 – 12.00 Fredag 6.00-10.00 utom Vecka 39, 43, och vecka 48 klockan 6.00-8.00</p>
  <p>Lördagar 8.00-9.00 Söndagar 8.00-9.00 Onsdagar efter kl. 18.00 endast vuxna</p>
  <table><tbody><tr><th>Dag</th><th>Tid</th></tr>
  ${weekdays.map(day => `<tr><td>${day}</td><td>12.00-19.00</td></tr>`).join("")}</tbody></table>
  </div></div>`;
const read = (modified, today) =>
  parseRegistered(venue, page(modified), undefined, today, `${today}T10:00:00.000Z`).sections[0];

test("Ugglebadet keeps shortened Fridays in the published autumn edition only", () => {
  const fall = read("2026-11-24T11:00:00+00:00", "2026-11-25");
  assert.deepEqual(fall.exceptions.map(e => [e.from, e.label, e.intervals]), [
    ["2026-11-27", "Motionssim", [{ start: 360, end: 480 }]],
  ]);
  const next = read("2026-11-24T11:00:00+00:00", "2027-01-11");
  assert.deepEqual(next.exceptions, []);
  const janEdit = read("2027-01-08T11:00:00+00:00", "2027-01-11");
  assert.deepEqual(janEdit.exceptions, []);
  assert.deepEqual(next.hours.map(h => h.week), fall.hours.map(h => h.week));
});
