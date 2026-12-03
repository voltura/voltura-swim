import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

test("Pite outdoor pool reads only the visible seasonal timetable", () => {
  const venue = venues.find(v => v.id === "pite-havsbad-utomhuspool");
  const summer = '<div class="elementor-toggle-item"><div class="elementor-toggle-title">Öppettider | 19 jun - 16 aug</div>' +
    '<div class="elementor-tab-content"><p>Alla dagar: 10.00 – 16.00<br>Stängt vid dåligt väder</p></div></div>';
  const allHidden = "elementor-hidden-desktop elementor-hidden-tablet elementor-hidden-mobile";
  const block = (name, body, cls = "") => '<div class="' + cls + '"><div class="elementor-widget-wrap"><h2>' + name + '</h2>' + body + '</div></div>';
  const collect = (html, date) => parseRegistered(venue, "<main>" + html + "</main>", "<main>Utomhuspoolen</main>", date, date + "T08:00:00Z").sections[0];
  const closed = collect(block("Utomhuspool", summer, allHidden) + block("Utomhuspool", "<p>Stängt för säsongen</p>"), "2026-12-03");
  assert.equal(closed.closure.to, "2026-12-03");
  const active = collect(block("Utomhuspool", summer) + block("Spa", "<p>Stängt för säsongen</p>"), "2026-07-14");
  assert.deepEqual(active.hours[0].week[1], [{ start: 600, end: 960 }]);
  assert.match(active.hours[0].notes[0], /dåligt väder/);
  assert.equal(active.hours[0].validTo, "2026-08-16");
  assert.equal(collect(block("Utomhuspool", summer), "2026-12-03").hours.length, 0);
});
