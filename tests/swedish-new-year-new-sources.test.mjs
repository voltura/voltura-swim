import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import { reviewedKrokomNominalWater } from "../scripts/swedish-verified-water.mjs";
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

test("New spa bar and package sources keep visitor notes without an unsupported café; daily browser cache never renews a stamp", async () => {
  const cases = [
    ["hotell-havsbaden-grisslehamn", "https://hotellhavsbaden.se/spa/spabaren", "Spabaren | Hotell Havsbaden Grisslehamn",
      '<h1>Spabarenrefections &amp; snacks</h1><p>Mackor, sallader, snacks, drinkar och smoothies — serverat mitt i spaupplevelsen. Slå dig ner mellan baden och unna dig en paus.</p><p>I Spabaren möts härliga smaker och avkoppling. Här hittar du allt från räkmacka och charkbricka till handgjorda drinkar, smoothies från SoGoNice och ett noggrant utvalt vinurval. Allt serveras direkt i spat så du kan njuta utan att kläs om.</p>', true],
    ["sense-spa-lulea", "https://sensespa.se/en", "Sense Spa Luleå | Day spa with relaxation pool, saunas and lounge",
      '<main><h1>Sense Spa</h1><p>Rest with a view over Luleå. Fruit and water are provided, and the bar serves smoothies, cava and beer.</p></main>', true],
    ["the-winery-hotel-rooftop-pool", "https://www.thewineryhotel.se/wine-food/rooftop-bar", "Winery Rooftop Bar | The Winery Hotel",
      '<h1>WINERY ROOFTOP BAR</h1><p>Här kan du njuta av ett glas vin, framställt i hotellets vineri i lobbyn eller på den egna toskanska vingården Terreno, medan du ser solen gå ner över hustaken. I takbaren serveras även utvalda drinkar, öl, cider, goda alkoholfria drycker och lättare mat.</p><p>Poolen är enbart öppen för hotellets gäster. Det bästa sättet att njuta av vår rooftop pool är därför att checka in och göra besöket till en hotellvistelse.</p>'],
    ["riverton-serenity-spa", "https://www.riverton.se/paket-och-erbjudanden-i-goteborg/afternoon-tea-spa", "Afternoon Tea & Spa på söndagar i Göteborg | Hotel Riverton",
      '<h1>Afternoon Tea & Spa</h1><p>Kombinera Afternoon Tea med avkoppling i vårt fina Serenity Spa & Gym. Börja eller avsluta med vår Afternoon Tea som serveras från kl. 15:00 på söndagar i View Skybar & Restaurant på våning 12.</p><ul><li>Afternoon Tea</li><li>Dagspa i Serenity Spa & Gym</li></ul>'],
    ["strand-hotel-visby-relax", "https://www.strandhotel.se/skraddarsydda-konferenspaket/", "Konferenspaket Gotland - Skräddarsytt | Strand Hotel i Visby",
      '<main><h1>Konferenspaket Gotland</h1><p>För er som vill avsluta dagen i vår relax med pool och bastu går det att boka till. Det finns även möjlighet att få ost och charkbricka serverad till relaxen.</p></main>'],
    ["carlia-spa-club-lagoon", "https://www.carlia.com/sv/vibe-gym", "Vibe Gym i Uddevalla | Hotellgym på Carlia Hotel & Resort | Carlia",
      '<main><h1>Vibe Gym</h1><p>Byt vardagstempo mot hotellkänsla, spa och middag mitt i veckan. Skyline Weekday passar dig som vill checka in, träna i Vibe Gym, varva ner i Spa Club Lagoon och avsluta dagen med en 3-rätters middag på Pub 1803.</p></main>'],
  ];
  for (const [id, url, title, body, daily, canonical = url] of cases) {
    const venue = venues.find(v => v.id === id);
    const input = fake(id);
    const retired = ["hotell-havsbaden-grisslehamn", "sense-spa-lulea", "the-winery-hotel-rooftop-pool"].includes(id);
    if (retired) {
      Object.assign(input,{name:venue.name,operator:venue.operator,municipalityCode:venue.municipalityCode});
      Object.assign(input.sections[0],{name:venue.name,address:venue.address,website:venue.url,environment:venue.environment,
        pools:[{name:"Bassäng",kind:"leisure"}]});
    }
    input.sections[0].amenities.cafe = { available: null };
    const ok = async target => { assert.equal(target, url); return page(canonical, title, body); };
    const result = (await collectVerifiedSwedishFilters(input, undefined, stamp, ok, soft, today)).sections[0];
    assert.equal(result.amenities.cafe.available,null,id);
    assert.match(result.visit.notes.join(" "),/spabar|relaxloungen|Rooftop Bar|förbokad konferens|Afternoon Tea|Skyline Weekday/u);
    assert.ok(result.visit.links.some(l => l.url === url));
    const foreign = async () => page("https://example.test/", title, body);
    assert.equal((await collectVerifiedSwedishFilters(input, undefined, stamp, foreign, soft, today)).sections[0].amenities.cafe.available, null, id);
    if (retired) {
      const prior = structuredClone(result);
      prior.amenities.cafe = {available:true,source:{url,checkedAt:stamp}};
      const old = {...input,sections:[prior]}, now = "2027-01-01T20:00:00Z";
      const calls = [], offline = async src => { calls.push(src); throw Error("offline"); };
      const repaired = (await collectVerifiedSwedishFilters(old,prior,now,offline,soft,today)).sections[0];
      assert.deepEqual(repaired.amenities.cafe,{available:null},id);
      assert.deepEqual(repaired.visit,prior.visit);
      assert.deepEqual(repaired.sources.visit,prior.sources.visit);
      assert.deepEqual(repaired.pools,prior.pools);
      const expected = {...prior.amenities,cafe:{available:null}};
      const late = await refreshSpaAmenities(repaired,prior,{...venue,spaAmenityPages:venue.spaAmenityPages??[]},offline,soft,now);
      assert.deepEqual(late,expected,id);
      const wrong = {...old,sections:[{...prior,address:"Fel adress"}]};
      assert.equal((await collectVerifiedSwedishFilters(wrong,prior,now,offline,soft,today)).sections[0].amenities.cafe.available,true);
      for(const available of [true,false]){
        const cafe={available,source:{url:"https://example.test/actual-cafe",checkedAt:stamp}};
        const independent={...prior,amenities:{...prior.amenities,cafe}};
        const inCurrent=await collectVerifiedSwedishFilters({...old,sections:[independent]},prior,now,offline,soft,today);
        assert.deepEqual(inCurrent.sections[0].amenities.cafe,cafe);
        const inPrevious=await collectVerifiedSwedishFilters(input,independent,now,offline,soft,today);
        assert.deepEqual(inPrevious.sections[0].amenities.cafe,cafe);
      }
      const newer={...prior,amenities:{...prior.amenities,cafe:{available:true,source:{url,checkedAt:now}}}};
      assert.deepEqual((await collectVerifiedSwedishFilters({...old,sections:[newer]},prior,now,offline,soft,today)).sections[0].amenities.cafe,newer.amenities.cafe);
      if (daily) {
        const cacheCalls=[], unavailable=async src => { cacheCalls.push(src); throw Error("offline"); };
        const cached = (await collectVerifiedSwedishFilters(input, repaired, now, unavailable, soft, today)).sections[0];
        assert.deepEqual(cacheCalls.filter(src=>src===url), [], id);
        assert.deepEqual(cached.sources.visit, result.sources.visit);
        const expired = (await collectVerifiedSwedishFilters(input, repaired, "2027-01-02T00:00:00Z", unavailable, soft, "2027-01-02")).sections[0];
        assert.deepEqual(cacheCalls.filter(src=>src===url), [url], id);
        assert.deepEqual(expired.sources.visit, result.sources.visit);
        assert.deepEqual(expired.amenities.cafe,{available:null});
      }
    }
  }
});

