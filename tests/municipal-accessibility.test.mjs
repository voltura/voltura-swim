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

test("Malmö accessibility uses visible features for the public pool section", async () => {
  const indoor = venues.find(venue => venue.id === "hylliebadet");
  const outdoor = venues.find(venue => venue.id === "rosengardsbadet");
  const indoorSource = indoor.amenitiesPages.find(page => page.accessibilityGuide).url;
  const outdoorSource = outdoor.amenitiesPage.url;
  const stamp = "2026-12-03T19:00:00Z";
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => "<p>" + day + " 09.00–17.00</p>").join("");
  const hours = "<main><h2>Ordinarie öppettider</h2>" + rows + "<h2>Avvikande öppettider</h2>"
    + "<p>60 minuter innan stängning: insläpp</p>\n<p>30 minuter innan stängning: bassänger</p></main>";
  const loanEquipment = "Du kan bland annat låna badrullstolar, badliftar och flythjälpmedel.";
  const indoorGuide = (visibleEquipment) => `<div>
    <div class="af-ng__main"><main><h1>Tillgänglighet på Hylliebadet</h1></main></div>
    <p>Om du har Malmönyckeln kan du ta med dig en stödperson som inte behöver betala entré.</p>
    <p>Bassängen Vågen är särskilt anpassad. Här finns en lyftplatta för ned- och uppgång i vattnet, och djupet i bassängen går att anpassa.</p>
    ${visibleEquipment}<script>const cachedDescription = "${loanEquipment}";</script></div>`;
  const outdoorGuide = (outdoorLift) => `<main><h1>Tillgänglighet på Rosengårdsbadet</h1>
    <p>Badrullstolar finns tillgängliga att använda på utomhusbadet samt vid inomhusbassängen.
    En elektrisk lift för upp- och nedgång i bassängen finns vid inomhusbassängen.
    ${outdoorLift} Kontakta personalen så hjälper de dig.</p>
    <h2>Omklädningsrum inomhus</h2><p>Det finns en duschbrits.</p></main>`;
  const pages = new Map([
    [indoor.hoursUrl, hours],
    [outdoor.hoursUrl, "<main><p>Badet håller öppet för allmänheten 1 juni–31 augusti.</p></main>"],
    [indoorSource, indoorGuide("<p>" + loanEquipment + "</p>")],
    [outdoorSource, outdoorGuide("Liften går även att använda utomhus.")],
  ]);
  const importSections = async previous => {
    const facilities = await importRegistered(async url => pages.get(url) ?? "", (label, run) => {
      if (label === indoor.name || label === outdoor.name || pages.has(label)) return run();
    }, previous, stamp, "2026-12-03");
    return { facilities };
  };
  const confirmed = await importSections();
  const section = (catalogue, id) => catalogue.facilities.find(facility => facility.id === id).sections[0];
  assert.deepEqual(section(confirmed, indoor.id).amenities.accessible, {
    available: true, source: { url: indoorSource, checkedAt: stamp },
  });
  assert.deepEqual(section(confirmed, outdoor.id).visit.notes, [
    "Tillgänglighet – Badrullstolar finns på utebadet. Den elektriska bassängliften går att använda utomhus. Be personalen om hjälp.",
  ]);
  pages.set(indoorSource, indoorGuide(""));
  pages.set(outdoorSource, outdoorGuide("Liften används inomhus."));
  const changed = await importSections(confirmed);
  assert.ok(!section(changed, indoor.id).visit.notes.some(note => note.startsWith("Tillgänglighet – ")));
  assert.ok(!section(changed, outdoor.id).visit?.notes.some(note => note.startsWith("Tillgänglighet – ")));
});
