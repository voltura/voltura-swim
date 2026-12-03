import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";

test("Härjedalen refreshes each pool's own directory entry independently of its timetable", async () => {
  const [hede, lillhardal] = ["hede-simhall", "lillhardals-simhall"].map(id => venues.find(venue => venue.id === id));
  const card = (venue, text) => '<li><a href="' + new URL(venue.url).pathname + '"><h2>' + venue.name + '</h2><p>' + text + '</p></a></li>';
  const neighbor = card(lillhardal, "Simbassäng, bastu, simhallsbokningar");
  const stamp = "2026-12-03T08:00:00Z";
  const run = async (text, degrees, when, previous) => {
    const directory = "<main><ul>" + neighbor + (text ? card(hede, text) : "") + "</ul></main>";
    const hours = "<main><h1>Simhallen i Hede</h1><table><tr><th>Dag</th><th>Tid</th></tr>" +
      "<tr><td>Tisdag - allmänhetens bad</td><td>16.45-18.45</td></tr>" +
      "<tr><td>Torsdag - babysim jämna veckor (" + degrees + " grader i vattnet)</td><td>16.00-16.45</td></tr></table></main>";
    const facilities = await importRegistered(async url => {
      if (url === hede.url) return hours;
      assert.equal(url, hede.directory);
      return directory;
    }, async (name, action) => {
      if (name === hede.name) return action();
      if (name === hede.directory) {
        try { return await action(); } catch (error) {
          assert.match(error.message, /Missing municipal directory entry/u);
        }
      }
    }, previous, when, "2026-12-03");
    return { facilities };
  };

  const first = await run("Simbassäng, bastu, babybad, simhallsbokningar", 32, stamp);
  const section = first.facilities[0].sections[0];
  assert.deepEqual(section.pools, [{ name: "Simbassäng" }]);
  assert.equal(section.amenities.sauna.available, true);
  assert.deepEqual(section.sources.details, { url: hede.directory, checkedAt: stamp });
  assert.match(section.visit.notes[0], /jämna veckor \(32 grader i vattnet\) 16.00-16.45/u);
  assert.deepEqual(section.hours[0].week[3], []);

  const outage = await run("", 31, "2026-12-03T08:30:00Z", first);
  const retained = outage.facilities[0].sections[0];
  assert.deepEqual(retained.sources.details, section.sources.details);
  assert.deepEqual(retained.pools, section.pools);
  assert.equal(retained.amenities.sauna.available, true);
  assert.match(retained.visit.notes[0], /31 grader/u);

  const changed = await run("Simhallsbokningar", 31, "2026-12-03T09:00:00Z", outage);
  const updated = changed.facilities[0].sections[0];
  assert.deepEqual(updated.pools, []);
  assert.equal(updated.amenities.sauna.available, null);
  assert.equal(updated.sources.details.checkedAt, "2026-12-03T09:00:00Z");
});
