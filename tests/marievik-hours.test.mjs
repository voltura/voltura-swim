import test from "node:test";
import assert from "node:assert/strict";
import english from "../data/catalogue-english.json" with { type: "json" };
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(venue => venue.id === "marieviksbadet");
const project = "<main><p>Kajbadet har tre bassänger. Badet är en offentlig plats och kommer vara öppet dygnet runt. Badet öppnades i juni 2025.</p></main>";
const ice = "Under vintersäsongen hålls en bassäng fri från is med hjälp av en strömbildare.";
const listing = `<main>
  <h1>Marieviksbadet</h1><p>Badet är öppet året om.</p>
  <h2>Om badplatsen</h2><p>Badet består av tre bassänger med sjövatten.</p>
  <ul><li>${ice}</li><li>Det kostar inget att bada vid Marieviksbadet.</li></ul>
  <h2>Säkerhet</h2><ul>
    <li>Det är endast tillåtet att bada i bassängerna.</li>
    <li>Badplatsen är obevakad. I anslutning till badplatsen finns livräddningsutrustning.</li>
  </ul>
  <h2>Badvattenkvalitet</h2><p>Under sommaren tas regelbundet vattenprover för att mäta förekomst av vissa bakterier.</p>
</main>`;
const collect = (hours, facts) => parseRegistered(venue, hours, facts, "2026-12-03", "2026-12-03T08:00:00Z").sections[0];

test("Marieviksbadet requires the city to confirm both daily access and year-round operation", () => {
  const s = collect(project, listing);
  assert.deepEqual(s.hours[0].week, Array(7).fill([{ start: 0, end: 1440 }]));
  assert.deepEqual(s.hours[0].notes, [ice]);
  const withoutHours = collect(project.replace("dygnet runt", "dagtid"), listing);
  assert.equal(withoutHours.hours.length, 0);
  assert.equal(withoutHours.visit.notes[0], ice);
  assert.equal(collect(project, listing.replace("öppet året om", "öppet på sommaren")).hours.length, 0);
  const winterGuide = `<main><h1>Upplev vinterbad</h1><h2>Vinterbaden är stängda för säsongen</h2><h3>Marieviksbadet</h3></main>`;
  const unrelated = collect(project, winterGuide);
  assert.equal(unrelated.hours.length, 0);
  assert.equal(unrelated.closure, undefined);
  assert.deepEqual(unrelated.visit.notes, []);
});

test("Marieviksbadet links basin-specific samples and qualifies published temperatures", () => {
  const section = collect(project, listing);
  assert.deepEqual(section.visit.notes, [
    "Fri entré.",
    "Bassängerna innehåller sjövatten.",
    "Bada bara i bassängerna.",
    "Badplatsen är obevakad.",
    "Staden tar regelbundet vattenprover på sommaren. Provtemperaturerna gäller provtillfället.",
  ]);
  assert.deepEqual(section.visit.links.slice(1).map(link => new URL(link.url).pathname.split("/").at(-1)),
    ["marieviksbadet-barnbassang.html", "marieviksbadet-lekbassang.html"]);
  assert.ok(section.pools.every(pool => pool.temperature === undefined));
  for (const text of [section.hours[0].label, ice, ...section.visit.notes, ...section.visit.links.map(link => link.title)]) {
    assert.ok(english[text], `Missing exact English translation for ${text}`);
  }
  const changed = collect(project, listing.replace("Under sommaren tas regelbundet vattenprover för att mäta förekomst av vissa bakterier.",
    "Kontrollera skyltarna på plats för aktuell information."));
  assert.ok(!changed.visit.notes.some(note => note.includes("vattenprover")));
});
