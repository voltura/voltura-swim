import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { applyFinnishPoolFilters, finnishPoolFilterSource, finnishPoolFilterSources } from "../scripts/finnish-pool-filters.mjs";

const catalogue = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const venue = id => catalogue.facilities.find(facility => facility.id === id);
const checkedAt = "2026-12-11T18:23:00.000Z";
const page = (h1, body, canonical) => `<html><head>${canonical ? `<link rel="canonical" href="${canonical}">` : ""}</head>` +
  `<body><main><h1>${h1}</h1><p>${body}</p></main></body></html>`;

test("Espoo filters anchor on exact phrases; steam alone is not sauna evidence", () => {
  const facility = structuredClone(venue("fi-leppavaaran-uimahalli"));
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  assert.ok(source);
  const section = facility.sections[0];
  for (const key of Object.keys(section.amenities)) section.amenities[key] = { available: null };
  applyFinnishPoolFilters(source, section, page("Leppävaaran uimahalli",
    "Uimahallissa on normaalit saunat ja höyrysaunat. 2 poreallasta, veden lämpötila 31 °C. " +
    "Terapia-altaassa järjestetään Hydrohex-virtuaalivesijumppia. " +
    "Hyppyallas: 3 ja 5 metrin hyppytelineet sekä 1 ja 3 metrin ponnahduslaudat. " +
    "Uimahallin tilat ovat esteettömiä. Leppävaaran uimahallin kuntosali. Café Windyday"), checkedAt);
  for (const key of ["sauna", "hotTub", "gym", "cafe", "classes", "divingTower", "accessible"]) {
    assert.equal(section.amenities[key].available, true, key);
    assert.deepEqual(section.amenities[key].source, { url: source.url, checkedAt });
  }
  // Steam-only wording must not confirm sauna at a venue without dry-sauna proof.
  const matinkyla = structuredClone(venue("fi-matinkylan-uimahalli"));
  const matinkylaSource = finnishPoolFilterSource("fi", matinkyla, matinkyla.sections[0]);
  matinkyla.sections[0].amenities.sauna = { available: null };
  applyFinnishPoolFilters(matinkylaSource, matinkyla.sections[0],
    page("Matinkylän uimahalli", "Höyrysaunat ovat käytössä. Uimahallin tilat ovat esteettömiä."), checkedAt);
  assert.equal(matinkyla.sections[0].amenities.sauna.available, null);
});

test("identity mismatch throws and silence never turns a filter off", () => {
  const facility = structuredClone(venue("fi-tikkurilan-uimahalli"));
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  assert.throws(() => applyFinnishPoolFilters(source, facility.sections[0],
    page("Myyrmäen uimahalli", "10 metrin hyppytorni"), checkedAt), /identity changed/u);
  assert.throws(() => applyFinnishPoolFilters(source, facility.sections[0],
    page("Tikkurilan uimahalli", "10 metrin hyppytorni", "https://www.vantaa.fi/other"), checkedAt),
    /identity changed/u);
  const before = structuredClone(facility.sections[0].amenities);
  applyFinnishPoolFilters(source, facility.sections[0],
    page("Tikkurilan uimahalli", "Tervetuloa uimaan.", source.url), checkedAt);
  assert.deepEqual(facility.sections[0].amenities, before);
});

test("Korso explicit inaccessible pool entry sets accessible false, never overwriting true proof elsewhere", () => {
  const facility = structuredClone(venue("fi-korson-uimahalli"));
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  facility.sections[0].amenities.accessible = { available: null };
  facility.sections[0].amenities.gym = { available: null };
  applyFinnishPoolFilters(source, facility.sections[0], page("Korson uimahalli",
    "Sauna on miesten/naisten pukutilan yhteydessä. " +
    "Isoon/syvään altaaseen ei ole esteetöntä pääsyä (jyrkät portaat tai allastikkaat).", source.url), checkedAt);
  assert.equal(facility.sections[0].amenities.sauna.available, true);
  assert.equal(facility.sections[0].amenities.accessible.available, false);
  // No gym evidence was supplied by this page.
  assert.equal(facility.sections[0].amenities.gym.available, null);
});

test("a 1 m springboard is not a diving tower and newer foreign proof is kept", () => {
  const facility = structuredClone(venue("fi-raatin-uimahalli"));
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  assert.equal(facility.sections[0].amenities.divingTower.available, null);
  facility.sections[0].amenities.divingTower = { available: true, source: { url: "https://www.ouka.fi/en/swimming-pools", checkedAt: "2026-12-07T19:03:18.556Z" } };
  facility.sections[0].amenities.cafe = { available: true,
    source: { url: "https://www.ouka.fi/other", checkedAt: "2026-12-12T00:00:00.000Z" } };
  applyFinnishPoolFilters(source, facility.sections[0], page("Raatin uimahalli",
    "Sauna on miesten/naisten pukutilan yhteydessä. Metrin ponnahduslauta yleisön hyppykäytössä. " +
    "Raatin liikuntakeskuksessa toimii kahvila. invanostin", source.url), checkedAt);
  assert.equal(facility.sections[0].amenities.sauna.available, true);
  assert.equal(facility.sections[0].amenities.divingTower.available, null);
  assert.equal(facility.sections[0].amenities.cafe.source.url, "https://www.ouka.fi/other");
});

test("only the wired municipal halls match, with catalogue identity intact", () => {
  const wired = catalogue.facilities.filter(facility =>
    finnishPoolFilterSource("fi", facility, facility.sections[0]));
  assert.equal(wired.length, 393); // Exact Panorama identity restored; Savotta homepage is not its filter source.
  const panorama=venue("fi-panoraamasauna-kolari");
  assert.equal(panorama.name,"Panoraamasauna");
  assert.equal(finnishPoolFilterSource("fi",panorama,panorama.sections[0]),undefined);
  assert.equal(finnishPoolFilterSource("dk", wired[0], wired[0].sections[0]), undefined);
});

