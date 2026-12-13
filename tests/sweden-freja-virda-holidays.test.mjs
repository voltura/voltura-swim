import { test } from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { publicHoursFor } from "../src/availability.ts";

const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const today = "2026-12-14";
const parse = (id, html) => parseRegistered(venues.find(venue => venue.id === id), html, html, today, today + "T08:00:00Z").sections[0];
const ordinary = days.map(day => "<h3>" + day + "</h3><p>Motionssim: 07.00–09.00<br>Öppet för alla: 09.00–18.00</p>").join("");

test("Freja marks National Day closed only from its correctly dated pool holiday list", () => {
  const page = (date, title="Stängda dagar") => "<main>" + ordinary + '<div class="sv-text-portlet"><h3>' + title +
    '</h3></div><div class="sv-text-portlet"><ul><li>Sveriges nationaldag (' + date + ' juni)</li></ul></div></main>';
  const normal = parse("freja-bad-gym", page(7));
  const closed = parse("freja-bad-gym", page(6));
  const wrongList = parse("freja-bad-gym", page(6, "Nyheter"));
  for (const [section, expected] of [[closed, true], [normal, false], [wrongList, false]]) {
    assert.equal(section.holidays.some(rule => rule.name === "nationaldagen" && rule.kind === "closed"), expected);
  }
  assert.deepEqual(normal.hours, closed.hours);
  for (const group of closed.hours.filter(group => group.kind === "swim")) {
    assert.ok(publicHoursFor(normal, group, "2027-06-06")?.length);
    assert.deepEqual(publicHoursFor(closed, group, "2027-06-06"), []);
  }
});

test("Virda closes both pools on Ascension Day with either official spelling", () => {
  const table = "<table><tr><th>Dag</th><th>Reception</th><th>Gym</th><th>Simhall</th><th>Varmbassäng</th></tr>"
    + days.map(day => "<tr><td>" + day + "</td>" + "<td>13.00–19.00</td>".repeat(4) + "</tr>").join("") + "</table>";
  const page = label => "<main>" + table + "<p><strong>Stängt:</strong> Julafton, " + label + ".</p></main>";
  const normal = parse("virda-bad-och-sportcenter", page("midsommardagen"));
  for (const label of ["kristi himmelfärdsdag", "kristi himmelsfärdsdag"]) {
    const closed = parse("virda-bad-och-sportcenter", page(label));
    assert.deepEqual(closed.hours, normal.hours);
    assert.ok(closed.holidays.some(rule => rule.name === "kristi himmelsfärd" && rule.kind === "closed"));
    for (const group of closed.hours.filter(group => group.kind === "swim")) {
      assert.ok(publicHoursFor(normal, group, "2027-05-06")?.length);
      assert.deepEqual(publicHoursFor(closed, group, "2027-05-06"), []);
      assert.deepEqual(publicHoursFor(closed, group, "2026-12-24"), []);
    }
  }
});
