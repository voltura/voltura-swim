import assert from "node:assert/strict";
import test from "node:test";
import { icelandDecemberPages } from "../scripts/iceland-december-amenities.mjs";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";
import { readFileSync } from "node:fs";

const samples = [
  ["is-jadarsbakkalaug", "accessible", "<p>tveir sérklefar, sem henta meðal annars fyrir fólk í hjólastól.</p>"],
  ["is-klebergslaug", "accessible", "<h2>Klébergslaug</h2> Aðkoma: Eitt P-merkt bílastæði fyrir framan aðalinngang. Búningsaðstaða og aðstaða við sundlaug/potta/sána: Aðgengi að búningsklefum og að laugarsvæði er hindrunarlaust. Engin lyfta."],
  ["is-sundholl-selfoss", "babysim", "<p>ungbarnasund á Selfossi síðan 1991. Kennt er innilaug Sundhallar Selfoss í upphitaðri sundlaug um 34° c. Námskeiðin eru seinnipart fimmtudags</p>"],
  ["is-lagafellslaug", "classes", "<p>Fjör í vatni 3-4 ára með Fabio Námskeiðið er kennt á mánudögum og hægt er að velja um annað hvort 16.50-17.20 eða 17.30 -18.00. Kennt er í Lágafellslaug.</p>"],
  ["is-sundholl-hafnarfjardar", "classes", "<p>Sundfélag Hafnarfjarðar Sundhöll - Suðurbæjarlaug - Ásvallalaug</p>"],
  ["is-sundlaug-kopavogs", "classes", "<p>Mörgæsir – Kópavogslaug (2020-2019) Þriðjudagar: 16:30 – 17:10 Fimmtudagar: 16:30 – 17:10 Æfingarlaugar: Litla innilaugin Færni: Skriðsund</p>"],
  ["is-salalaug", "classes", "<p>Mörgæsir – Salalaug (2020-2019) Mánudagar: 16:30 – 17.10 Miðvikudagar: 16:30 – 17:10 Æfingarlaugar: Innilaug Færni: Skriðsund</p>"],
  ["is-breidholtslaug", "classes", "<p>Aqua Fitness Breiðholtslaug(innilaug) Leiðbeinandi</p>"],
  ["is-laugardalslaug", "classes", "<h3>Laugardalslaug</h3><p>50m · 8 brautir — Sundlaugavegur 30a</p>" +
    "<table><tr><th>Hópur</th><th>Aldur</th><th>Þjálfari</th><th>Tímar</th></tr>" +
    "<tr><td>Sundskóli</td><td>3–4 ára</td></tr></table>"],
  ["is-arbaejarlaug", "classes", "<h3>Árbæjarlaug</h3><p>25m · 6 brautir — Fylkisvegur 9</p>" +
    "<table><tr><th>Hópur</th><th>Aldur</th><th>Þjálfari</th><th>Tímar</th></tr>" +
    "<tr><td>Sundskóli 3. ára</td><td>3–4 ára</td></tr></table>"],
  ["is-grafarvogslaug", "classes", "<h3>Grafarvogslaug</h3><p>25m · 6 brautir</p>" +
    "<table><tr><th>Hópur</th><th>Aldur</th><th>Þjálfari</th><th>Tímar</th></tr>" +
    "<tr><td>Sundskóli</td><td>3–4 ára</td></tr></table>"],
  ["is-dalslaug", "classes", "<h3>Dalslaug</h3>" +
    "<table><tr><th>Hópur</th><th>Aldur</th><th>Þjálfari</th><th>Tímar</th></tr>" +
    "<tr><td>Sundskóli</td><td>3–4 ára</td></tr></table>"],
  ["is-krauma", "accessible", "<p>The facilities at Krauma are designed and constructed to ensure full accessibility to all guests.</p>"],
  ["is-hraunborgir", "cafe", "<p>Huggulegur veitingastaður með áherslu á hinar sívinsælu heimabökuðu pizzur og einfalda smárétti.</p>"],
  ["is-sundlaugin-hrafnagili", "sauna", "<p>Íþróttamiðstöð Eyjafjarðarsveitar Sjá nánari lýsingu Sundlaug var vígð 2007 og er hún 10 x 25 metrar, við hana er stór vaðlaug, heitur pottur, gufa og vatnsrennibraut.</p>"],
  ["is-sundlaugin-laugaskardi", "sauna", "<p>heitur pottur með vatnsnuddi og náttúrulegt gufubað.</p>"],
  ["is-sundlaugin-a-drangsnesi", "sauna", "<p>a hot tub where you can switch on massages, one paddling pool and a steam room.</p>"],
  ["is-sundlaug-patreksfjardar", "sauna", "<p>The pool is 16,5 x 8 meters, two hot pots and one small pool, sauna.</p>"],
  ["is-sundlaug-saudarkroks", "sauna", "<p>The pool is a 25m outdoor pool with sauna and sunbeds.</p>"],
  ["is-sundlaugin-hellu", "sauna", "<p>Steambath and tanning area is available.</p>"],
  ["is-vatnaverold-reykjanesbae", "sauna", "<p>a 50 m long indoor pool, 4 hot tubs, and a steam bath.</p>"],
  ["is-sundlaug-grindavikur", "sauna", "<ul><li>Two hot tubs, one with jet massage</li><li>Cold pot</li><li>Sauna</li><li>Children's pool</li><li>Waterslide</li></ul>"],
  ["is-stefanslaug", "sauna", "<p>Stefánslaug Neskaupstað á Norðfirði Útilaug, pottar, gufubað og frábær sólbaðsaðstaða</p>"],
  ["is-sundlaug-eskifjardar", "sauna", "<p>Sundlaug Eskifjarðar Góð útilaug með heitum pottum og gufubaði.</p>"],
  ["is-sundlaugin-laugarvatni", "sauna", "<p>Í íþróttamiðstöðinni á Laugarvatni má finna útisundlaug, heita potta, gufubað</p>"],
  ["is-sundlaug-egilsstada", "sauna", "<p>Útisundlaug (25 m) er við Íþróttamiðstöðina á Egilsstöðum, með tveimur heitum pottum, barnalaug, köldu keri, vaðlaug, gufubaði og rennibraut.</p>"],
  ["is-dalslaug", "sauna", "<p>Þar er útilaug, innilaug, heitir pottar, kaldur pottur, eimbað og vatnsrennibrautir</p>"],
  ["is-sundlaug-hafnar-i-hornafirdi", "sauna", "<p>tvo heita potta (annar þeirra er nuddpottur), gufubað og þrjár mismunandi rennibrautir.</p>"],
  ["is-sundlaugin-a-hvammstanga", "sauna", "<ul><li>Kaldur pottur</li><li>Gufubað</li><li>Þvottavél og þurrkari til afnota</li></ul>"],
  ["is-asvallalaug", "sauna", "<p>Innanhúss er einnig vinsæl vatnsrennibraut, þrír heitir pottar og gufubað.</p>"],
  ["is-asgardslaug", "sauna", "<p>Gufubað (47°C).</p>"],
  ["is-sundlaug-thorlakshafnar", "sauna", "<p>Við laugina er vatnsgufa, tveir rúmgóðir búningsklefar og tveir útiklefar.</p>"],
  ["is-sundlaugin-thingeyri", "sauna", "<p>Í sama húsi er íþróttasalur, gufubað og líkamsrækt.</p>"],
  ["is-sundlaug-sandgerdis", "sauna", "<p>Sundlaugin í Sandgerði býður upp á 25 m keppnislaug, vaðlaug og tvær vatnsrennibrautir. Þar eru einnig tveir heitir pottar, gufubað og kaldur pottur.</p>"],
  ["is-sundlaugin-gardi", "sauna", "<p>Íþróttamiðstöð Garðs býður upp á 25 x 8 metra útisundlaug, tvo heita potta og kaldan pott, vaðlaug, gufubað og rennibraut.</p>"],
  ["is-sundlaugin-borg", "sauna", "<p>Í Íþróttamiðstöðinni Borg má finna sundlaug, heita potta, gufubað, líkamsræktaraðstöðu og íþróttasal</p>"],
  ["is-highland-baths", "cafe", "<p>From coffee and waffles to bistro comfort food and buffet dining, we have something for every appetite.</p>"],
  ["is-myvatn-nature-baths", "sauna", "<p>Slakaðu á í náttúrulegu gufubaði, umvafinn hrauni og grjóti</p>"],
  ["is-jadarsbakkalaug", "sauna", "<p>Jaðarsbakkalaug er 25 m útisundlaug með 5 heitum pottum, gufu og vatnsrennibraut.</p>"],
  ["is-geosea", "sauna", "<p>gufuböðin bjóða upp á enn frekari slökun.</p>"],
  ["is-nautholsvik", "sauna", "<p>The beach is equipped with changing facilities and showers, steam baths and hot tubs.</p>"],
  ["is-reykjavik-edition-spa", "cafe", "<p>The relaxed lounge and spa bar serve dry snacks, detoxifying elixirs, and curated teas</p>"],
  ["is-grandi-spa", "cafe", "<p>With a lively bar, restaurant, spa, and cozy rooms</p>"],
  ["is-midgardur-spa", "cafe", "<p>The hotel features Jörgensen Kitchen & Bar, known for its local flavors and live music, as well as a spa</p>"],
  ["is-riverside-spa-selfoss", "cafe", "<p>Ós Restaurant warmly welcomes all guests, whether staying at the hotel or simply joining us for a memorable dining experience.</p>"],
  ["is-djupidalur", "hotTub", "<p>Lítil innisundlaug með heitum potti er á staðnum.</p>"],
  ["is-reykjabod", "accessible", "<p>A private changing room with 8 lockers is fully equipped for families or guests with disabilities or special needs.</p>"],
  ["is-stapalaug", "sauna", "<ul><li>Gufubað</li><li>Infrarauður klefi</li></ul>"],
  ["is-sundlaug-kopavogs", "sauna", "<ul><li>Gufubað.</li><li>Eimbað er í boði.</li></ul>"],
  ["is-sundlaug-olafsvikur", "sauna", "<p>Kaldan pott utandyra Gufubað Infrarauða gufu</p>"],
  ["is-sundlaugin-a-fludum", "sauna", "<p>Þar eru einnig tveir heitir pottar, kalt kar, náttúrulegt gufubað og infra rauður klefi.</p>"],
  ["is-riverside-spa-selfoss", "relaxArea", "<p>sánu og notalegu slökunarherbergi þar sem hægt er að leggjast niður í hægindarstólum undir róandi tónlist</p>"],
  ["is-bjarnalaug", "babysim", "<p>en einnig fer þar fram ungbarnasund og sundskóli. Bjarnalaug er opin almenningi</p>"],
  ["is-lagafellslaug", "sauna", "<p>Lága\u00adfells\u00adlaug býð\u00adur upp á 25m keppn\u00adis\u00adlaug, inn\u00adisund\u00adlaug, barna\u00adlaug og vað\u00adlaug auk þriggja vatns\u00adrenni\u00adbrauta. Þar eru einn\u00adig tveir heit\u00adir pott\u00adar, nuddpott\u00adur og kald\u00adur pott\u00adur, vatns\u00adgufa, infrarauð gufa og hefð\u00adbund\u00adin gufa.</p>"],
  ["is-laugarvatn-fontana", "cafe", "<p>just ask in our bistro in the main building.</p>"],
  ["is-reykjanes-isafjardardjupi", "gym", "<h1>THE GYM</h1> In Reykjanes we have a good fitness facility with weights and equipment."],
  ["is-reykjanes-isafjardardjupi", "cafe", "<p>some fine food we serve in our restaurant, the gym is there for you</p>"],
  ["is-sundholl-reykjavikur", "gym", "<p>heitir pottar, eimbað og stökkbretti auk aðstöðu til líkamsræktar.</p>"],
  ["is-sundlaugin-hrisey", "accessible", "<p>Í Hrísey er sérstakur búnings- og sturtuklefi fyrir fatlað fólk með góðu aðgengi út á sundlaugarsvæði fyrir hjólastóla. Engin lyfta er í laug eða pottum.</p>"],
  ["is-grettislaug-reykjastrond", "cafe", "<p>two natural hot pots, small café, guesthouse and camping.</p>"],
  ["is-gvendarlaug", "cafe", "<p>Veitingastaður Við bjóðum upp á bragðgóðan mat úr héraðinu</p>"],
  ["is-heydalur", "cafe", "<p>Veitingastaður. Veitingar eru bornar fram samkvæmt matseðli</p>"],
  ["is-hveravellir", "cafe", "<p>the Hveravellir Restaurant & Café offers a warm and welcoming dining experience</p>"],
  ["is-laugarfell", "cafe", "<p>Café Relax in our café with a selection of coffee, tea, hot chocolate, homemade cakes</p>"],
  ["is-sundlaug-talknafjardar", "accessible", "<p>There is also a lift for disabled people to assist in entering and exiting the pool.</p>"],
  ["is-sundlaugin-hlodum", "accessible", "<p>Aðgengi fyrir hjólastóla er í útiklefa.</p>"],
  ["is-sundlaug-talknafjardar", "sauna", "<p>There is an 25 meter outdoor pool, two hot tubs, sauna, cold tub, baby pool and waterslide.</p>"],
  ["is-sundlaugin-hlodum", "sauna", "<p>Hefðbundin sauna með rafmagnsofni, 75–90 gráður.</p>"],
  ["is-sundlaugin-hlodum", "hotTub", "<p>Þrír heitir pottar. Tveir hitaveitupottar, hitastig 38–39 gráður og 39–40 gráður.</p>"],
  ["is-hreppslaug", "sauna", "<p>Facilities include two hot tubs, a sauna, an outdoor shower, and a cold plunge.</p>"],
  ["is-nautholsvik", "accessible", "<p>Both changing rooms feature accessible restrooms and showers.</p>"],
  ["is-sundlaug-vestmannaeyja", "sauna", "<p>The outside area is family friendly with tubs, sauna and water slides.</p>"],
  ["is-sundlaug-vestmannaeyja", "hotTub", "<p>There are three tiled hot tubs with temperature ranging from 37°C to 42°C</p>"],
  ["is-sundlaugin-djupavogi", "sauna", "<p>Gym, sauna and a newly built indoor swimming pool with hot tubs</p>"],
  ["is-sundlaugin-kleppjarnsreykjum", "gym", "<p>An outside pool, hot tub and a gym.</p>"],
  ["is-sundlaugin-varmahlid", "sauna", "<p>hot tub with massage jets and a sauna.</p>"],
];