test("Sankt Jörgen's English ritual spa explicitly identifies the ice plunge temperature, never neighboring saunas or pools", async () => {
  const input = fake("sankt-jorgen-park-spa");
  input.sections[0].pools = ["Uppvärmd inomhuspool", "Varm utomhuskälla", "Utomhuspool (sommartid)", "Isvak i ritualspaet"].map(name => ({ name, kind: "leisure" }));
  const url = "https://www.sanktjorgenpark.se/en/spa";
  const body = '<main><h1>Our Spa</h1><p>- 60° Aroma sauna, dry sauna - 70° Aufguss sauna (the sauna ritual is performed twice a day) - Kneipp bath - 14° ice plunge pool - Waterfall shower - Relaxing fire room - Foot bath - Marble spring for classical ablution - 40° Caldarium - Steam bath with eucalyptus The age limit for the ritual spa is 18. In the company of a guardian, the age limit is 13.</p></main>';
  const html = page(url, "Spa in Gothenburg – Sankt Jörgen Park", body);
  const read = async target => { if (target !== url) throw Error("offline"); return html; };
  const result = (await collectVerifiedSwedishFilters(input, undefined, stamp, read, soft, today)).sections[0];
  assert.deepEqual(result.pools.slice(0,3), input.sections[0].pools.slice(0,3));
  assert.deepEqual(result.pools[3].temperature, [14,14]);
  assert.deepEqual(result.pools[3].temperatureSource, {url, checkedAt: stamp});
  const foreign = async () => html.replace(url, "https://example.test/");
  assert.deepEqual((await collectVerifiedSwedishFilters(input, undefined, stamp, foreign, soft, today)).sections[0].pools, input.sections[0].pools);
  assert.deepEqual((await collectVerifiedSwedishFilters(input, result, "2027-01-02T00:00:00Z", foreign, soft, "2027-01-02")).sections[0].pools, result.pools);
});