test("Urheiluhallit pages anchor on the single h1 without a main element", () => {
  const facility = structuredClone(venue("fi-urheiluhallit-kallio"));
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  assert.ok(source);
  const html = `<html><head><link rel="canonical" href="${source.url}"></head><body>` +
    `<h1>URHEILUHALLIT KALLIO</h1><p>Uinnin jälkeen voit rentoutua saunassa. ` +
    `Kallion kuntosalilla on 25 harjoittelulaitetta. ` +
    `Kalliossa järjestetään monipuolisesti ryhmäliikuntaa sekä salissa että vedessä. ` +
    `Isossa altaassa on allashissi, loivat portaat. Hyppytorni (avoinna vain koululaisuinneissa)</p></body></html>`;
  facility.sections[0].amenities.divingTower = { available: null };
  applyFinnishPoolFilters(source, facility.sections[0], html, checkedAt);
  assert.equal(facility.sections[0].amenities.sauna.available, true);
  // A tower open only for school swims is not public diving access.
  assert.equal(facility.sections[0].amenities.divingTower.available, false);
  assert.throws(() => applyFinnishPoolFilters(source, facility.sections[0],
    html.replace("URHEILUHALLIT KALLIO", "URHEILUHALLIT MALMI"), checkedAt), /identity changed/u);
});

test("Hervanta explicit pool inaccessibility sets accessible false", () => {
  const facility = structuredClone(venue("fi-hervannan-uimahalli"));
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  assert.ok(source);
  applyFinnishPoolFilters(source, facility.sections[0], page("Hervannan uimahalli",
    "Hervannan uimahallin yhteydessä on kuntosali, jota voi käyttää uimahallimaksulla. " +
    "Virtuaalivesijumppanäyttö on matalassa päässä radalla 6. " +
    "Allasalueelle käynti ainoastaan portaita pitkin. Hervannan uimahallissa ei ole invanostinta.",
    source.url), checkedAt);
  assert.equal(facility.sections[0].amenities.gym.available, true);
  assert.equal(facility.sections[0].amenities.classes.available, true);
  assert.equal(facility.sections[0].amenities.accessible.available, false);
  // Sauna proof lives on shared Tampere pages; silence here keeps seed true.
  assert.equal(facility.sections[0].amenities.sauna.available, true);
});

test("hidden and navigation text cannot establish amenities and unchanged proof keeps its stamp", () => {
  const f = structuredClone(venue("fi-leppavaaran-uimahalli"));
  const section = f.sections[0];
  const source = finnishPoolFilterSource("fi", f, section);
  section.amenities.cafe = { available: null };
  const phrase = "Café Windyday";
  applyFinnishPoolFilters(source, section, page(source.h1,
    `<script>${phrase}</script><span hidden>${phrase}</span><span style="display: none">${phrase}</span><nav>${phrase}</nav>`, source.url), checkedAt);
  assert.equal(section.amenities.cafe.available, null);
  const html = page(source.h1, phrase, source.url);
  applyFinnishPoolFilters(source, section, html, checkedAt);
  applyFinnishPoolFilters(source, section, html, "2026-12-12T12:00:00Z");
  assert.equal(section.amenities.cafe.source.checkedAt, checkedAt);
});

test("production directory identities accept only the reviewed municipality URL", () => {
  const f = structuredClone(venue("fi-hervannan-uimahalli"));
  const s = f.sections[0];
  assert.equal(s.website, "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala");
  assert.ok(finnishPoolFilterSource("fi", f, s).url.endsWith("/hervannan-uimahalli"));
  s.website += "/different";
  assert.equal(finnishPoolFilterSource("fi", f, s), undefined);
});

test("Keski-Suomi and Kuhmo halls anchor on their official pages", () => {
  const cases = [
    ["fi-aanekosken-uimahalli-vesivelho",
      "Hallissa on neljä tavallista saunaa. Käytössä virtuaalivesijumpat. " +
      "Osta henkilökohtainen vauvauintikortti. Lippukassa ja kahviopalvelut. " +
      "Sekä lämminvesialtaaseen että kuntouintialtaaseen on hydrauliset nostolaitteet.",
      ["sauna", "classes", "babysim", "cafe", "accessible"]],
    ["fi-suolahden-uimahalli",
      "2 saunaa, 2 höyrysaunaa, kahvio ja Suolahden uimahallin kuntosali. " +
      "poreallas (+32 C). Käytössä virtuaalivesijumppatelevisio. " +
      "Kuntouintialtaaseen ja lasten altaaseen on yhteinen hydraulinen nostolaite.",
      ["sauna", "hotTub", "gym", "cafe", "classes", "accessible"]],
    ["fi-saarijarven-uimahalli", "Poreallas ja kylmäallas. Yläkerrassa kuntosali. Kahvio, asiakaspalveluaikoina.",
      ["hotTub", "gym", "cafe"]],
    ["fi-jamsan-uimahalli-koskikara",
      "terapia-allas, lasten allas ja kuntosali. Pesuhuoneista löytyy sauna ja höyrysauna. " +
      "Kahviosta voi ostaa virvokkeita.", ["sauna", "gym", "cafe"]],
    ["fi-muuramen-uimahalli", "Kassa- ja kahviopalvelut avoinna. vesiliikuntaryhmiin ilmoittautuminen.",
      ["cafe", "classes"]],
    ["fi-kuhmon-uimahalli",
      "Uimahallissa on kaksi allasta, sauna- ja suihkutilat. " +
      "virtuaalivesijumppanäytön jumppaohjelmien avulla.", ["sauna", "classes"]],
  ];
  for (const [id, body, keys] of cases) {
    const facility = structuredClone(venue(id));
    const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    assert.ok(source, id);
    const section = facility.sections[0];
    for (const key of keys) section.amenities[key] = { available: null };
    applyFinnishPoolFilters(source, section, page(source.h1, body, source.url), checkedAt);
    for (const key of keys) assert.equal(section.amenities[key].available, true, `${id} ${key}`);
    assert.throws(() => applyFinnishPoolFilters(source, section,
      page("Väärä halli", body, source.url), checkedAt), /identity changed/u);
  }
  // Muurame seed facts from the esittely subpage survive main-page silence.
  const muurame = structuredClone(venue("fi-muuramen-uimahalli"));
  const muurameSource = finnishPoolFilterSource("fi", muurame, muurame.sections[0]);
  applyFinnishPoolFilters(muurameSource, muurame.sections[0],
    page(muurameSource.h1, "Tervetuloa uimaan.", muurameSource.url), checkedAt);
  assert.equal(muurame.sections[0].amenities.sauna.available, true);
  assert.equal(muurame.sections[0].amenities.accessible.available, true);
});

