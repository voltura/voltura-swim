import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import { refreshRegisteredAmenityPages } from "../scripts/registered.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const stamp = "2026-12-31T23:44:00Z", today = "2027-01-01";
const soft = async (_url, fn) => { try { return await fn(); } catch { return undefined; } };
const fake = (id) => ({ id, sections: [{ id, amenities: { gym: { available: null }, classes: { available: null } }, hours: [], sources: {}, visit: { notes: [], links: [] } }] });
const page = (url, title, content) => '<link rel="canonical" href="' + url + '"><title>' + title + '</title><body>' + content + '</body>';
const packages = [
  ["marholmen-spa", "https://marholmen.se/aktiviteter/gym/", "Ta del av vårt fullt utrustade inomhusgym | Marholmen",
    '<h1>Gym</h1><p>I källarplanet i vår huvudbyggnad hittar du ett fullt utrustat inomhugym med vikter, redskap och maskiner som är gratis för dig som är boende gäst att använda.</p>'],
  ["welcome-spa-barkarby", "https://www.welcomehotel.se/welcome-spa-wellness-club/", "Wellness Club & Spa | Welcome Hotel Barkarby",
    '<div class="elementor-column"><h3>Vad ingår i medlemskapet?</h3><ul><li>Stockholms härligaste spa med 35-gradig uppvärmd infinitypool, jacuzzi, ång- och torrbastu, kallbad, relaxområde och behandlingsrum.</li><li>Welcome Gym – ett modernt och välutrustat gym.</li></ul></div>'],
  ["villa-lovik-spa", "https://www.lovik.se/weekend/staycationerbjudanden/", "Staycationerbjudanden | Boka en weekend | Villa Lovik, Lidingö",
    '<div class="item"><h3>Relax & Spa by Villa Lovik</h3><div class="offer-addons"><div>Tillgång till gym</div><div>Tillgång till spa/relax, pool och bastu</div></div></div>'],
  ["skytteholm-nordic-spa", "https://www.skytteholm.se/hotell/hotellerbjudanden/spa-weekend/", "Spaweekend på Skytteholm, Ekerö. Nordic Spa nära Stockholm",
    '<main><h1>Spa Staycation</h1><ul class="wp-block-list check"><li>Två timmars entré till Nordic Spa</li><li>Tillgång till gym och spelrum med biljard, shuffleboard, pingis och sällskapsspel</li><li>Övernattning i hotellrum</li></ul></main>'],
  ["hotell-hogland-wellness", "https://www.hogland.se/paket/", "Paket - Hotell Högland",
    '<a class="elementor-cta"><h3>SPA-WEEKEND</h3><div class="elementor-cta__description">Unna dig lite avkoppling med vårt mysiga SPA-weekendpaket. Paketet inkluderar inträde till vår Wellnessavdelning, där ni blir serverade en tallrik med frukt och choklad. På Wellnessavdelningen kan ni njuta av bubbelpool, massagefåtöljer, gym, aromabastu och mycket mer.</div></a>'],
  ["season-spa-ekero", "https://seasonhotel.se/en/spa", "Spa nära Stockholm – dagspa på Ekerö | Season Spa",
    '<section id="spacation"><h2>Spacation.More spa. More Season.</h2><ul class="sp-inclusions"><li>Spa access throughout your stay*</li><li>Overnight stay</li><li>Gym access</li></ul></section>'],
];