for (const [id, key, sample] of samples) {
  test(`${id} requires visible venue-specific evidence for ${key}`, () => {
    const page = { ...icelandDecemberPages.find(([venue, rule]) => venue === id && Object.hasOwn(rule.proof, key))[1], sectionId: id };
    const section = { id, amenities: {} };
    const checkedAt = "2026-12-12T08:41:12Z";
    const html = body => `<title>${page.title}</title><main><h1>${page.heading ?? "Hótel Selfoss spa"}</h1>${body}</main>`;
    assert.throws(() => applyAmenityPage(page, { ...section, id: "is-other" }, html(sample), checkedAt), /identity changed/);
    applyAmenityPage(page, section, html(`Gufubað<div hidden>${sample}</div>`), checkedAt);
    assert.deepEqual(section.amenities, {});
    applyAmenityPage(page, section, html(sample), checkedAt);
    // A repeat observation must leave the evidence timestamp intact.
    applyAmenityPage(page, section, html(sample), "2026-12-13T08:41:12Z");
    assert.deepEqual(section.amenities, { [key]: { available: true, source: { url: page.url, checkedAt } } });
  });
}

test("Vestmannaeyjar can add sauna proof without retiming the hot tub", () => {
  const id = "is-sundlaug-vestmannaeyja";
  const [, rule] = icelandDecemberPages.find(([venue, page]) => venue === id && page.proof.sauna);
  const old = { url: "https://vestmannaeyjar.is/menning-mannlif/ithrottir/sundlaug", checkedAt: "2026-12-08T12:00:00Z" };
  const section = { id, amenities: {
    hotTub: { available: true, source: { ...old } },
    sauna: { available: null, source: { ...old } },
  } };
  const checkedAt = "2026-12-12T11:49:00Z";
  const body = samples.filter(([venue]) => venue === id).map(([, , sample]) => sample).join(" ");
  const html = `<title>${rule.title}</title><main><h1>${rule.heading}</h1>${body}</main>`;
  applyAmenityPage({ ...rule, sectionId: id }, section, html, checkedAt);
  assert.deepEqual(section.amenities.hotTub, { available: true, source: old });
  assert.deepEqual(section.amenities.sauna, { available: true, source: { url: rule.url, checkedAt } });
});