test("Varsinais-Suomi, Kuusamo, Pyhäjärvi and Imatra anchor on official pages", () => {
  const cases = [
    ["fi-kaarinan-uimahalli",
      "hallissa järjestetään myös ohjattua toimintaa, kuten uimakouluja, vesijumppia.",
      ["classes"]],
    ["fi-raision-uintikeskus-ulpukka",
      "Uinti- ja kuntosaliaika päättyy 30 min ennen uimahallin sulkeutumista.",
      ["gym"]],
    ["fi-paimion-uimahalli-solina",
      "Uimahalli Solina ja kuntosali Kolina. Poreallas lämpötila 32 astetta.",
      ["hotTub", "gym"]],
    ["fi-mynamaen-uimahalli",
      "Uimahallissa järjestetään erilaisia vesijumppia.",
      ["classes"]],
    ["fi-laitilan-uimahalli",
      "neljässä eri altaassa: 25m allas, monitoimiallas, lasten allas ja poreallas. " +
      "osallistua ohjattuun vesiliikuntaan. " +
      "Vauvauintia Laitilan uimahallissa järjestää Kunto Kärki.",
      ["hotTub", "classes", "babysim"]],
    ["fi-kuusamon-uimahalli",
      "Uimahallin yhteydessä on myös kuntosali ja kahvio. virtuaalivesijumppa. " +
      "Liikuntakeskuksen järjestetään allasjumpat. Ohjatut vauvauintiryhmät.",
      ["gym", "cafe", "classes", "babysim"]],
    ["fi-imatran-uimahalli",
      "Urheilutalo ja kuntosali aukioloajat 31.8.2026 - 25.4.2027. " +
      "Uimahallissa on virtuaalivesijumppanäyttö. " +
      "Imatran uimahallin kahvio palvelee pääsisäänkäynnin vieressä. " +
      "Huom! Miesten höyrysauna on suljettu vian takia.",
      ["gym", "classes", "cafe"]],
  ];
  for (const [id, body, keys] of cases) {
    const facility = structuredClone(venue(id));
    const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    assert.ok(source, id);
    const section = facility.sections[0];
    for (const key of keys) section.amenities[key] = { available: null };
    if (id === "fi-imatran-uimahalli") section.amenities.sauna = { available: null };
    applyFinnishPoolFilters(source, section, page(source.h1, body, source.url), checkedAt);
    for (const key of keys) assert.equal(section.amenities[key].available, true, `${id} ${key}`);
    // Steam sauna wording alone never confirms sauna at Imatra.
    if (id === "fi-imatran-uimahalli") assert.equal(section.amenities.sauna.available, null);
    assert.throws(() => applyFinnishPoolFilters(source, section,
      page("Väärä halli", body, source.url), checkedAt), /identity changed/u);
  }
  // Pyhäjärvi canonical metadata is http on the https page; the exact
  // reviewed pin passes, any other canonical still throws.
  const pyhajarvi = structuredClone(venue("fi-pyhajarven-uimahalli"));
  const source = finnishPoolFilterSource("fi", pyhajarvi, pyhajarvi.sections[0]);
  assert.ok(source);
  const body = "Uimahallin alakerrassa sijaitsee kuntosali. " +
    "Käytössänne on myös virtuaalivesijumppari.";
  applyFinnishPoolFilters(source, pyhajarvi.sections[0],
    page(source.h1, body, "http://www.pyhajarvi.fi/fi/uimahalli-ja-kuntosali"), checkedAt);
  assert.equal(pyhajarvi.sections[0].amenities.gym.available, true);
  assert.equal(pyhajarvi.sections[0].amenities.classes.available, true);
  assert.equal(pyhajarvi.sections[0].amenities.gym.source.url, source.url);
  for (const canonical of [source.url, "http://www.pyhajarvi.fi/fi/uimahalli"]) {
    assert.throws(() => applyFinnishPoolFilters(source, pyhajarvi.sections[0],
      page(source.h1, body, canonical), checkedAt), /identity changed/u);
  }
});

test("Kiuruvesi, Pieksämäki, Ilopisara and Sampola filters anchor on exact official phrases", () => {
  const cases = [
    ["fi-kiuruveden-uimahalli", page("Uimahalli ja kuntosali",
      "Kuukausi- ja vuosikorttilaisille sisäänpääsy kuntosalille kulkulätkällä 24/7 alaovesta. " +
      "Ohjattu vesijumppa klo 7.10-7.30", "https://kiuruvesi.fi/palvelut/liikunta-ja-ulkoilu/liikuntapaikat-ja-luontopolut/uimahalli-ja-kuntosali/"),
      ["gym", "classes"]],
    ["fi-pieksamaen-uimahalli", page("Uimahalli",
      "Katso Allasosaston, lipunmyynnin ja kuntosalin aukioloajat tästä. " +
      "Uimahallilla on asiakkaiden käytössä kahvi- sekä välipala-automaatti.",
      "https://sport.pieksamaki.fi/liikuntapaikat/uimahalli/"),
      ["gym"]],
    ["fi-varkauden-uimahalli-ilopisara", page("Ulkoilu- ja liikuntapaikat",
      "Tavalliset saunat. Perheosasto - perheallas, poreallas ja kylmävesiallas. " +
      "Ilopisarassa voi samalla lipulla käyttää sekä allasosaston ja kuntosalin palveluja yhdellä käyntikerralla. " +
      "kahviossa tarjolla maistuvia suolaisia ja makeita kahvileipiä sekä virvokkeita uimahallin aukioloaikoina. " +
      "Uimahallissa järjestetään ohjattuja vesijumppia, koulujen uinninopetusta, lasten uimakouluja, vauvauintia",
      "https://varkaus.fi/fi/sivu/ulkoilu-ja-liikuntapaikat"),
      ["sauna", "hotTub", "gym", "cafe", "classes", "babysim"]],
  ];
  for (const [id, html, keys] of cases) {
    const facility = structuredClone(venue(id));
    const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    assert.ok(source, id);
    const section = facility.sections[0];
    for (const key of keys) section.amenities[key] = { available: null };
    applyFinnishPoolFilters(source, section, html, checkedAt);
    for (const key of keys) {
      assert.equal(section.amenities[key].available, true, `${id} ${key}`);
      assert.deepEqual(section.amenities[key].source, { url: source.url, checkedAt });
    }
    if (id === "fi-pieksamaen-uimahalli") assert.equal(section.amenities.cafe.available, false);
  }
  const sampola = structuredClone(venue("fi-vesiliikuntakeskus-sampola"));
  const sampolaSource = finnishPoolFilterSource("fi", sampola, sampola.sections[0]);
  assert.ok(sampolaSource);
  const sampolaH1 = "Vesiliikuntakeskus Sampola on koko perheen uimahalli ja kuntokeskus Juvalla.";
  const sampolaHtml = `<html><head></head><body><h1>${sampolaH1}</h1><h1>${sampolaH1}</h1>` +
    "<main><p>Viisi perinteistä saunaa. Poreallas (+32 C⁰). Vesiliikuntakeskuksen kuntosalilla on vapaat painot. " +
    "Sisääntuloaulassa lipunmyynnin yhteydessä palvelee 30-paikkainen kahvila. Kahvila on avoinna uimahallin aukioloaikoina. " +
    "Säännölliset aamu-uinnit, vesijumpat sekä vauva- ja perheuinnit.</p></main></body></html>";
  for (const key of ["sauna", "hotTub", "gym", "cafe", "classes", "babysim"]) {
    sampola.sections[0].amenities[key] = { available: null };
  }
  applyFinnishPoolFilters(sampolaSource, sampola.sections[0], sampolaHtml, checkedAt);
  for (const key of ["sauna", "hotTub", "gym", "cafe", "classes", "babysim"]) {
    assert.equal(sampola.sections[0].amenities[key].available, true, `sampola ${key}`);
  }
});

