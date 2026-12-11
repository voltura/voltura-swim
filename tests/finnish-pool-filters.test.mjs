import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { applyFinnishPoolFilters, finnishPoolFilterSource } from "../scripts/finnish-pool-filters.mjs";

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
  assert.equal(wired.length, 45);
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