test("a shared swim school schedule cannot lend another pool its classes", () => {
  for (const ids of [
    ["is-laugardalslaug", "is-arbaejarlaug", "is-grafarvogslaug", "is-dalslaug"],
    ["is-sundlaug-kopavogs", "is-salalaug"],
  ]) {
    for (const id of ids) {
      const [, rule] = icelandDecemberPages.find(([venue, page]) => venue === id && page.proof.classes);
      const others = samples.filter(([venue, field]) =>
        ids.includes(venue) && venue !== id && field === "classes").map(([, , sample]) => sample).join("");
      const html = `<title>${rule.title}</title><main>${others}</main>`;
      const section = { id, amenities: {} };
      applyAmenityPage({ ...rule, sectionId: id }, section, html, "2026-12-12T12:06:00Z");
      assert.deepEqual(section.amenities, {});
    }
  }
});

test("a Suðurnesjabær sauna must appear in the named pool description", () => {
  const pools = ["is-sundlaug-sandgerdis", "is-sundlaugin-gardi"];
  for (const id of pools) {
    const [, rule] = icelandDecemberPages.find(([venue, page]) => venue === id && page.proof.sauna);
    const [, , other] = samples.find(([venue, key]) => pools.includes(venue) && venue !== id && key === "sauna");
    const html = `<title>${rule.title}</title><main><h1>${rule.heading}</h1>${other}</main>`;
    const section = { id, amenities: {} };
    applyAmenityPage({ ...rule, sectionId: id }, section, html, "2026-12-12T11:37:00Z");
    assert.deepEqual(section.amenities, {});
  }
});

