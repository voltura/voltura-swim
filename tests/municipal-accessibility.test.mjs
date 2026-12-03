import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { applyAccessibilityGuide, sitevisionAccessibility } from "../scripts/municipal-accessibility.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

test("municipal access pages distinguish actual adaptations, mixed entrance access and a withdrawn lift", () => {
  const source = "https://example.se/pontusbadet";
  const page = body => load("<title>Pontusbadet - Luleå kommun</title><main>" + body + "</main>");
  const heading = "<h3>Tillgänglighet på Pontusbadet</h3>";
  const barrier = "<p>Ramp finns vid entré Bastugatan. Ramp saknas vid entré Skomakargatan.</p>";
  const lift = "<p>Lift vid bassäng.</p>";
  const active = sitevisionAccessibility(page(heading + barrier + lift), "Pontusbadet");
  assert.match(active.description, /Ramp saknas vid entré Skomakargatan.*Lift vid bassäng\./u);
  const old = { amenities: {} };
  applyAccessibilityGuide(old, undefined, source, "2026-12-03T11:00:00Z", active);
  const other = sitevisionAccessibility(page(heading + lift), "Gammelstads badhus");
  assert.equal(other, undefined);
  const failed = { amenities: {} };
  applyAccessibilityGuide(failed, old, source, "2026-12-03T12:00:00Z", other);
  assert.deepEqual(failed, old);
  const withdrawn = sitevisionAccessibility(page(heading + barrier + "<p>Lift vid bassäng saknas.</p><h3>Annat bad</h3>" + lift), "Pontusbadet");
  applyAccessibilityGuide(failed, old, source, "2026-12-03T13:00:00Z", withdrawn);
  assert.deepEqual(failed.amenities, {});
  assert.deepEqual(failed.visit, { notes: [], links: [] });
});

test("Fagerstahallen keeps indoor and seasonal outdoor lift details in their own sections", async () => {
  const indoor = venues.find(venue => venue.id === "fagerstahallen");
  const outdoor = venues.find(venue => venue.id === "fagerstahallen-utebad");
  const source = indoor.amenitiesPage.url;
  const stamp = "2026-12-03T19:00:00Z";
  const indoorDescription = "I simhallen finns en bassänglyft som kan användas för att lätt kunna ta sig ner i bassängen. Vi har även en separat lyft för bubbelpoolen.";
  const outdoorDescription = "När vi har öppet utomhus finns även en lyft i anslutning till stora bassängen.";
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const rows = weekdays.map(day => "<tr><td>" + day + "</td><td>12.00–16.00</td></tr>").join("");
  const pages = new Map([
    [indoor.hoursUrl, "<main><table><tr><th>Dag</th><th>Simhallen</th></tr>" + rows + "</table></main>"],
    [outdoor.url, "<main><h2>Utomhusbadet</h2><p>" + outdoor.requiredText + ".</p></main>"],
    [source, "<main><h2>Bassänglyft</h2><p>" + indoorDescription + " " + outdoorDescription + "</p></main>"],
  ]);
  const facilities = await importRegistered(async url => pages.get(url) ?? "", (label, run) => {
    if (label === indoor.name || label === outdoor.name || pages.has(label)) return run();
  }, undefined, stamp, "2026-12-03");
  const sections = facilities.flatMap(facility => facility.sections);
  for (const [venue, description] of [[indoor, indoorDescription], [outdoor, outdoorDescription]]) {
    const section = sections.find(item => item.id === venue.id);
    assert.deepEqual(section?.amenities.accessible, { available: true, source: { url: source, checkedAt: stamp } });
    assert.deepEqual(section.visit.notes.filter(note => note.startsWith("Tillgänglighet – ")), ["Tillgänglighet – " + description]);
  }
});