test("Linnoitus and Tanhuvaara filters anchor on exact official phrases", () => {
  const cases = [
    ["fi-linnoituksen-uimahalli", page("Linnoituksen uimahalli",
      "Naisten ja miesten pesutiloissa on kummassakin kaksi saunaa. Poreallas, lämpötila 30oC, Ø 4m. " +
      "Linnoituksen uimahallin kuntosali. vesijumppa7,00 (sis. uimahallimaksun). " +
      "kaksi invapysäköintipaikkaa sekä esteetön kulku uimahallille. Monitoimiallas, lämpötila 30oC, syv. 1,2m -1,35m, allasnostin",
      "https://www.hamina.fi/hyvinvointi-vapaa-aika/liikkuva-hamina/liikuntapaikat-ja-tilat/linnoituksen-uimahalli/"),
      ["sauna", "hotTub", "gym", "classes", "accessible"]],
    ["fi-tanhuvaara-sport-spa", page("Tanhuvaaran Sport Spa – meille ja mestareille",
      "Otathan oman pefletin mukaan saunatiloihin, kiitos! Poreallas ja kylmävesiallas täydentävät kokonaisuuden. " +
      "Spa + kuntosali. Tanhuvaaran vesijumppatunnit on suunniteltu. Hyvinvointialtaassa rentoudut 30-asteisessa vedessä",
      "https://tanhuvaara.fi/sport-spa/"),
      ["sauna", "hotTub", "gym", "classes", "relaxArea"]],
  ];
  for (const [id, html, keys] of cases) {
    const facility = structuredClone(venue(id));
    const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    assert.ok(source, id);
    const section = facility.sections[0];
    for (const key of keys) section.amenities[key] = { available: null };
    applyFinnishPoolFilters(source, section, html, checkedAt);
    for (const key of keys) {
      assert.equal(section.amenities[key].available, true, `${id} ${key}`);
      assert.deepEqual(section.amenities[key].source, { url: source.url, checkedAt });
    }
  }
});

test("Uusimaa round-7 filters anchor on exact official phrases", () => {
  const cases = [
    ["fi-hyvinkaan-sveitsin-uimala", page("Altaat ja tilat",
      "Teerimäenkatu 6, 05900 Hyvinkää Lipunmyynti ja kahvila. " +
      "6 rataa ja 3- ja 5-metrin hyppytelineet. vesihierontapisteitä, poreallas ja 30 m pitkä vesiliukumäki. " +
      "allaslaitteet ovat osittain suljettuna vesijumpparyhmien aikana. " +
      "Sekä naisten että miesten puolella on molemmissa kaksi saunaa. Kuntosalit Ma, ti, to & pe klo 6.30-20.30"),
      ["sauna", "hotTub", "gym", "cafe", "classes", "divingTower"]],
    ["fi-kirkkonummen-uimahalli", page("Tilat ja käyttövuorot",
      "ponnahduslauta 1 m ja hyppytorni 3 m. Virtuaalivesijumppa käytettävissä aina. " +
      "Uimahallin pohjakerroksessa on matalankynnyksen kuntosali",
      "https://kirkkonummi.fi/uimahalli/tilat-ja-kayttovuorot/"),
      ["gym", "classes", "divingTower"]],
    ["fi-rajamaen-uimahalli", page("Altaat",
      "osallistua ohjattuihin vesijumppiin- ja treeneihin. Rajamäen Uimahalliin on esteetön pääsy. " +
      "Liikuntaesteisille on oma erityissaunansa ja monitoimialtaassa on invanostin. " +
      "Hyppytornissa on 5m, 3m ja 1 m hyppytasanteet",
      "https://www.rajamaen-uh.fi/altaat/"),
      ["sauna", "classes", "divingTower", "accessible"]],
    ["fi-virkistysuimala-neidonkeidas", page("Allasosasto",
      "4 hierovaa suihkua, inva-nostin. ponnahduslauta 1 m, hyppytorni 3 m. " +
      "POREALLAS syvyys 70cm lämpötila 33 astetta",
      "https://www.neidonkeidas.fi/neidonkeidas-2/allasosasto/"),
      ["hotTub", "divingTower", "accessible"]],
  ];
  for (const [id, html, keys] of cases) {
    const facility = structuredClone(venue(id));
    const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    assert.ok(source, id);
    const section = facility.sections[0];
    for (const key of keys) section.amenities[key] = { available: null };
    applyFinnishPoolFilters(source, section, html, checkedAt);
    for (const key of keys) {
      assert.equal(section.amenities[key].available, true, `${id} ${key}`);
      assert.deepEqual(section.amenities[key].source, { url: source.url, checkedAt });
    }
  }
});