test("shared pool pages never borrow activities from their sibling", () => {
  for (const [id, other] of [
    ["is-lagafellslaug", "Varmár\u00adlaug býð\u00adur upp á sund\u00adlaug, barna\u00adlaug, sauna, vatns\u00adgufu, infrar\u00adauð\u00adan klefa"],
    ["is-bjarnalaug", "sundæfingar Sundfélags Akraness ásamt sundskóla og ungbarnasundi."],
  ]) {
    const page = { ...new Map(icelandDecemberPages).get(id), sectionId: id };
    const section = { id, amenities: {} };
    const html = `<title>${page.title}</title><main><h1>${page.heading}</h1>${other}</main>`;
    applyAmenityPage(page, section, html, "2026-12-12T09:02:00Z");
    assert.deepEqual(section.amenities, {});
  }
});

test("alternate sources replace only reviewed unknown fields at the exact municipality URL", () => {
  const checkedAt = "2026-12-12T09:40:00Z";
  const prior = "2026-12-10T21:30:00Z";
  const sources = [
    ["is-sundlaug-talknafjardar", "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/ithrottamidstodin-a-talkanfirdi/", ["sauna"]],
    ["is-sundlaugin-hlodum", "https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-ad-hlodum", ["sauna", "hotTub"]],
  ];
  for (const [id, url, fields] of sources) {
    const page = { ...new Map(icelandDecemberPages).get(id), sectionId: id };
    const html = `<title>${page.title}</title><main><h1>${page.heading ?? "Hlaðir"}</h1>${Object.values(page.proof).join(" ")}</main>`;
    const original = (available, source, stamp = prior) => ({
      id, amenities: Object.fromEntries(Object.keys(page.proof).map(key =>
        [key, { available, source: { url: source, checkedAt: stamp } }])),
    });
    const section = original(null, url);
    applyAmenityPage(page, section, html, checkedAt);
    for (const key of fields) {
      assert.deepEqual(section.amenities[key], { available: true, source: { url: page.url, checkedAt } });
    }
    assert.deepEqual(section.amenities.accessible, original(null, url).amenities.accessible);
    for (const record of [original(null, url + "?other"), original(true, url), original(false, url),
      original(undefined, url), original(null, url, "2026-12-13T00:00:00Z")]) {
      const expected = structuredClone(record);
      applyAmenityPage(page, record, html, checkedAt);
      assert.deepEqual(record, expected);
    }
  }
});

