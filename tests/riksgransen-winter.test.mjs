import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue = venues.find(v => v.id === "riksgransen-spa");
const page = '<link rel="canonical" href="' + venue.hoursUrl + '"><h1>Vintersäsongen 2027, 18 feb – 23 maj.</h1>' +
  '<table><caption>Riksgränsen Spa &amp; Sauna</caption><tbody>' +
  '<tr><th>SPA</th></tr><tr><td>Alla dagar</td><td>15:00 - 21:00</td></tr>' +
  '<tr><th>SPA</th><td>Alla dagar</td><td>15:00 - 21:00</td></tr>' +
  '<tr><th>Barn-SPA</th><td>Onsdag &amp; Fredag</td><td>16:00 - 18:00</td></tr>' +
  '</tbody></table><table><caption>Allmän bastu</caption><tr><td>Alla dagar 12:00–20:00</td></tr></table>';
const run = (today, html = page) => parseRegistered(venue, html, undefined, today, today + "T10:00:00Z").sections[0];
test("Riksgränsen reads only its named spa table in the exact winter edition", () => {
  const section = run("2026-12-13");
  assert.equal(section.closure.to, "2027-02-17");
  assert.equal(section.hours.length, 1);
  const [spa] = section.hours;
  assert.equal(spa.validFrom, "2027-02-18");
  assert.equal(spa.validTo, "2027-05-23");
  assert.deepEqual(hoursFor(section, spa, "2027-02-17"), []);
  assert.deepEqual(hoursFor(section, spa, "2027-02-18"), [{start:900,end:1260}]);
  assert.equal(hoursFor(section, spa, "2027-05-24"), null);
  assert.match(spa.notes[0], /onsdag och fredag 16:00–18:00/);
  const expired = run("2027-05-24");
  assert.equal(expired.closure, undefined);
  assert.deepEqual(expired.hours, []);
  assert.equal(expired.sources.hours.checkedAt, "");
  assert.throws(() => run("2026-12-13", page.replace("15:00 - 21:00", "15:00 - 20:00")), /Conflicting/);
  assert.throws(() => run("2026-12-13", page.replace("Riksgränsen Spa", "Björkliden Spa")), /Missing exact/);
});

test("separately labelled public hotel sauna is a seasonal visit note, never spa admission or pool hours", () => {
  const hotel = '<table><caption><h2>Allmän bastu</h2><p>Den allmänna bastun hittar du i hotellet på 300-våningen och är gratis för övernattande gäster, för övriga kostar allmänna bastun 100 kr.</p></caption><tbody>' +
    '<tr><th>På 300-våningen</th></tr><tr><td>alla dagar*</td><td>12:00 - 20:00</td></tr>' +
    '<tr><th>På 300-våningen</th><td>alla dagar*</td><td>12:00 - 20:00</td></tr></tbody></table>';
  const good = run("2027-01-01", page + hotel);
  assert.match(good.visit.notes.join(" "), /300-våning.*2027-02-18–2027-05-23.*12.00–20.00.*100 kr.*inte spaentré/);
  assert.equal(good.hours.length, 1);
  assert.equal(good.admission, undefined);
  for (const bad of [hotel.replace("100 kr","150 kr"),hotel.replace("12:00 - 20:00","10:00 - 20:00"),hotel.replace("Allmän bastu","Spa")]) {
    const result = run("2027-01-01", page + bad);
    assert.ok(!result.visit.notes.some(n => n.includes("300-våning")));
    assert.equal(result.hours.length, 1);
  }
  assert.ok(!run("2027-05-24", page + hotel).visit.notes.some(n=>n.includes("300-våning")));
});
