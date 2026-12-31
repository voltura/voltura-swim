import test from "node:test";
import assert from "node:assert/strict";
import { importRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import catalog from "../public/data/catalog.v1.json" with { type: "json" };
import rules from "../data/admission-sources.json" with { type: "json" };
import venues from "../data/registered-venues.json" with { type: "json" };

const parent = "hestraviken-riverside-spa", privateId = "hestraviken-herrgardsvillan-relax";
const venue = venues.find(v => v.id === privateId), url = venue.url, stamp = "2026-12-31T10:09:00Z";
const old = { facilities: catalog.facilities.filter(f => f.id === parent) };
const source = '<link rel="canonical" href="' + url + '"><main><h1>Privat massagepool</h1>' +
  '<p>Välkommen. I vår privata relaxavdelning kan du njuta av en massagepool med 38-gradigt vatten och värmande bastu – helt avskilt från andra gäster.</p>' +
  '<h2>Din egna oas i Herrgårdsvillan</h2><p>Upplev total avkoppling i Hestravikens privata relaxavdelning, belägen i Herrgårdsvillan. Här kan du hyra en helt egen avdelning.</p>' +
  '<h2>Privat Relax för skön avkoppling</h2><p>I anslutning till relaxen ligger även vårt gym.</p>' +
  '<div><h2>Privat badupplevelse för hela familjen</h2><div class="text-content"><p>Här är även barn under 8 år välkomna, vilket inte är fallet i vårt Riverside Spa.</p></div></div>' +
  '<div><h2>Boka din egen tid</h2><div class="text-content"><p>Den kan bokas separat eller som en del av vissa av våra paketerbjudanden.</p>' +
  '<p>175 kr per person och timme</p><p>150 kr per person och timme för boende gäster</p><p>Barn upp till 12 år betalar halva priset.</p></div></div></main>';
const read = html => async candidate => { if (candidate === url) return html; throw Error("Source not in test scope"); };
const safe = async (_label, action) => { try { return await action(); } catch { return undefined; } };

test("Hestraviken separate Herrgårdsvillan private rental adds one distinct section, never alters Riverside", async () => {
  const facilities = await importRegistered(read(source), safe, old, stamp, "2026-12-31");
  const grouped = facilities.find(f => f.id === parent);
  assert.deepEqual(grouped.sections.map(s => s.id), [parent, privateId]);
  assert.ok(!facilities.some(f => f.id === privateId));
  const riverside = grouped.sections[0], relax = grouped.sections[1];
  assert.deepEqual(riverside.pools, old.facilities[0].sections[0].pools);
  assert.deepEqual(relax.pools, [{ name: "Privat massagepool", kind: "leisure", temperature: [38, 38], temperatureSource: { url, checkedAt: stamp } }]);
  assert.equal(relax.reservationOnly, true);
  assert.deepEqual(relax.hours, []);
  assert.equal(relax.address, "Hestraviken, Herrgårdsvillan");
  assert.deepEqual(relax.amenities.hotTub, { available: true, source: { url, checkedAt: stamp } });
  assert.equal(relax.amenities.gym.available, null);
  assert.match(relax.visit.notes.join(" "), /Barn under 8 år är välkomna/u);
  await refreshAdmission([grouped], rules, new Map(), read(source), safe, stamp, "2026-12-31");
  assert.deepEqual(relax.admission[0].prices, ["175 kr per person och timme", "150 kr per person och timme för boende gäster"]);
  assert.deepEqual(relax.admission[0].terms, ["Barn upp till 12 år betalar halva priset."]);
  assert.ok(isCatalogue({ ...catalog, facilities: [grouped] }, 1));
  assert.equal(venues.filter(v => v.id === privateId).length, 1);
});

test("Hestraviken room or Riverside sales copy is not enough to create a private bath section", async () => {
  for (const html of [source.replace("<h1>Privat massagepool</h1>", "<h1>Riverside Spa</h1>"),
    source.replace("Den kan bokas separat eller som en del av vissa av våra paketerbjudanden.", "Det ingår bara för boende gäster."),
    source.replace("<p>175 kr per person och timme</p>", "<p hidden>175 kr per person och timme</p>"),
    source.replace("belägen i Herrgårdsvillan", "belägen i Spavillan")]) {
    const facilities = await importRegistered(read(html), safe, old, stamp, "2026-12-31");
    assert.deepEqual(facilities.find(f => f.id === parent).sections.map(s => s.id), [parent]);
  }
});