test("Only the reviewed Skeiðalaug records can gain the pool step handrail evidence", () => {
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json", import.meta.url)));
  const facility = seed.facilities.find(f => f.id === "is-skeidalaug");
  const section = facility.sections[0];
  const pages = () => amenityPages("is", facility).filter(p => p.venueListHeading);
  const checkedAt = "2026-12-13T00:00:00Z";
  for (const website of [section.website, "https://laug.is/laug/skeidalaug"]) {
    section.website = website;
    assert.equal(pages().length, 1);
    const [page] = pages();
    const draft = structuredClone(section);
    const html = "<title>Sundlaugar – Sjálfsbjörg</title><h4>Skeiðalaug – Brautarholti</h4><ul><li>Handrið er meðfram tröppunum í sundlaguina.</li></ul>";
    applyAmenityPage(page, draft, html, checkedAt);
    assert.deepEqual(draft, { ...section, amenities: { ...section.amenities,
      accessible: { available: true, source: { url: page.url, checkedAt } } } });
  }
  section.website += "?other";
  assert.deepEqual(pages(), []);
});

test("Sjálfsbjörg proof is confined to the named pool's own adjacent list", () => {
  const id = "is-sundlaug-kopavogs";
  const page = { ...icelandDecemberPages.find(([key, p]) => key === id && p.venueListHeading)[1], sectionId: id };
  const time = "2026-12-12T09:55:00Z";
  const section = { id, amenities: { accessible: { available: null, source: {
    url: page.website, checkedAt: "2026-12-10T12:00:00Z",
  } } } };
  const baseline = structuredClone(section);
  const target = "<h4><strong>Sundlaug Kópavogs</strong></h4>";
  const sibling = "<h4>Salalaug – Kópavogi</h4>";
  const list = "<ul><li>Aðstaða – Það er lyfta í 25 metra innilaugina en 10 metra laugin er með bakka</li></ul>";
  const document = body => `<title>Sundlaugar – Sjálfsbjörg</title><main>${body}</main>`;
  const apply = body => applyAmenityPage(page, section, document(body), time);
  for (const invalid of [
    sibling + list, target + list + target + list, target + sibling + list,
    target + "<h4 hidden>Other venue</h4>" + list, target + "<ul hidden><li>Closed</li></ul>" + list,
    target + "<ul><li>" + sibling + list + "</li></ul>", "<aside hidden>" + target + list + "</aside>",
  ]) assert.throws(() => apply(invalid), /venue list changed/);
  apply(target + "<ul><li>Stigi</li></ul>" + sibling + list);
  assert.deepEqual(section, baseline);
  apply(sibling + "<ul><li>Stigi</li></ul>" + target + list);
  assert.deepEqual(section.amenities.accessible, { available: true, source: { url: page.url, checkedAt: time } });
});

