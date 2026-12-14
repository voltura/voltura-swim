import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import rules from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";

const now = "2026-12-13T04:30:00Z";
const later = "2026-12-13T05:30:00Z";
const today = now.slice(0, 10);
const scope = id => venues.find(value => value.id === id);
const row = id => ({ id, amenities: {}, hours: [], photos: [{ url: "https://example.test/keep.jpg" }] });
const canonical = (url, body) => `<link rel="canonical" href="${url}">${body}`;
const unavailable = async () => { throw Error("HTTP 503"); };
const safe = async (_label, go) => { try { return await go(); } catch { return undefined; } };
const from = pages => async address => pages.get(address) ?? unavailable();
const fetchAmenity = async (id, pages, expected) => {
  const venue = scope(id), section = row(id);
  const checked = await refreshSpaAmenities(section, undefined, venue, from(pages), safe, now);
  for (const [field, value] of Object.entries(expected)) assert.equal(checked[field]?.available, value);
  assert.deepEqual(await refreshSpaAmenities(section, { ...section, amenities: checked }, venue, unavailable, safe, later), checked);
  assert.deepEqual(section.hours, []);
};

test("Högbo, Foresta and Starby keep filters scoped to public spa access", async () => {
  const h = scope("hogbo-brukshotell-spa"), s = scope("starby-spa"), f = scope("villa-foresta-acqua-di-foresta");
  const source = (venue, key, predicate = () => true) => venue.spaAmenityPages.find(page => page.keys.includes(key) && predicate(page)).url;
  const gym = source(h, "gym"), hogboAge = source(h, "babysim"), forestaAge = source(f, "babysim");
  const starbyFood = source(s, "cafe"), starbyAge = source(s, "babysim");
  await fetchAmenity(h.id, new Map([
    [gym, canonical(gym, '<div class="cms-article"><h1>Gym</h1><p>Det nya gymmet ger dig som boende gäst eller du som gästar Spaet möjligheten att träna under din vistelse.</p></div>')],
    [hogboAge, canonical(hogboAge, '<div class="cms-article"><p>Dessa spatider är öppna för alla från 3 år och uppåt:</p></div>')],
  ]), { gym: true, babysim: false });
  await fetchAmenity(f.id, new Map([[forestaAge, canonical(forestaAge, '<main><div class="faq-item"><button>Vad är åldersgränsen på Acqua di Foresta?</button>' +
    '<div class="faq-inner"><p>Åldersgränsen i Acqua di Foresta är 16 år, i målsmans sällskap.</p></div></div></main>')]]), { babysim: false });
  await fetchAmenity(s.id, new Map([[starbyFood, canonical(starbyAge, '<main><div class="pp-sub-heading"><h2>Finns det mat och dryck på spa?</h2>' +
    '<p>I spabaren kan du köpa dryck under besöket.</p><p>Barn under 3 år får inte vistas i poolområdet av säkerhetsskäl.</p></div></main>')]]), { babysim: false, cafe: true });
  const first = s.pools.find(pool => pool.name === "Inomhuspool med champagnebubblor");
  assert.ok(first);
  assert.equal(s.environment, "mixed");
  assert.equal(s.pools.length, 3);
});

test("FLOW adult day entry and pool temperature come from separate exact pages", async () => {
  const id = "stromstad-flow-spa", venue = scope(id), a = rules[id][0], pool = venue.poolTemperatures;
  const html = canonical(a.url, '<main><section class="block--section-258925"><h4>Dagspa</h4>' +
    '<p>Entré till Flow Spa</p><p>425 kr /person</p><p>Efter besöket i spat kan du ta en tur till Nötholmen, naturreservatet som ligger precis vid hotellet, eller besöka vår restaurang för lunch eller middag.</p>' +
    '</section><section><p>För boende: 295 kr/person</p></section></main>');
  await fetchAmenity(id, new Map([[a.url, html]]), { cafe: true });
  const section = row(id), facilities = [{ name: id, sections: [section] }];
  await refreshAdmission(facilities, { [id]: rules[id] }, new Map(), from(new Map([[a.url, html]])), safe, now, today);
  assert.deepEqual(section.admission[0].prices, ["425 kr /person"]);
  const prior = structuredClone(section);
  await refreshAdmission(facilities, { [id]: rules[id] }, new Map([[id, prior]]), unavailable, safe, later, today);
  assert.deepEqual(section.admission, prior.admission);
  section.pools = structuredClone(venue.pools);
  const pdf = canonical(pool.url, '<main><p>Känn värmen i den stora poolen som håller 32 grader, året runt.</p><p>Vår jacuzzi är 37 grader.</p></main>');
  refreshNamedPoolTemperatures(section, undefined, pool, pdf, { url: pool.url, checkedAt: now });
  assert.deepEqual(section.pools[0].temperature, [32, 32]);
  assert.equal(section.pools[0].temperatureSource.url, pool.url);
  assert.equal(section.pools[1].temperature, undefined);
});