test("Uusimaa round-8 filters anchor on exact official phrases", () => {
  const cases = [
    ["fi-vihdin-uimahalli", page("Uimahalli",
      "Hiidenvedentie 3, 03100 Nummela. Ryhmä kattaa kaikki liikuntapalveluiden vesijumpat."),
      ["classes"]],
    ["fi-hyvinvointikeskus-onnin-uima-allas", page("Vesiliikunta",
      "Hyvinvointikeskus Onnin sauna- ja allasosaston syyskausi alkaa viikolla 36 (31.8.). " +
      "Virtuaalivesijumpassa altaalla jumpataan omatoimisesti virtuaalisen ohjauksen mukaan. " +
      "Hyvinvointikeskus Onnin uima-altaalle kulku on esteetön. " +
      "Altaaseen pystyy laskeutumaan myös nosturituolin avulla."),
      ["sauna", "classes", "accessible"]],
    ["fi-monninkylan-maauimala", page("Maauimala",
      "Monninkylän maauimala. Vesijumpat maanantaisin klo 8-8.45 torstaisin klo 18-18.45"),
      ["classes"]],
  ];
  for (const [id, html, keys] of cases) {
    const facility = structuredClone(venue(id));
    const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    assert.ok(source, id);
    const section = facility.sections[0];
    for (const key of keys) section.amenities[key] = { available: null };
    applyFinnishPoolFilters(source, section, html, checkedAt);
    for (const key of keys) {
      assert.equal(section.amenities[key].available, true, `${id} ${key}`);
      assert.deepEqual(section.amenities[key].source, { url: source.url, checkedAt });
    }
  }
});

test("Keski-Suomi round-9 filters anchor on exact official phrases", () => {
  const cases = [
    ["fi-leivonmaen-uimahalli", page("Liikuntapaikat",
      "Leivonmäen uimahalli sijaitsee aivan kylän keskustassa, Kurkiauran koulun yhteydessä. " +
      "Uimahallissa on yksi uima-allas (12,5m x 6 m) sekä miesten ja naisten sauna- ja pukuhuonetilat. " +
      "Leivonmäen kuntosali Leivonmäentie 6, Leivonmäki",
      "https://www.joutsa.fi/vapaa-aika/liikuntapaikat/"),
      ["sauna", "gym"]],
  ];
  for (const [id, html, keys] of cases) {
    const facility = structuredClone(venue(id));
    const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    assert.ok(source, id);
    const section = facility.sections[0];
    for (const key of keys) section.amenities[key] = { available: null };
    applyFinnishPoolFilters(source, section, html, checkedAt);
    for (const key of keys) {
      assert.equal(section.amenities[key].available, true, `${id} ${key}`);
      assert.deepEqual(section.amenities[key].source, { url: source.url, checkedAt });
    }
  }
  // Heikinhalli: no h1, canonical under vapaa-aikapalvelut, empty operator.
  const facility = structuredClone(venue("fi-uimahalli-heikinhalli"));
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  assert.ok(source);
  const section = facility.sections[0];
  for (const key of ["sauna", "hotTub"]) section.amenities[key] = { available: null };
  const html = `<html><head><link rel="canonical" href="${source.url}"></head><body><main>` +
    `<p>Seurakuntakodin alakerrassa on pienoiskylpylä: uima-allas (16,7m), sauna, pore- ja lastenallas.</p>` +
    `</main></body></html>`;
  applyFinnishPoolFilters(source, section, html, checkedAt);
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.amenities.hotTub.available, true);
  assert.throws(() => applyFinnishPoolFilters(source, section,
    html.replace("<main>", "<main><h1>Uimahalli</h1>"), checkedAt), /identity changed/u);
});

test("Kaakkois-Suomi filters anchor on exact phrases; porealue/nav-sauna stay unknown", () => {
  const cases = [
    ["fi-inkeroisten-uimahalli", "Inkeroisten uimahalli",
      "sauna-poletti (Maksu oikeuttaa käyttämään 45 minuuttia kaupungin uimahallien pukuhuone-, sauna- ja pesutiloja.) Kylmäallas ja poreallas Kuntosali avoinna uimahallin aukioloaikoina. Uimahallissa on vesijumppanäyttö Inkeroisten Startti-kioski Uimahalli on liikuntaesteetön.",
      ["sauna", "hotTub", "gym", "classes", "cafe", "accessible"]],
    ["fi-kuusankosken-uimahalli", "Kuusankosken uimahalli",
      "sauna-poletti (Maksu oikeuttaa käyttämään 45 minuuttia kaupungin uimahallien pukuhuone-, sauna- ja pesutiloja.) Allasalueella myös poreallas. Kuntosali avoinna uimahallin aukioloaikoina. Uimahallissa on vesijumppanäyttö Hyppytasot 1 m ja 3 m Invahissi",
      ["sauna", "hotTub", "gym", "classes", "divingTower", "accessible"]],
    ["fi-valkealatalon-uimahalli", "Valkealatalon uimahalli",
      "sauna-poletti (Maksu oikeuttaa käyttämään 45 minuuttia kaupungin uimahallien pukuhuone-, sauna- ja pesutiloja.) Niskahierontasuihku ja porealue Höyrysauna Kuntosali avoinna uimahallin aukioloaikoina. Uimahallissa on vesijumppanäyttö Uimahalli on liikuntaesteetön.",
      ["sauna", "gym", "classes", "accessible"]],
    ["fi-lappeenrannan-uimahalli", null,
      "2 saunaa ja 1 höyrysauna Kuntosali Kahvio Vesijumppanäyttö Hyppyallas (1, 3 ja 5 m hyppypaikat) Kahvioyrittäjänä toimii Paalu Partners Oy Allastiloissa siirrettävä tuolihissi.",
      ["sauna", "gym", "classes", "divingTower", "cafe", "accessible"]],
    ["fi-lauritsalan-uimahalli", null,
      "Saunat Lappeenrannan uimahallin tilaussaunat 2 kuntosalia laiteharjoitteluun ja vapaisiin painoihin Vesijumppanäyttö Isossa altaassa pyörätuolihissi",
      ["gym", "classes", "accessible"]],
  ];
  for (const [id, h1, body, keys] of cases) {
    const facility = structuredClone(venue(id));
    const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    assert.ok(source, id);
    const section = facility.sections[0];
    for (const key of Object.keys(section.amenities)) section.amenities[key] = { available: null };
    const html = h1 ? page(h1, body, source.url)
      : `<html><head><link rel="canonical" href="${source.url}"></head><body><main>` +
        `<h1>Suosikit</h1><h1>${facility.name}</h1><p>${body}</p></main></body></html>`;
    applyFinnishPoolFilters(source, section, html, checkedAt);
    for (const key of keys) assert.equal(section.amenities[key].available, true, `${id} ${key}`);
    // Valkeala in-pool porealue and Lauritsala nav-only sauna prove nothing.
    if (id === "fi-valkealatalon-uimahalli") assert.equal(section.amenities.hotTub.available, null);
    if (id === "fi-lauritsalan-uimahalli") assert.equal(section.amenities.sauna.available, null);
  }
});

