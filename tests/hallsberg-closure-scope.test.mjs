import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

test("Alléhallen's public pool closure does not close its independently entered gym", () => {
  const venue = venues.find(item => item.format === "hallsbergIndoor");
  const names = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag och söndag"];
  const regular = names.map(name => "<p>" + name + "</p><p>10.00–15.30 – Familjebad</p>").join("");
  const html = '<main><h2>Öppettider badet</h2><div class="sv-text-portlet">' + regular
    + '<p>Sista insläpp är 45 minuter innan badet stänger.</p></div>'
    + '<h2>Öppettider gymmet</h2><div class="sv-text-portlet"><p>Alla dagar 05.00–22.00.</p></div>'
    + '<h2>Avvikande öppettider 2026</h2><div class="sv-text-portlet"><h4>Januari 2027</h4>'
    + "<p>13 februari, badet och omklädningsrummen är stängda för allmänheten hela dagen. Gymmet är öppet ingång via slussen.</p></div></main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-13", "2026-12-13T12:27:00Z").sections[0];
  for (const group of section.hours.filter(group => group.kind === "swim" || group.kind === "entry")) {
    assert.deepEqual(hoursFor(section, group, "2027-02-13"), []);
    assert.ok(hoursFor(section, group, "2027-02-14").length);
  }
  assert.deepEqual(hoursFor(section, section.hours.find(group => group.kind === "gym"), "2027-02-13"), [{ start: 300, end: 1320 }]);
});