test("Sjálfsbjörg adaptations never overwrite a reviewed answer or another site's unknown", () => {
  const directory = icelandDecemberPages.filter(([, page]) => page.venueListHeading);
  assert.ok(directory.length > 1);
  assert.equal(new Set(directory.map(([, p]) => p.venueListHeading)).size, directory.length);
  for (const [id, rule] of directory) {
    const page = { ...rule, sectionId: id };
    const html = `<title>${page.title}</title><h4>${page.venueListHeading}</h4><ul><li>${page.proof.accessible}</li></ul>`;
    const checkedAt = "2026-12-12T09:55:00Z";
    const blank = { id, amenities: {} };
    applyAmenityPage(page, blank, html, checkedAt);
    assert.deepEqual(blank.amenities.accessible, { available: true, source: { url: page.url, checkedAt } });
    for (const available of [false, true, null]) {
      const source = { url: available === null ? page.website + "?other" : page.website, checkedAt: "2026-12-10T00:00:00Z" };
      const section = { id, amenities: { accessible: { available, source } } };
      const before = structuredClone(section);
      applyAmenityPage(page, section, html, checkedAt);
      assert.deepEqual(section, before);
    }
  }
});

test("Busla's course directory confines baby swimming and classes to each named venue", () => {
  const sources = icelandDecemberPages.filter(([, page]) => page.url === "https://www.ungbarnasund.is/ungbarnasundnamskeid");
  const proof = {
    "is-sundlaug-akureyrar": "<h5>Akureyrarlaug (innilauginni niðri)</h5> Social Media Ungbarnasund fyrir börn frá 3-12 mánaða",
    "is-sundlaugin-borgarnesi": "<h4>Ungbarnasund hjá Fabio</h4><h5>Sundhöll Borgarnes</h5> Social Media 6 vikna námskeið. Námskeiðin fara fram í sundlauginni í Borgarnesi.",
    "is-sundlaugin-faskrudsfirdi": "<p>Ungbarnasund á sunnudögum í sundlauginni á Fáskrúðsfirði.</p>",
  };
  assert.deepEqual(sources.map(([id]) => id).sort(), Object.keys(proof).sort());
  const checkedAt = "2026-12-12T10:24:00Z";
  for (const [id, rule] of sources) {
    const page = { ...rule, sectionId: id };
    const section = { id, amenities: {} };
    const siblings = Object.entries(proof).filter(([key]) => key !== id).map(([, text]) => text).join("");
    const html = body => `<title>Ungbarnasund</title><h1>Listi yfir starfandi ungbarnasundkennara</h1>${siblings}${body}`;
    applyAmenityPage(page, section, html(`<div hidden>${proof[id]}</div>`), checkedAt);
    assert.deepEqual(section.amenities, {});
    applyAmenityPage(page, section, html(proof[id]), checkedAt);
    applyAmenityPage(page, section, html(proof[id]), "2026-12-13T10:00:00Z");
    const positive = { available: true, source: { url: page.url, checkedAt } };
    const expected = id === "is-sundlaug-akureyrar" ? { babysim: positive } : { babysim: positive, classes: positive };
    assert.deepEqual(section.amenities, expected);
  }
});
