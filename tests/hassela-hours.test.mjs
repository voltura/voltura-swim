import assert from "node:assert/strict";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";

test("Hassela publishes the pool premiere and keeps week-specific swim times in their own weeks", () => {
  const url = "https://example.se/hassela";
  const venue = { id: "hassela", name: "Hassela", url, format: "datedHasselaSwim", groups: [
    { label: "Inomhusbad", kind: "swim" },
  ] };
  const facts = "<main><h1>Vintern 2026–2027</h1></main>";
  const hours = "<main><h1>Skid- och badpremiär</h1><table>"
    + "<tr><th>Vecka 49 &amp; 50 – 4–6 och 11–13 december</th><th>Dag</th><th>Klockan</th></tr>"
    + "<tr><td>Bad</td><td>Fredag</td><td>15.00-18.00</td></tr>"
    + "<tr><td>Bad v. 49</td><td>Lördag–söndag</td><td>11.00-15.00</td></tr>"
    + "<tr><td>Bad v. 50</td><td>Lördag</td><td>11.00-18.00</td></tr>"
    + "<tr><td>Bad v. 50</td><td>Söndag</td><td>11.00-15.00</td></tr></table></main>";
  const section = parseRegistered(venue, hours, facts, "2026-12-03", "2026-12-03T08:00:00Z").sections[0];
  assert.equal(section.closure.to, "2026-12-03");
  assert.deepEqual(section.exceptions.map(item => [item.from, item.intervals[0].end]), [
    ["2026-12-04", 1080], ["2026-12-11", 1080], ["2026-12-05", 900],
    ["2026-12-06", 900], ["2026-12-12", 1080], ["2026-12-13", 900],
  ]);
});
