import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { parseFagerstaHours } from "../scripts/registered.mjs";

const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
function html({ heading = "Höstens öppettider från 2 september", classTitle = "Vattengympa hösten 2026", stamp = "2026-09-18T07:19:06.000Z" } = {}) {
  return `<meta name="rek:moddate" content="${stamp}"><main><h1>Öppettider och kontakt Fagerstahallen</h1>
  <h2>${heading}</h2><table><tr><th>Dag</th><th>Huset</th><th>Simhallen</th></tr>
  ${days.map((day, i) => `<tr><th>${day}</th><td>06.15–21.20</td><td>12.00–19.00${i === 1 ? "<br>19.00–20.50*" : ""}</td></tr>`).join("")}</table>
  <h2>${classTitle}</h2></main>`;
}
const source = {url:"https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen/oppettider-och-kontakt-fagerstahallen",checkedAt:"2026-12-13T14:00:00Z"};

test("Fagerstahallen keeps 2026 autumn public and lap hours scoped to their edition", () => {
  const fall = parseFagerstaHours(load(html()), undefined, source, "2026-12-13");
  assert.deepEqual(fall.hours.map(x => [x.label, x.validFrom, x.validTo]), [["Allmänt bad", "2026-09-02", "2026-12-31"], ["Motionssim", "2026-09-02", "2026-12-31"]]);
  assert.deepEqual(fall.hours[0].week[1], [{start:720,end:1140}]);
  assert.deepEqual(fall.hours[1].week[1], [{start:1140,end:1250,note:"Endast motionssim"}]);
  assert.deepEqual(parseFagerstaHours(load(html({stamp:"2027-01-03T08:00:00Z"})), undefined, source, "2027-01-03"), { hours: [], autumnEditionExpired: true });
});

test("Fagerstahallen rejects unanchored autumn editions but accepts a new stated year", () => {
  assert.throws(() => parseFagerstaHours(load(html({classTitle:"Vattengympa"})), undefined, source, "2026-12-13"), /edition/);
  const next = html({ heading:"Höstens öppettider från 1 september 2027", classTitle:"Vattengympa", stamp:"2027-09-01T08:00:00Z" });
  assert.equal(parseFagerstaHours(load(next), undefined, source, "2027-09-02").hours[0].validFrom, "2027-09-01");
});
