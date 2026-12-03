import test from "node:test";
import assert from "node:assert/strict";
import { importRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const venue = venues.find(v => v.id === "varby-simhall");
const block = (title, body) => '<section><h2 class="sa-paragraph__title">' + title + "</h2>" + body + "</section>";
const hours = block("Ordinarie öppettider", "<table>" + ["Måndagar", "Tisdagar", "Onsdagar", "Torsdagar", "Fredagar", "Lördagar", "Söndagar"]
  .map(day => "<tr><td>" + day + "</td><td>09:00-11:00</td><td>Familjebad</td><td>Lilla bassängen stänger kl 10:30</td></tr>").join("") + "</table>") +
  block("Bassängschema - Ordinarie öppettider", '<figure><a href="https://cdn.sportadmin.se/845/current.webp"><img alt="Bassängschema"></a></figure>') +
  block("Avvikande öppettider", "<p>Stängt följande helgdagar:</p><ul><li>6 januari – Trettondedag jul</li></ul>");
const pools = block("Vårby simhall", "<p>Simhallen har en 25-metersbassäng med fyra banor. I duschrummen finns bastu.</p>" +
  "<p>Utöver motionssim erbjuder vi även vattengymnastik.</p><p><strong>Stora bassängen:</strong><br>Storlek: 25,00 m * 9,30 m<br>Temperatur: ca 27,5 grader</p>" +
  "<p><strong>Undervisningsbassäng</strong> (tillgänglig för allmänheten när inga simskolor pågår):<br>Storlek: 9,30 m * 5,00 m<br>Djup: min 80 cm - max 100 cm<br>Temperatur: ca 31,5 grader</p>") +
  block("Annat bad", "<p>Stora bassängen: Temperatur: 38 grader</p>");

test("Vårby operator refresh collects venue-specific pools, public schedules, holiday closures and contact details", async () => {
  const sources = new Map([[venue.hoursUrl, hours], [venue.supplementalPoolsUrl, pools],
    [venue.factsUrl, block("Kontakta Vårby simhall", '<p>Telefon: 08-777 65 39 - knappval 5.</p><a href="mailto:reception@example.se">Kontakt</a>')]]);
  const stamp = "2026-12-03T11:00:00Z";
  const refresh = previous => importRegistered(async url => {
    if (!sources.has(url)) throw new Error("Missing source");
    return sources.get(url);
  }, async (label, run) => {
    if (label === venue.name) return run();
    if (label.startsWith("https:")) return run().catch(() => undefined);
  }, previous, stamp, "2026-12-03");
  const facilities = await refresh(), section = facilities[0].sections[0];
  assert.deepEqual(section.pools.map(p => [p.kind, p.length, p.lanes, p.temperature]), [
    ["lap", 25, 4, [27.5, 27.5]], ["teaching", 9.3, undefined, [31.5, 31.5]],
  ]);
  assert.ok(section.visit.notes.some(note => /djup 80–100 cm, tillgänglig för allmänheten/.test(note)));
  assert.ok(section.visit.notes.includes("Simhallen tar inte emot kontanter."));
  assert.ok(section.visit.notes.includes("Välj knappval 5 när du ringer simhallen."));
  assert.deepEqual(section.visit.links, [{ title: "Badentré", url: "https://www.sodertornsim.se/sida/?ID=95121" }]);
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.amenities.classes.available, true);
  assert.deepEqual(section.holidays, [{ name: "trettondagen", kind: "closed" }]);
  assert.equal(section.hours[0].week[0][0].note, "Lilla bassängen stänger kl 10:30");
  assert.equal(section.contact.phone, "08-777 65 39");
  assert.equal(section.contact.email, "reception@example.se");
  assert.equal(section.schedules[0].url, "https://cdn.sportadmin.se/845/current.webp");
  sources.set(venue.supplementalPoolsUrl, block("Annat bad", "<p>Stora bassängen:</p>"));
  sources.set(venue.hoursUrl, hours.replaceAll("current.webp", "next.webp"));
  const retained = (await refresh({ facilities }))[0].sections[0];
  assert.deepEqual(retained.pools, section.pools);
  assert.equal(retained.amenities.classes.available, true);
  assert.equal(retained.schedules[0].url, "https://cdn.sportadmin.se/845/next.webp");
});