test("Savitaipale filters anchor on exact phrases; separate liikuntatalo gym stays unknown", () => {
  const facility = structuredClone(venue("fi-savitaipaleen-uimahalli"));
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  assert.ok(source);
  const section = facility.sections[0];
  for (const key of ["sauna","hotTub","gym","classes","babysim","divingTower","cafe","accessible","relaxArea"])
    section.amenities[key] = { available: null };
  applyFinnishPoolFilters(source, section, page("Uimahalli",
    "Virtuaalivesijumppanäyttö Näiden lisäksi järjestämme myös vauva- ja perheuintia lauantaisin. " +
    "Erityisryhmien uinti- ja kuntosalikortit Savitaipaleen uimahalliin ja kuntosalille. " +
    "Allastiloissa terapia-altaassa on tuolihissi.", source.url), checkedAt);
  for (const key of ["classes", "babysim", "accessible"]) {
    assert.equal(section.amenities[key].available, true, key);
  }
  for (const key of ["sauna", "hotTub", "gym", "divingTower", "cafe", "relaxArea"]) {
    assert.equal(section.amenities[key].available, null, key);
  }
  assert.throws(() => applyFinnishPoolFilters(source, section,
    page("Kirjasto", "Virtuaalivesijumppanäyttö", source.url), checkedAt), /identity changed/u);
});

test("extra filter sources normalise without leaking primary identity pins", () => {
  const facility = structuredClone(venue("fi-kangasalan-uimahalli-kuohu"));
  const [faktat] =
    finnishPoolFilterSources("fi", facility, facility.sections[0]);
  // Primary headings: [] must not suppress the subpage h1 check.
  assert.equal(faktat.h1, "Faktat");
  assert.equal(faktat.headings, undefined);
  assert.equal(faktat.sectionId, facility.id);
  assert.deepEqual(faktat.keys, ["sauna", "divingTower", "accessible"]);
  assert.deepEqual(faktat.absent, {});
  // Identity + anchors apply per page; silence/false semantics unchanged.
  const section = facility.sections[0];
  for (const key of faktat.keys) section.amenities[key] = { available: null };
  applyFinnishPoolFilters(faktat, section, page("Faktat",
    "Saunaosastot: 2 kpl perinteistä saunaa molemmilla puolilla. " +
    "Hyppyallas: ponnahduslauta 1 m ja hyppytorni 3 m. " +
    "Monitoimialtaassa kiinteä invanostin, esteettömät tilat.", faktat.url), checkedAt);
  for (const key of faktat.keys) {
    assert.equal(section.amenities[key].available, true, key);
    assert.deepEqual(section.amenities[key].source, { url: faktat.url, checkedAt });
  }
  assert.throws(() => applyFinnishPoolFilters(faktat, section,
    page("One moment, please...", "…", faktat.url), checkedAt), /identity changed/u);
  assert.deepEqual(finnishPoolFilterSources("dk", facility, facility.sections[0]), []);
});

test("extra sources are unique, disjoint from the primary page, and identified", () => {
  for (const facility of catalogue.facilities) {
    const primary = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    if (!primary) continue;
    const seen = new Set([primary.url]);
    const claimed = new Set(Object.keys({ ...primary.amenities, ...primary.absent }));
    for (const extra of finnishPoolFilterSources("fi", facility, facility.sections[0])) {
      assert.ok(!seen.has(extra.url), `${facility.id} duplicate ${extra.url}`);
      seen.add(extra.url);
      assert.ok(extra.h1 || extra.headings, `${facility.id} ${extra.url} unidentified`);
      for (const key of extra.keys) {
        assert.ok(!claimed.has(key), `${facility.id} ${key} claimed twice`);
        claimed.add(key);
      }
    }
  }
});

test("Valkeakoski accordion panels are readable; other aria-hidden text is not", () => {
  const facility = structuredClone(venue("fi-valkeakosken-uimahalli"));
  const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
  assert.ok(source);
  const section = facility.sections[0];
  for (const key of ["sauna", "gym", "cafe", "classes"]) section.amenities[key] = { available: null };
  const html = `<html><head><link rel="canonical" href="${source.url}"></head><body><main>` +
    `<h1>Uimahalli</h1><div class="js-accordion__content" aria-hidden="true">` +
    `<p>molemmilla puolilla kaksi saunaa. Uintimaksut oikeuttavat altaiden, ` +
    `pukeutumistilojen ja kuntosalin käyttöön. Tasokas 65 m² kahvio. ` +
    `vesijumppamonitori vapaasti käytettävissä</p></div>` +
    `<div aria-hidden="true"><p>hyppytorni</p></div></main></body></html>`;
  applyFinnishPoolFilters(source, section, html, checkedAt);
  for (const key of ["sauna", "gym", "cafe", "classes"]) {
    assert.equal(section.amenities[key].available, true, key);
  }
});

