import assert from "node:assert/strict";
import test from "node:test";
import registry from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const byId = id => registry.find(venue => venue.id === id);
const stamp = "2026-12-29T13:00:00Z";

test("Oxievångsbadet keeps the verified renovation closure when the facts page loses its notice", () => {
  const venue = byId("oxievangsbadet");
  const source = venue.factsUrl ?? venue.url;
  const opening = "<main><h1>Oxievångsbadet</h1><h2>Ordinarie öppettider</h2>" +
    "<p>Måndag–söndag: 09.00–20.00</p><p>Följande öppettider gäller 1 januari–31 maj och 1 september–31 december.</p>" +
    "<h2>Avvikande öppettider</h2><p>Stängt: Julafton.</p>" +
    "<p>60 minuter innan stängning: kassan stänger.</p><p>30 minuter innan stängning: bassänger stänger.</p></main>";
  const facts = '<link rel="canonical" href="' + source + '"><main><h1>Oxievångsbadet</h1>' +
    "<div><h2>Stängt för renovering 28 december–5 januari</h2>" +
    "<p>Vi håller stängt för renovering 28 december–5 januari och öppnar igen 6 januari klockan 09.00.</p></div></main>";
  const run = (html, prior, today = "2026-12-29") =>
    parseRegistered(venue, opening, html, today, stamp, undefined, prior).sections[0];
  const before = run(facts);
  assert.ok(before.notices.some(n => n.from === "2026-12-28" && n.to === "2027-01-05"));
  for (const html of [undefined, "<main><h1>Temporärt fel</h1></main>"]) {
    const section = run(html, before);
    assert.deepEqual(section.notices, before.notices);
    assert.deepEqual(hoursFor(section, section.hours.find(group => group.kind === "swim"), "2026-12-29"), []);
  }
  assert.ok(!run(undefined, before, "2027-01-06").notices.some(n => n.from === "2026-12-28"));
});

test("a broken historical photo does not drop another photo or stop another venue from refreshing", async () => {
  const first = byId("osmo-simhall");
  const second = byId("oxievangsbadet");
  const source = new URL(first.photoSources[0].url ?? first.url, first.url).href;
  const photo = { source, url: new URL("/existing.jpg", source).href, caption: "Existing photo", cover: true };
  const previous = { facilities: [{ id: first.id, sections: [{ id: first.id, photos: [
    { source, url: "relative-url" }, photo,
  ] }] }] };
  const errors = [];
  const opening = "<main><h1>Oxievångsbadet</h1><h2>Ordinarie öppettider</h2>" +
    "<p>Måndag–söndag: 09.00–20.00</p><p>Följande öppettider gäller 1 januari–31 maj och 1 september–31 december.</p>" +
    "<h2>Avvikande öppettider</h2><p>Stängt: Julafton.</p>" +
    "<p>60 minuter innan stängning: kassan stänger.</p><p>30 minuter innan stängning: bassänger stänger.</p></main>";
  const results = await importRegistered(async url => {
    if (url === (second.hoursUrl ?? second.url)) return opening;
    throw new Error("Offline fixture");
  }, async (label, read) => {
    if (label !== first.name && label !== second.name && !label.startsWith("Photos for ") && label !== first.name + " (venue photos)" && !URL.canParse(label)) return;
    try { return await read(); } catch { errors.push(label); }
  }, previous, stamp, "2026-12-29");
  assert.ok(errors.includes(first.name));
  assert.deepEqual(results.find(facility => facility.id === first.id).sections[0].photos, [photo]);
  assert.equal(results.find(facility => facility.id === second.id).sections[0].sources.hours.checkedAt, stamp);
});
