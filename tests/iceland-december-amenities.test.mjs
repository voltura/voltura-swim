import assert from "node:assert/strict";
import test from "node:test";
import { icelandDecemberPages } from "../scripts/iceland-december-amenities.mjs";
import { applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";

const samples = [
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
];

for (const [id, key, sample] of samples) {
  test(`${id} requires visible venue-specific evidence for ${key}`, () => {
    const page = { ...new Map(icelandDecemberPages).get(id), sectionId: id };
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