test("New spa package evidence proves gym only at named same-property packages, retaining last-good stamps", async () => {
  for (const [id, url, title, body] of packages) {
    const input = fake(id);
    const read = async target => { if (target !== url) throw Error("offline"); return page(url, title, body); };
    const result = (await collectVerifiedSwedishFilters(input, undefined, stamp, read, soft, today)).sections[0];
    assert.deepEqual(result.amenities.gym, { available: true, source: { url, checkedAt: stamp } }, id);
    assert.match(result.visit.notes[0], /paket|medlemskap|övernattning|boende gäster/u);
    const foreign = async () => page("https://example.test/", title, body);
    const rejected = (await collectVerifiedSwedishFilters(input, undefined, stamp, foreign, soft, today)).sections[0];
    assert.equal(rejected.amenities.gym.available, null, id);
    const retained = (await collectVerifiedSwedishFilters(input, result, "2027-01-02T00:00:00Z", foreign, soft, "2027-01-02")).sections[0];
    assert.deepEqual(retained.amenities.gym, result.amenities.gym, id);
    const unrelated = fake("foreign-venue");
    assert.deepEqual(await collectVerifiedSwedishFilters(unrelated, undefined, stamp, read, soft, today), unrelated);
  }
});

test("Current Hertsö and Hönö spring courses apply only to the named pool and reviewed edition", async () => {
  const cases = [
    ["hertso-badhus", "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/minisim.html",
      '<main><h1>Minisim</h1><div class="sv-text-portlet-content"><p>Minisim vt 2027</p><p>Kurs 2: Vecka 15-22</p><p>Plats och dag: Hertsö badhus på onsdagar</p></div></main>', "Hertsö badhus", "2027-06-07"],
    ["bassangen-pa-hedens-by", "https://boka.aquabarn.se/bokning/kurstyper/13",
      '<main><h1>Välj bassäng</h1><p>Bröstsimskola 5-8 år</p><div class="card"><div class="card-header"><h3>Hönö Hedens by HÖNÖ - Varmbassäng</h3><p>Strandvägen 35, 475 40, Hönö</p></div><ul><li><div>14 mars–9 maj 2027</div></li></ul></div></main>', "Hönö Hedens by", "2027-05-10"],
  ];
  for (const [id, url, content, identity, expired] of cases) {
    const v = venues.find(x => x.id === id), rules = v.amenitiesPages.filter(x => x.url === url), original = fake(id).sections[0];
    assert.equal(rules.length, 1);
    const apply = async (html, date = today) => {
      const section = structuredClone(original);
      await refreshRegisteredAmenityPages(section, undefined, v, rules, async () => html, soft, stamp, date);
      return section;
    };
    assert.deepEqual((await apply(content)).amenities.classes, { available: true, source: { url, checkedAt: stamp } }, id);
    assert.equal((await apply(content.replace(identity, "Annan bassäng"))).amenities.classes.available, null);
    assert.equal((await apply(content, expired)).amenities.classes.available, null);
  }
});

test("Herrgårdsvillan's own gym evidence is attached only to the private-relax venue", async () => {
  const id = "hestraviken-herrgardsvillan-relax", url = "https://www.hestraviken.se/aktiviteter/litet-gym-pa-hestraviken-hotell-smaland/";
  const v = venues.find(x => x.id === id), other = venues.find(x => x.id === "hestraviken-riverside-spa");
  assert.equal(other.spaAmenityPages?.some(x => x.url === url), false);
  const scoped = { ...v, spaAmenityPages: v.spaAmenityPages.filter(x => x.url === url) };
  assert.equal(scoped.spaAmenityPages.length, 1);
  const section = { ...fake(id).sections[0], sources: { facts: { checkedAt: stamp } } };
  const html = page(url, "Gym", '<h1>Gym</h1><p>Som gäst hos oss har du tillgång till vårt minigym, beläget i Herrgårdsvillan.</p><p>Gymmet är tillgängligt utan extra kostnad för våra hotellgäster och är öppet till kl 21.00</p>');
  const result = await refreshSpaAmenities(section, undefined, scoped, async () => html, soft, stamp);
  assert.deepEqual(result.gym, { available: true, source: { url, checkedAt: stamp } });
  const wrong = await refreshSpaAmenities(section, undefined, scoped, async () => html.replace("Herrgårdsvillan", "Annan anläggning"), soft, stamp);
  assert.equal(wrong.gym.available, null);
});
