import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

test("Marieviksbadet requires the city to confirm both daily access and year-round operation", () => {
  const v = venues.find(v => v.id === "marieviksbadet");
  const project = "<main><p>Kajbadet har tre bassänger. Badet är en offentlig plats och kommer vara öppet dygnet runt. Badet öppnades i juni 2025.</p></main>";
  const listing = "<main><h1>Marieviksbadet</h1><p>Badet är öppet året om.</p><li>Under vintersäsongen hålls en bassäng fri från is med hjälp av en strömbildare.</li></main>";
  const collect = (hours, facts) => parseRegistered(v, hours, facts, "2026-12-03", "2026-12-03T08:00:00Z").sections[0];
  const s = collect(project, listing);
  assert.deepEqual(s.hours[0].week, Array(7).fill([{ start: 0, end: 1440 }]));
  assert.match(s.hours[0].notes[0], /en bassäng fri från is/);
  assert.equal(collect(project.replace("dygnet runt", "dagtid"), listing).hours.length, 0);
  assert.equal(collect(project, listing.replace("öppet året om", "öppet på sommaren")).hours.length, 0);
});