test("Kitee, Jalasjarvi, Ahvenisto, Naisvuori and Rautalampi anchor on official pages", () => {
  const cases = [
    ["fi-kiteen-uimahalli-vespeli",
      "lämpöisen veden uimahalli porealtaineen ja liukumäkineen, laadukas kuntosali, " +
      "viihtyisä kahvio. Virtuaali - vesitreenisovellus maksutta asiakkaiden käytössä!",
      ["hotTub", "gym", "cafe", "classes"]],
    ["fi-jalasjarven-uimahalli",
      "mahdollisuus virtuaaliseen vesijumppaan. " +
      "Uimahallissa järjestetään vesiliikuntaa kaupungin ja yhteistyökumppaneiden kanssa.",
      ["classes"]],
    ["fi-ahveniston-maauimala",
      "Allas-alueelta löytyy myös 10 metrin hyppytorni. " +
      "Saat vesiesteradan erillisen rannekkeen ostettua kahvilasta. " +
      "Altaalle pääsee helposti ja turvallisesti allashissillä.",
      ["divingTower", "cafe", "accessible"]],
    ["fi-naisvuoren-uimahalli",
      "Sauna on miesten/naisten pukutilan yhteydessä. " +
      "Uimahallissa on yksi iso allas, lasten allas, poreallas ja kylmäallas. " +
      "Kuntosali on avoinna uimahallin aukioloaikoina ja yli 15-vuotiaat pääsevät sinne uintilipun hinnalla. " +
      "Uimahallissa järjestetään ohjattuja vesijumppia. Uimahallista löytyy myös pieni kahvila. " +
      "Meillä ei ole allashissiä käytettävissä. " +
      "Pyydämme pyörätuolia käyttäviä asiakkaita käyttämään Viihdeuimala Rantakeitaan palveluita.",
      ["sauna", "hotTub", "gym", "classes", "cafe"]],
    ["fi-rautalammin-uimahalli",
      "Pelkkä sauna 2 euroa/saunakerta. TORSTAI klo 16-18.25 kansalaisopiston vesijumpat",
      ["sauna", "classes"]],
  ];
  for (const [id, body, keys] of cases) {
    const facility = structuredClone(venue(id));
    const source = finnishPoolFilterSource("fi", facility, facility.sections[0]);
    assert.ok(source, id);
    const section = facility.sections[0];
    for (const key of keys) section.amenities[key] = { available: null };
    const headings = (source.headings ?? [source.h1]).map(h => `<h1>${h}</h1>`).join("");
    applyFinnishPoolFilters(source, section,
      `<html><head><link rel="canonical" href="${source.url}"></head>` +
      `<body><main>${headings}<p>${body}</p></main></body></html>`, checkedAt);
    for (const key of keys) assert.equal(section.amenities[key].available, true, `${id} ${key}`);
  }
  const naisvuori = structuredClone(venue("fi-naisvuoren-uimahalli"));
  const naisvuoriSource = finnishPoolFilterSource("fi", naisvuori, naisvuori.sections[0]);
  naisvuori.sections[0].amenities.accessible = { available: null };
  applyFinnishPoolFilters(naisvuoriSource, naisvuori.sections[0],
    page(naisvuoriSource.h1, cases[3][1], naisvuoriSource.url), checkedAt);
  assert.equal(naisvuori.sections[0].amenities.accessible.available, false);
});

test("seed identity corrections dual-accept old and new website/operator", () => {
  const facility = structuredClone(venue("fi-ahveniston-maauimala"));
  const section = facility.sections[0];
  assert.ok(finnishPoolFilterSource("fi", facility, section));
  // Pre-reseed live snapshot: old operator + LIPAS website pin.
  const old = structuredClone(facility);
  old.operator = "Hämeenlinna";
  old.sections[0].website = "https://api.lipas.fi/v1/sports-places/515409";
  assert.ok(finnishPoolFilterSource("fi", old, old.sections[0]));
  // A third website/operator still fails closed.
  const wrong = structuredClone(facility);
  wrong.sections[0].website = "https://example.test/other";
  assert.equal(finnishPoolFilterSource("fi", wrong, wrong.sections[0]), undefined);
  const wrongOperator = structuredClone(facility);
  wrongOperator.operator = "Someone Else";
  assert.equal(finnishPoolFilterSource("fi", wrongOperator, wrongOperator.sections[0]), undefined);
});

test("Kangasala supplemental filters refresh independently when the primary page fails", async () => {
  const { refreshNordicCatalogue } = await import("../scripts/prepare-nordic-catalogue.mjs");
  const facility = structuredClone(venue("fi-kangasalan-uimahalli-kuohu"));
  const section = facility.sections[0];
  const [facts] = finnishPoolFilterSources("fi", facility, section);
  for (const key of facts.keys) section.amenities[key] = { available: null };
  const snapshot = { ...catalogue, facilities: [facility], cardThumbnails: undefined };
  const result = await refreshNordicCatalogue(snapshot, {
    now: new Date(checkedAt), report() {},
    fetchImpl: async url => String(url) === facts.url
      ? new Response(page("Faktat", "Saunaosastot: 2 kpl perinteistä saunaa molemmilla puolilla. " +
          "Hyppyallas: ponnahduslauta 1 m ja hyppytorni 3 m. " +
          "Monitoimialtaassa kiinteä invanostin, esteettömät tilat.", facts.url))
      : new Response("", { status: 404 }),
  });
  const updated = result.facilities[0].sections[0];
  for (const key of facts.keys) {
    assert.equal(updated.amenities[key].available, true);
    assert.deepEqual(updated.amenities[key].source, { url: facts.url, checkedAt });
  }
  assert.deepEqual(updated.hours, section.hours);
  assert.deepEqual(updated.sources.hours, section.sources.hours);
});

