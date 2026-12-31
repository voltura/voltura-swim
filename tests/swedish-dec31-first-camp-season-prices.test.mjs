import assert from "node:assert/strict";
import test from "node:test";
import admissions from "../data/admission-sources.json" with { type: "json" };
import venues from "../data/registered-venues.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";

const attempt = async (_, read) => read().catch(() => undefined);
const orsa = "first-camp-orsa-utomhusbad";
const sommarvik = "first-camp-sommarvik-utomhusbad";
const arcus = "arcusbadet";
const raa = "raa-vallar";
const stamp = "2026-12-31T12:00:00Z";
const canonical = url => '<link rel="canonical" href="' + url + '">';
const orsaHtml = year => canonical(admissions[orsa][0].url) +
  '<ul><li><h3>Pool</h3><div><p>Poolentré ingår för alla boende gäster!</p><p>Öppettider ' + year +
  '</p><p>Barn/senior: 70 kr<br>Vuxen: 95 kr</p><p>Då är du välkommen i mån av plats, för att poolområdet och vår destination är och ska vara en trygg och säker plats för alla semesterfirare.</p></div></li><li><h3>Golf</h3><p>Vuxen: 999 kr</p></li></ul>';
const sommarHtml = year => canonical(admissions[sommarvik][0].url) +
  '<div class="break-word"><p><strong>Priser</strong></p><p>40 kr per person</p><p>140 kr för familj</p><p>Öppettider ' + year + '</p></div>';

async function admission(id, html, day, previous) {
  const section = { id, amenities: {} };
  await refreshAdmission([{ name: id, sections: [section] }], { [id]: admissions[id] }, new Map([[id, previous]]),
    async () => html, attempt, day + "T12:00:00Z", day);
  return section;
}

test("First Camp prices require the separately scoped current-year pool season", async () => {
  for (const [id, source, expected] of [[orsa, orsaHtml, ["Barn/senior: 70 kr", "Vuxen: 95 kr"]],
    [sommarvik, sommarHtml, ["40 kr per person", "140 kr för familj"]]]) {
    const current = await admission(id, source(2026), "2026-12-31");
    assert.deepEqual(current.admission[0].prices, expected);
    assert.deepEqual((await admission(id, source(2026), "2027-01-01", current)).admission[0].prices, []);
    assert.deepEqual((await admission(id, source(2027), "2027-01-01", current)).admission[0].prices, expected);
    assert.equal((await admission(id, source(2026).replace(admissions[id][0].url, "https://firstcamp.se/other"), "2026-12-31")).admission, undefined);
  }
  assert.match((await admission(orsa, orsaHtml(2026), "2026-12-31")).admission[0].terms.join(" "), /mån av plats/u);
});

const arcusUrl = "https://firstcamp.se/destinationer/arcus-lulea/aktiviteter";
const relaxUrl = "https://firstcamp.se/aktiviteter/relax";
const raaUrl = "https://en.firstcamp.se/destinations/raa-vallar-helsingborg/activities";
const arcusHtml = '<title>Aktiviteter för hela familjen på campingen i Luleå</title>' + canonical(arcusUrl) +
  '<h1>Aktiviteter året runt på Arcus</h1><ul><li><h3>Bastu</h3><p>Bastun bokas i 2-timmarspass mellan kl. 10.00–22.00. Bokning sker i receptionen</p></li><li><h3>Relaxavdelning</h3><p>Relaxavdelningen bokas tillsammans med bastun i privata 2-timmarspass via receptionen.</p></li></ul>';
const relaxHtml = '<title>Campingar med relaxavdelning för extra avkoppling</title>' + canonical(relaxUrl) +
  '<div><h3>Relaxavdelning i Luleå</h3><h4>First Camp Arcus - Luleå</h4><p>Unna dig en stunds avkoppling med utsikt över havet. På Arcus finns en härlig relaxavdelning med bastu, bubbelpool och relaxytor – perfekt när du vill värma dig, varva ner och njuta lite extra under vistelsen.</p><ul><li>Bastu och bubbelpool</li></ul><a href="https://firstcamp.se/destinationer/arcus-lulea">Upptäck destinationen</a></div>';
const raaHtml = canonical(raaUrl) + '<h1>Great swimming and beautiful views</h1><ul><li><h3>Outdoor gym</h3><p>If you want to stay active during your camping holiday, there are plenty of possibilities to do so in the area, including our outdoor gym!</p></li></ul>';
async function filters(id, pages, operator = "First Camp", website = venues.find(v => v.id === id)?.url) {
  const facility = { id, operator, sections: [{ id, website, amenities: {}, pools: [] }] };
  return (await collectVerifiedSwedishFilters(facility, undefined, stamp, async url => {
    if (!pages[url]) throw Error("Source unavailable");
    return pages[url];
  }, attempt)).sections[0];
}

test("First Camp separates Arcus spa access from open-air pools and qualifies Råå outdoor gym", async () => {
  const pages = { [arcusUrl]: arcusHtml, [relaxUrl]: relaxHtml, [raaUrl]: raaHtml };
  const entry = await filters(arcus, pages);
  assert.equal(entry.amenities.sauna.available, true);
  assert.equal(entry.amenities.hotTub.available, true);
  assert.match(entry.visit.notes.join(" "), /separat tillträde.*separat bokningsbara/u);
  assert.equal((await filters(raa, pages)).amenities.gym.available, true);
  assert.match((await filters(raa, pages)).visit.notes.join(" "), /utegym.*daggäster/u);
  assert.deepEqual((await filters(arcus, pages, "Other operator")).amenities, {});
  assert.deepEqual((await filters(arcus, pages, "First Camp", "https://firstcamp.se/destinationer/other/pool")).amenities, {});
  assert.equal((await filters(arcus, { ...pages, [relaxUrl]: relaxHtml.replace("First Camp Arcus - Luleå", "Another destination") })).amenities.hotTub, undefined);
});
