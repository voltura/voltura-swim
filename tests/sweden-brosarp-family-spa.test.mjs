import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { hoursFor, generallyBookable, availability, sameHoursProgramme } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { brosarpFamilySpa } from "../scripts/brosarp-holiday.mjs";
import { parseRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const url = "https://www.gastis.se/spa";
const source = { url, checkedAt: "2027-01-04T08:00:00Z" };
const venue = venues.find(v => v.id === "brosarps-gastgifveri-spa");
const weekdays = '<div id="comp-lcjo8gpc"><p>MÅNDAG-FREDAG</p><p>ENTRÉ TILL SPA</p><p>Entré till spa med lån av badrock, handduk och tofflor</p><p>Måndag - torsdag</p><p>12:00-15:00 - 395 kr</p><p>16:00-19:00 - 450 kr</p></div>'
  + '<div id="comp-lcjopl4u"><p>Fredagar</p><p>12:00-15:00 - 475 kr</p><p>16:00-19:00 - 525 kr</p></div>';
const html = '<link rel="canonical" href="' + url + '"><div id="comp-lcjp0zns"><p>JULLOVSPA</p><p>jullovet; 4 &amp; 5 januari 2027</p><p>ENTRÉ TILL SPA</p><p>Fyra tider att välja mellan:</p><p>09:00-11:30<br>09:30-12:00<br>10:00-12:30<br>10:30-13:00</p><p>Barn 4-11 år - 225kr<br>Barn över 11 år och vuxna - 395kr</p></div>';
const read = (h = html, date = "2026-12-13") => brosarpFamilySpa(load(h), source, date);
const pairs = windows => windows.map(({ start, end }) => [start, end]);
const slots = [[540,690],[570,720],[600,750],[630,780]];

test("Brösarp's four family choices on each date remain separately bookable and form a valid catalogue", () => {
  const { groups, exceptions } = read();
  assert.deepEqual(groups.map(g => [g.validFrom, g.validTo]), [["2027-01-04","2027-01-04"],["2027-01-05","2027-01-05"]]);
  assert.ok(sameHoursProgramme(...groups));
  const facility = parseRegistered(venue, html + weekdays, undefined, "2027-01-04", source.checkedAt);
  const section = facility.sections[0];
  const catalogue = { version: 1, generatedAt: source.checkedAt, directories: [], facilities: [facility] };
  assert.ok(isCatalogue(catalogue));
  assert.equal(isCatalogue({ ...catalogue, facilities: [{ ...facility, sections: [{
    ...section, hours: [{ ...groups[0], validTo: "2027-01-05" }],
  }] }] }), false);
  for (const group of groups) {
    assert.ok(group.bookingSlots);
    const date = group.validFrom;
    const intervals = hoursFor(section, group, date);
    assert.deepEqual(pairs(intervals), slots);
    assert.ok(intervals.every(generallyBookable));
    assert.equal(hoursFor(section, group, "2027-01-03"), null);
    assert.equal(hoursFor(section, group, "2027-01-06"), null);
    const now = date + "T08:00:00Z";
    const current = parseRegistered(venue, html + weekdays, undefined, date, now);
    const status = availability(current, new Date(now), true);
    assert.equal(status.kind, "booking");
    assert.deepEqual(pairs(status.bookingSlots).slice(0, 4), slots);
  }
  assert.equal(exceptions.length, 2);
  assert.deepEqual(read(html, "2027-01-05").groups.map(g => g.validFrom), ["2027-01-05"]);
  assert.deepEqual(read(html, "2027-01-06"), {});
  assert.deepEqual(read(html.replace("4 &amp; 5", "5 &amp; 6")), {});
  assert.deepEqual(read(html.replace("09:30-12:00", "09:00-12:00")), {});
});
