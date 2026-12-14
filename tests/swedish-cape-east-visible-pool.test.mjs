import assert from "node:assert/strict";
import test from "node:test";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };
import admission from "../data/admission-sources.json" with { type: "json" };

const id = "cape-east-utomhuspool", today = "2026-12-14", stamp = today + "T01:15:00Z";
const venue = venues.find(v => v.id === id);
const rates = '<p>Vuxna (exkl. lån av handduk): 100 SEK<br>Barn 7-14 år (exkl. lån av handduk): 50 SEK</p>';
const evidence = "<p>Vi öppnar upp vår utomhuspool så den är tillgänglig för alla.</p><p>Closed for the season</p>";
const hidden = content => '<div class="elementor-hidden-desktop elementor-hidden-tablet elementor-hidden-mobile">' + content + "</div>";
const page = content => "<main><h1>Aktiviteter på Cape East</h1>" + content + "</main>";
const attempt = async (_, read) => { try { return await read(); } catch { return; } };

test("Cape East does not refresh public pool status or prices from an all-device hidden template", async () => {
  const visible = parseRegistered(venue, page(evidence), null, today, stamp);
  assert.ok(visible.sections[0].closure);
  assert.throws(() => parseRegistered(venue, page(hidden(evidence)), null, today, stamp), /Unrecognized public admission page/u);
  const priorStamp = today + "T00:15:00Z";
  const prior = parseRegistered(venue, page(evidence), null, today, priorStamp);
  const result = await importRegistered(async () => page(hidden(evidence)), (label, run) => {
    if (/cape east|capeeast/iu.test(label)) return attempt(label, run);
  }, { facilities: [prior] }, stamp, today);
  const retained = result.find(f => f.sections[0].id === id).sections[0];
  assert.equal(retained.sources.hours.checkedAt, priorStamp);
  const s = { id };
  await refreshAdmission([{ name: venue.name, sections: [s] }], admission, new Map(), async () => page(rates), attempt, stamp, today);
  assert.equal(s.admission[0].prices.length, 2);
  await refreshAdmission([{ name: venue.name, sections: [s] }], admission, new Map(), async () => page(hidden(rates)), attempt, stamp, today);
  assert.equal(s.admission, undefined);
});