test("2026-12-12 website repoints dual-accept old and new catalogue websites", () => {
  const repointed = {
    "fi-karkolan-uimahalli": "https://api.lipas.fi/v1/sports-places/505876",
    "fi-lieksan-uimahalli": "https://api.lipas.fi/v1/sports-places/505890",
    "fi-piispalan-uimahalli": "https://api.lipas.fi/v1/sports-places/505942",
    "fi-sysman-uimahalli": "https://sysma.fi/",
    "fi-virkistyskylpyla-kiannon-kuohut":
      "https://suomussalmi.fi:443/fi/kulttuuri-vapaa-aika-ja-nuoret/kylpyla-kiannon-kuohut",
  };
  for (const [id, oldWebsite] of Object.entries(repointed)) {
    const facility = structuredClone(venue(id));
    // Reviewed seed website (official page) and pre-reseed website both pass;
    // the collector URL and h1 identity anchors are unchanged.
    assert.ok(finnishPoolFilterSource("fi", facility, facility.sections[0]), id);
    facility.sections[0].website = oldWebsite;
    assert.ok(finnishPoolFilterSource("fi", facility, facility.sections[0]), id + " old");
    facility.sections[0].website = "https://example.test/other";
    assert.equal(finnishPoolFilterSource("fi", facility, facility.sections[0]), undefined, id + " third");
  }
});

test("Kotka's seed and previously published marina use the same sourced sauna and café filters", () => {
  const facility = structuredClone(venue("fi-caf-laiturin-sauna-kotka"));
  const old = structuredClone(facility);
  old.name = old.sections[0].name = "Café Laiturin sauna";
  old.operator = "";
  delete old.sections[0].address;
  for (const f of [facility, old]) {
    const s = f.sections[0];
    const route = finnishPoolFilterSource("fi", f, s);
    assert.equal(route.url, "https://marinacafelaituri.fi/kylmavesiuinti/");
    s.amenities = {};
    const headings = ["Kylmävesiuinti", "HUOM!", "Hinnasto", "Myynnissä myös sarjalippuja", "Aikataulut"];
    const html = headings.map(title => "<h1>" + title + "</h1>").join("") +
      "<p>Saunan saunat ovat sekasaunoja. Vuoro maksetaan kahvilan kassalle.</p>";
    applyFinnishPoolFilters(route, s, html, checkedAt);
    assert.ok(s.amenities.sauna.available && s.amenities.cafe.available);
  }
  for (const alter of [f => { f.name = facility.name; }, f => { f.sections[0].name = facility.name; },
    f => { f.operator = facility.operator; }, f => { f.operator = "Other marina"; },
    f => { f.municipalityCode = "000"; }, f => { f.sections[0].website += "other"; }]) {
    const f = structuredClone(old);
    alter(f);
    assert.equal(finnishPoolFilterSource("fi", f, f.sections[0]), undefined);
  }
});

test("Kunnonpaikka current home uses exact canonical title without an h1, not unrelated missing headings",()=>{
  const f=structuredClone(venue("fi-kylpylahotelli-kunnonpaikka")), s=f.sections[0];
  const descriptor=finnishPoolFilterSource("fi",f,s);
  for(const key of ["sauna","cafe","gym"])s.amenities[key]={available:null};
  const title="Kylpylähotelli Kunnonpaikka | monipuolinen hotelli Kuopion kupeessa";
  const html='<head><title>'+title+'</title><link rel="canonical" href="'+descriptor.url+'"></head><main>'+
    '<h2>Kylpylä ja Spa Harmonia</h2> Tutustu altaisiin, saunoihin, hintoihin ja aukioloaikoihin. '+
    '<h2>Ravintola, Juhlat ja Viihde</h2> Katso ruokalistat, varaa pöytä. Ryhmäliikunta, HYROX ja kuntosali tarjoavat treeniä.</main>';
  assert.throws(()=>applyFinnishPoolFilters(descriptor,s,html.replace(title,"Other hotel"),checkedAt),/identity changed/);
  assert.throws(()=>applyFinnishPoolFilters(descriptor,s,html.replace(descriptor.url,"https://other.invalid"),checkedAt),/identity changed/);
  applyFinnishPoolFilters(descriptor,s,html,checkedAt);
  for(const key of ["sauna","cafe","gym"])assert.equal(s.amenities[key].available,true);
});

test("Lauritsala baby swimming re-points only expired city proof to named current organiser",()=>{
  const f=structuredClone(venue("fi-lauritsalan-uimahalli")), s=f.sections[0];
  const d=finnishPoolFilterSources("fi",f,s).find(x=>x.amenities.babysim);
  s.amenities.babysim={available:true,source:{url:d.formerUrl,checkedAt:"2026-12-11T00:00:00Z"}};
  const text="Vauva- ja sisarusuinteja järjestetään Lauritsalan uimahallissa lauantaisin klo 8–11. Ennen osallistumista uuteen vauvauinti- tai sisarusuintiryhmään pidämme infotilaisuuden perheille";
  const html='<head><title>'+d.sourceTitle+'</title><link rel="canonical" href="'+d.url+'"></head><main><h1>'+d.h1+'</h1>'+text+'</main>';
  applyFinnishPoolFilters(d,s,html.replace("Lauritsalan","Other"),checkedAt);
  assert.equal(s.amenities.babysim.source.url,d.formerUrl);
  applyFinnishPoolFilters(d,s,html,checkedAt);
  assert.equal(s.amenities.babysim.source.url,d.url);
  assert.match(s.amenities.babysim.note,/Ilmoittaudu etukäteen/);
});

test("Arajärvi holiday headline and Kiilopää gym headline retain exact current identity",()=>{
  for(const [id,key,body] of [
    ["fi-arajarven-sauna-akaa","sauna","Alasauna on avoinna itselämmitysperiaatteella ympäri vuoden joka KE ja SU klo 14-20."],
    ["fi-kiilopaan-savusauna-inari","gym","It is also possible to purchase a single visit to the gym from our reception."]
  ]){
    const f=structuredClone(venue(id)),s=f.sections[0];
    const d=[finnishPoolFilterSource("fi",f,s),...finnishPoolFilterSources("fi",f,s)].find(p=>p?.amenities[key]);
    s.amenities[key]={available:null};
    const title=d.revisedIdentity.title, headings=d.revisedIdentity.headings.map(h=>'<h1>'+h+'</h1>').join("");
    const html='<head><title>'+title+'</title><link rel="canonical" href="'+d.url+'"></head><main>'+headings+body+'</main>';
    assert.throws(()=>applyFinnishPoolFilters(d,s,html.replace(title,"Other venue"),checkedAt),/identity changed/);
    applyFinnishPoolFilters(d,s,html,checkedAt);
    assert.equal(s.amenities[key].available,true);
  }
});
