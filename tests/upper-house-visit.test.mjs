import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import translations from "../data/catalogue-english.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "upper-house-spa");
const page = (url, heading, body) => `<head><link rel="canonical" href="${url}"></head><main><h1>${heading}</h1>${body}</main>`;
const day = "https://upperhouse.se/erbjudanden/dagspa/";
const evening = "https://upperhouse.se/erbjudanden/kvallsspa/";
const pages = new Map([
  [venue.url, page(venue.url, "Våra spaentréer", "<p>I vårt spa får du bland annat tillgång till alla våra pooler, bastur, hamam och upplevelsedusch. Det ingår även badrock, handduk, tofflor och dessutom utsikt.</p>")],
  [venue.hoursUrl, page(venue.hoursUrl, "Våra öppettider", `<div class="text-column"><h2>Öppettider Spa</h2><p>Måndag-torsdag: 08.00 – 20.00</p><p>Fredag: 08.00 – 21.00</p><p>Lördag: 09.00 – 22.00</p><p>Söndag: 09.00 – 21.00</p></div><p><em>Upper House Spa är kontantfritt och åldersgräns är 18 år. Från 15 år i målsmans sällskap.</em></p>`)],
  [venue.factsUrl, page(venue.factsUrl, "Hotell med pool i Göteborg", "<p>Upper House Spa erbjuder tre magiska pooler och den mest unika är vår utanpåhängande utomhuspool med glasgolv. Härifrån har du utsikt medan du kopplar av i det varma vattnet. Trots att det är en utomhuspool så är den öppet året om. Det går även att slå på härliga bubblor i poolen.</p>")],
  [day, page(day, "Dagspa", "<p><strong>Söndag-torsdag från 395:-/person&nbsp;</strong><br>\nStarttid bokas mellan kl 09.00-15.30.<br>")],
  [evening, page(evening, "Kvällsspa", "<p><strong>Söndag-torsdag&nbsp; från 495:-/person<br></strong>Starttid bokas kl 16.00, 16.30, 17.00, 17.30 eller 18.00. På söndagar kan du boka starttid fram till 19.00.<br></p>")],
]);
const run = async (fixtures, prior) => (await importRegistered(async url => {
  if (!fixtures.has(url)) throw Error("No fixture");
  return fixtures.get(url);
}, async (_, read) => { try { return await read(); } catch { return undefined; } },
prior && { facilities: [prior] }, "2026-12-19T13:00:00Z", "2026-12-19")).find(f => f.id === venue.id);

test("Upper House imports booking starts as visit guidance, not opening hours, and keeps both credited photos", async () => {
  const first = await run(pages);
  const [section] = first.sections;
  const expected = [/09\.00 och 15\.30/u, /fram till 19\.00/u, /kontantfritt/u, /hamam och upplevelsedusch/u, /glasgolv och bubblor/u];
  for (const match of expected) {
    const note = section.visit.notes.find(value => match.test(value));
    assert.ok(note, String(match));
    assert.ok(translations[note]);
  }
  assert.equal(section.booking[0].url, venue.url);
  assert.deepEqual(section.hours[0].week[0], [{ start:480, end:1200 }]);
  assert.deepEqual(section.hours[0].week[6], [{ start:540, end:1260 }]);
  assert.notEqual(section.amenities.hotTub?.available, true);
  assert.equal(section.photos.length, 2);
  assert.equal(section.photos[0].cover, true);
  assert.match(section.photos[1].preview, /utomhuspool-300x200[.]jpeg$/u);
  assert.ok(section.photos.every(photo => photo.source === venue.factsUrl && photo.publisher === "Upper House"));
  const broken = new Map(pages);
  broken.set(day, broken.get(day).replace('09.00-15.30.', '10.00-15.30.'));
  broken.set(evening, broken.get(evening).replace(evening, "https://upperhouse.se/erbjudanden/anna/"));
  const [next] = (await run(broken, first)).sections;
  assert.ok(!next.visit.notes.some(note => expected.slice(0,2).some(match => match.test(note))));
});