test("Högberga's conference yoga confirms a named prebooked class and not drop-in access", async () => {
  const input = fake("hogberga-gard-havsspa");
  const url = "https://hogberga.se/konferens/aktiviteter/yoga/";
  const body = '<h1>Yoga med njutsikt</h1><p>Efter en lång arbetsdag behöver kroppen få landa och hjärnan lugnas. I en stilla yoga-session kommer ni ner i varv samtidigt som vi får i gång blodcirkulationen och tillåter oss att vara här och nu. Efter passet tar ni på era morgonrockar och går ner till Högberga Havs-SPA för att riktigt koppla av och njuta tillsammans innan middagen.</p>';
  const read = async target => { if (target !== url) throw Error("offline"); return page(url, "Yoga med njutsikt - Högberga Gård", body); };
  const result = (await collectVerifiedSwedishFilters(input, undefined, stamp, read, soft, today)).sections[0];
  assert.deepEqual(result.amenities.classes, { available: true, source: {url, checkedAt: stamp} });
  assert.match(result.visit.notes[0], /förbokad konferensyoga.*Inget ordinarie drop-in/u);
});

test("Krokom's nominal temperature rejects changed PDFs, retains exact evidence by pool and leaves closed Föllinge unclaimed", async () => {
  assert.throws(() => reviewedKrokomNominalWater(new TextEncoder().encode("modified official PDF")), /Unrecognized Krokom/u);
  const url = "https://diariet.krokom.se/download/document?filename=UHJvdG9rb2xsIHNhbWjkbGxzYnlnZ25hZHNu5G1uZGVuLnB1Yi5wZGY%3D&id=1313#page=36";
  for (const id of ["alsens-badhus", "ange-badhus", "krokoms-badhus", "follinge-badhus"]) {
    const input = fake(id);
    const pool = { name: "Simbassängen", ...(id === "alsens-badhus" ? {} : {length: 16.67}) };
    input.sections[0].pools = [pool];
    const previous = { ...input.sections[0], pools: [{ ...pool, temperatureApproximate: 27, temperatureSource: {url, checkedAt: stamp}}] };
    const offline = async () => { throw Error("offline"); };
    const parsed = (await collectVerifiedSwedishFilters(input, previous, "2027-01-03T00:00:00Z", offline, soft, today)).sections[0];
    if (id === "follinge-badhus") { assert.deepEqual(parsed.pools, [pool]); continue; }
    assert.deepEqual(parsed.pools, previous.pools);
    assert.match(parsed.visit.notes[0], /riktvärde, inte en aktuell temperaturmätning/u);
    const foreign = {...previous, id: "wrong-pool"};
    assert.deepEqual((await collectVerifiedSwedishFilters(input, foreign, stamp, offline, soft, today)).sections[0].pools, [pool]);
    const newer = structuredClone(input);
    newer.sections[0].pools[0] = {...pool, temperature: [29,29], temperatureSource: {url:"https://operator.test",checkedAt:stamp}};
    assert.deepEqual((await collectVerifiedSwedishFilters(newer, previous, stamp, offline, soft, today)).sections[0].pools, newer.sections[0].pools);
    assert.deepEqual((await collectVerifiedSwedishFilters(input, previous, "2027-04-01T00:00:00Z", offline, soft, "2027-04-01")).sections[0].pools, [pool]);
  }
});
