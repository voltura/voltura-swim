import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { load } from "cheerio";
import { midgardsbadetOutdoorDetails, refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";
import admissions from "../data/admission-sources.json" with { type: "json" };
import venues from "../data/registered-venues.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";
import { applyReviewedContacts } from "../scripts/reviewed-contacts.mjs";
import { gnosjoBrowserSource } from "../scripts/sala-browser-source.mjs";
import { readSourceResponse } from "../scripts/source-response.mjs";
import { recoverNest403 } from "../scripts/sodra-kajen-source.mjs";
import { refreshRegisteredAmenityPages, refreshRegisteredVisitPages } from "../scripts/registered.mjs";
import { applyReviewedSpas } from "../src/model.ts";
import { parseSection } from "../scripts/stockholm.mjs";
import { collectMedleyOpenSwim, parseMedley } from "../scripts/medley.mjs";
import accessibility from "../data/accessibility-sources.json" with { type: "json" };
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";
import { tdAccessibilitySource } from "../scripts/td-accessibility-source.mjs";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";

const stamp = "2026-12-30T08:30:00.000Z";
const today = "2026-12-30";
const attempt = async (_, read) => read().catch(() => undefined);
const section = id => ({ id, pools: venues.find(venue => venue.id === id)?.pools ?? [], amenities: {} });

async function readFilters(id, html, previous) {
  const facility = { id, sections: [section(id)] };
  const out = await collectVerifiedSwedishFilters(facility, previous, stamp, async () => html, attempt, today);
  return out.sections[0];
}

async function readAdmission(id, html, previous, index = 0) {
  const content = section(id);
  const rule = admissions[id][index];
  await refreshAdmission([{ name: id, sections: [content] }], { [id]: [rule] }, new Map([[id, previous]]),
    async () => html, attempt, stamp, today);
  return content;
}

const locations = [
  ["alvsjo", "Älvsjö", 1950],
  ["bergshamra", "Solna/Bergshamra", 1750],
  ["hammarby-sjostad", "Hammarby Sjöstad", 1950, true],
  ["ostermalm", "Östermalm", 1950],
  ["saltskog", "Saltskog/Södertälje", 1750],
  ["sickla", "Sickla-Curanten", 1950],
  ["tyreso", "Tyresö", 1750],
  ["vasastan", "Vasastan", 1950, true],
];

test("Vattenhuset hourly private pool rates preserve VAT terms and ignore courses or other branches", async () => {
  for (const [suffix, heading, amount, shared] of locations) {
    const id = "vattenhuset-" + suffix;
    const label = shared ? "Östermalm och Norrtull, Sickla Hammarby och Älvsjö:" : heading;
    const price = shared ? "Bassänghyra/h " + amount + "kr 6% moms vid träning och 25% för fritid."
      : "Bassänghyra " + amount + "kr/h 6% moms tillkommer vid träning/sport och 25% fritid.";
    const html = shared
      ? '<div id="content-area"><p><strong>' + label + '</strong></p><p><strong>Prisexempel</strong></p>' +
        '<p>Simskola 2350 kr</p><p>Vuxensimskola 2450kr/8ggr.</p><p>' + price + '</p>' +
        '<p><strong>Solna och Tyresö:</strong></p><p>' + price.replace("1950", "1750") + '</p></div>'
      : '<div role="main" id="content"><h1>' + label + '</h1><p>Simskola 2100kr.</p><p>' + price + '</p></div>';
    const current = await readAdmission(id, html);
    assert.deepEqual(current.admission[0].prices, [price], id);
    assert.equal((await readAdmission(id, html.replace(label, "Annan anläggning"))).admission, undefined);
    current.admission[0].checkedAt = "2026-12-29T12:00:00Z";
    const fallback = await readAdmission(id, html.replace("6% moms", "okänd moms"), current);
    assert.deepEqual(fallback.admission, current.admission, id);
  }
});

test("Vattenhuset water readings distinguish both pools from one and a minimum from a fixed temperature", async () => {
  const id = "vattenhuset-alvsjo";
  const url = "https://vattenhuset.com/vara-anlaggningar/alvsjo";
  const html = '<link rel="canonical" href="' + url + '"><div id="content" role="main"><h1>Älvsjö</h1>' +
    '<p><strong>Bassängerna</strong><br>Båda bassängerna är 10×10 meter med ett djup på 120-130 cm, ' +
    'det finns en avsats där även de allra minsta kan stå.<br>Vattentemperaturen är 33 grader.</p></div>';
  const current = await readFilters(id, html);
  assert.equal(current.pools.length, 2);
  for (const pool of current.pools) {
    assert.deepEqual(pool.temperature, [33, 33]);
    assert.deepEqual(pool.temperatureSource, { url, checkedAt: stamp });
    pool.temperatureSource.checkedAt = "2026-12-29T12:00:00Z";
  }
  for (const broken of [html.replace("alvsjo", "saltskog"), html.replace("Båda", "En av"),
    html.replace("<p>", "<p hidden>"), html.replace("33 grader", "65 grader"), html.replace("Älvsjö", "Solna")]) {
    assert.deepEqual((await readFilters(id, broken)).pools, section(id).pools);
    assert.deepEqual((await readFilters(id, broken, current)).pools, current.pools);
  }
  const minimum = await readFilters("vattenhuset-saltskog",
    '<link rel="canonical" href="https://vattenhuset.com/vara-anlaggningar/saltskogsodertalje">' +
    '<div id="content" role="main"><h1>Saltskog/Södertälje</h1><p><strong>Bassängen</strong><br>' +
    'Bassängen är 10 x 10 m med sluttande botten 0,80-1,60 cm djup, vattentemperaturen håller alltid minst 32 grader med utmärkt vattenkvalité.</p></div>');
  assert.equal(minimum.pools[0].temperatureMinimum, 32);
  assert.equal(minimum.pools[0].temperatureMinimumSource.checkedAt, stamp);
  assert.equal(minimum.pools[0].temperature, undefined);
});

function table(caption, rows) {
  return "<table><caption>" + caption + "</caption>" + rows.map(row =>
    "<tr>" + row.map(value => "<td>" + value + "</td>").join("") + "</tr>").join("") + "</table>";
}

test("Kristianstad outdoor fees keep visits, season tickets and the extra youth charge in their own rows", async () => {
  for (const [id, caption, column] of [
    ["arkelstorpsbadet", "Priser", "Pris"], ["forsakarsbadet", "Avgifter", "Kostnad"],
    ["kantarellbadet", "Entréavgift Kantarellbadet", "Kostnad"], ["tollarpsbadet", "Entréavgifter", "Kostnad"],
    ["vabadet", "Entréavgifter Väbadet", "Kostnad"],
  ]) {
    const html = "<main><h2>Entréavgifter kommunala friluftsbad</h2>" + table(caption, [
      ["Kategori", column], ["Barn 0–6 år", "Fri entré"], ["Ungdom 7–17 år", "29 kr/gång<br>381 kr/säsongskort"],
      ["Vuxen från 18 år", "<p>46 kr/gång</p><p>731 kr/säsongskort</p>"],
      ["Grupp 1–2 vuxna + 2 ungdomar, extra ungdom 15 kr/ungdom", "120 kr/gång<br>1 076 kr/säsongskort"],
    ]) + "</main>";
    const current = await readAdmission(id, html);
    assert.deepEqual(current.admission[0].prices, [
      "Barn 0–6 år – Fri entré", "Ungdom 7–17 år – 29 kr/gång 381 kr/säsongskort",
      "Vuxen från 18 år – 46 kr/gång 731 kr/säsongskort",
      "Grupp 1–2 vuxna + 2 ungdomar, extra ungdom 15 kr/ungdom – 120 kr/gång 1 076 kr/säsongskort",
    ]);
    const incomplete = html.replace("731 kr/säsongskort", "");
    assert.equal((await readAdmission(id, incomplete)).admission, undefined);
    current.admission[0].checkedAt = "2026-12-29T11:00:00Z";
    assert.deepEqual((await readAdmission(id, incomplete, current)).admission, current.admission);
  }
});

test("Municipal pool tariffs stay in the reviewed ticket tables", async () => {
  const vitberg = "<main><h2>Priser</h2>" + table("Priser biljetter", [
    ["Kort/Biljettyp", "Pris"], ["Vuxen", "90 sek"], ["Ungdom (10-17 år)", "60 sek"],
    ["Barn (3-9 år)", "30 sek"], ["Barn (0-2 år i vuxet sällskap)", "Gratis"],
  ]) + table("Priser sommarkort", [["Vuxen", "900 sek"]]) + "</main>";
  assert.deepEqual((await readAdmission("vitbergsbadet", vitberg)).admission[0].prices, [
    "Vuxen – 90 sek", "Ungdom (10-17 år) – 60 sek", "Barn (3-9 år) – 30 sek", "Barn (0-2 år i vuxet sällskap) – Gratis",
  ]);
  assert.equal((await readAdmission("vitbergsbadet", vitberg.replace("Priser biljetter", "Klippkort"))).admission, undefined);
  const kvidinge = "<main><h2>Entrépriser</h2>" + table("Enkel entré", [
    ["Ålder", "Pris"], ["Barn under 5 år med målsman", "Fritt inträde"], ["Barn 6-12 år", "20 kronor"],
    ["Ungdom 13-17 år", "30 kronor"], ["Vuxen (från 18 år)", "50 kronor"], ["Pensionär (från 65 år)", "Fritt inträde"],
  ]) + "</main>";
  assert.equal((await readAdmission("kvidinge-friluftsbad", kvidinge)).admission[0].prices.length, 5);
  const vara = "<main><h2>Priser</h2>" + table("Priser Vara utomhusbad", [
    ["Ålder", "Pris"], ["0-19 år", "Gratis"], ["Pensionär", "70 kr"], ["Studerande", "70 kr"],
    ["Vuxen", "80 kr"], ["Säsongskort vuxen", "500 kr"],
  ]) + "</main>";
  assert.equal((await readAdmission("vara-utomhusbad", vara)).admission[0].prices[0], "0-19 år – Gratis");
  const marieholm = "<main><details><summary>Engångsavgift</summary>" + table("", [
    ["Under 3 år", "Gratis"], ["3–18 år", "28 kronor"], ["Över 19 år", "45 kronor"], ["Pensionär", "39 kronor"],
    ["Familj* *Två vuxna + två barn eller en vuxen + tre barn", "118 kronor"],
  ]) + "</details></main>";
  assert.equal((await readAdmission("marieholmsbadet", marieholm)).admission[0].prices[2], "Över 19 år – 45 kronor");
  assert.equal((await readAdmission("marieholmsbadet", marieholm.replace("Engångsavgift", "Säsongskort"))).admission, undefined);
});

test("Named swimming hall rental and seasonal fees stay separate from unrelated prices", async () => {
  const hall = "<main><h1>Styrsö simhall</h1><p>Det kostar 629 kronor i timmen att hyra simhallen.</p>" +
    "<p>För aktivitetsbidragsgodkända föreningar kostar det 583 kronor per timme.</p></main>";
  assert.equal((await readAdmission("styrso-simhall", hall)).admission[0].prices.length, 2);
  assert.equal((await readAdmission("styrso-simhall", hall.replace("Styrsö", "Annan"))).admission, undefined);
  const sea = "<main><h3>Sommarbad</h3><p>Öppet Juni – Juli – Augusti</p><p>Fri entré!</p>" +
    "<h3>Vinterbad med bastu</h3><p>Uppehåll under juni-juli-augusti</p><p>Pris: 60 kr / Alt. årskort 1200 kr</p>" +
    "<h3>Bastu</h3><p>Pris: 1200 kr</p></main>";
  const winter = await readAdmission("stromstads-kallbadhus", sea);
  assert.deepEqual(winter.admission[0].prices, ["Pris: 60 kr / Alt. årskort 1200 kr"]);
  assert.deepEqual(winter.admission[0].terms, ["Uppehåll under juni-juli-augusti"]);
  assert.deepEqual((await readAdmission("stromstads-kallbadhus", sea, undefined, 1)).admission[0].prices, ["Fri entré!"]);
  const single = "<main><ul><li><p><strong>Engångsbesök</strong> 90:-</p><p>Barn tom 11år Gratis</p>" +
    "<p>Klippkort 10 ggr 750:-</p></li></ul></main>";
  assert.deepEqual((await readAdmission("ribersborgs-kallbadhus", single)).admission[0].prices, ["Engångsbesök 90:-", "Barn tom 11år Gratis"]);
});

test("First Camp rates distinguish daytime and afternoon admission from punch cards", async () => {
  const day = "<h1>Pool och badäventyr i Boden</h1><h4>Inträde dagtid</h4>" +
    "<p>Barn 3-15 år: 55 kr<br>Pensionärer: 55 kr<br>Vuxen från 16 år: 80 kr<br>Motionssim: 55 kr<br>Familj 2 vuxna + 2 barn: 225 kr</p>" +
    "<h4>Inträde eftermiddag<br>från kl. 15.30</h4>" +
    "<p>Barn 3-15 år: 45 kr<br>Pensionärer: 45 kr<br>Vuxen från 16 år: 65 kr<br>Familj 2 vuxna + 2 barn: 175 kr</p>" +
    "<p>Klippkort vuxen: 700 kr</p>";
  assert.equal((await readAdmission("bjorknas-utebad", day)).admission[0].prices[2], "Vuxen från 16 år: 80 kr");
  assert.equal((await readAdmission("bjorknas-utebad", day, undefined, 1)).admission[0].prices[2], "Vuxen från 16 år: 65 kr");
  assert.equal((await readAdmission("bjorknas-utebad", day.replace("Boden", "Övriga"))).admission, undefined);
  const arcus = "<h1>Välkommen till Arcusbadet</h1><h4>Inträde Arcusbadet</h4>" +
    "<p>Barn upp till 16 år: 55 kr<br>Vuxen från 16 år: 85 kr<br>Familj (2 vuxna, 2 barn) 240 kr</p>";
  assert.equal((await readAdmission("arcusbadet", arcus)).admission[0].prices[1], "Vuxen från 16 år: 85 kr");
});

test("Medley single tickets and term booking stay in the named price panel", async () => {
  const item = (name, charge) => '<li class="price-item"><div class="price-label">' + name +
    '</div><div class="price-value">' + charge + '</div></li>';
  const swim = '<main><h1>Priser Svedenbadet</h1><div class="toggle-wrapper"><h4>BadEntré</h4><ul>' +
    item("0-4 år*", "0 kr") + item("5-17 år", "50 kr") + item("Från 18 år", "100 kr") +
    item("Från 65 år", "70 kr") + item("Familj 2 vuxen + 2 barn", "200 kr") +
    "</ul><p>*I betalande vuxens sällskap</p><h4>KLIPPKORT</h4><ul>" + item("Från 18 år", "900 kr") + "</ul></div></main>";
  const output = (await readAdmission("medley-svedenbadet", swim)).admission[0];
  assert.equal(output.prices[2], "Från 18 år – 100 kr");
  assert.deepEqual(output.terms, ["*I betalande vuxens sällskap"]);
  assert.equal((await readAdmission("medley-svedenbadet", swim.replace("Svedenbadet", "Annat"))).admission, undefined);
  const hire = '<main><h1>Priser Solskiftesbadet</h1><div class="content-teaser-content"><h3>Terminskort och bad</h3>' +
    '<div class="toggle-wrapper"><ul>' + item("Terminsbokning vid minst 5 bokningstillfällen", "935 kr per timme") +
    item("Terminsbokning, enstaka bokning", "1100 kr") + item("Terminsbad, 18 tillfällen", "1350 kr") +
    "</ul><p>Alla priser är inklusive moms.</p></div></div></main>";
  assert.equal((await readAdmission("medley-solskiftesbadet", hire)).admission[0].prices.length, 3);
});

test("Approximate water readings keep source precision and exclude unrelated sauna temperatures", async () => {
  const id = "halsohuset-knivsta";
  const url = "https://halsohuset.knivsta.se/halsohuset/startsida-halsohuset/simhall";
  const html = '<link rel="canonical" href="' + url + '"><main><h1>Simhall</h1><h2>Temperaturen</h2>' +
    '<p>Temperaturen i bassängen ligger runt 28 grader. Djupet på den grunda delen mäter 83 cm.</p>' +
    '<p>I duschrummen har vi har två basturum på varje avdelning, en på 75 grader samt en på 90 grader.</p></main>';
  const before = section(id);
  const updated = await readFilters(id, html);
  assert.equal(updated.pools[0].temperature, undefined);
  assert.equal(updated.pools[0].temperatureApproximate, 28);
  assert.deepEqual(updated.pools[0].temperatureSource, { url, checkedAt: stamp });
  const unconfirmed = await readFilters(id, html.replace("runt 28", "under 28"));
  assert.deepEqual(unconfirmed.pools, before.pools);
  const duplicate = html.replace("<p>I duschrummen", "<p>Temperaturen i bassängen ligger runt 30 grader. " +
    "Djupet på den grunda delen mäter 83 cm.</p><p>I duschrummen");
  updated.pools[0].temperatureSource.checkedAt = "2026-12-29T11:10:00Z";
  assert.deepEqual((await readFilters(id, duplicate, updated)).pools, updated.pools);
  const varby = '<link rel="canonical" href="https://www.sodertornsim.se/sida/?ID=91165">' +
    "<h1>Södertörns Simsällskap</h1><h2>VÅRBY SIMHALL</h2>" +
    "<p>Stora bassängen: Storlek: 25,00 m * 9,30 m Djup: min 115 cm - max 155 cm Temperatur: ca 27,5 grader</p>" +
    "<h2>Annan simhall</h2><p>Undervisningsbassäng (tillgänglig för allmänheten när inga simskolor pågår): " +
    "Storlek: 9,30 m * 5,00 m Djup: min 80 cm - max 100 cm Temperatur: ca 31,5 grader</p>";
  const name = "varby-simhall";
  const pools = [{ name: "Stora bassängen", length: 25, temperature: [27.5, 27.5] }, { name: "Undervisningsbassäng", length: 9.3 }];
  const output = await collectVerifiedSwedishFilters({ id: name, sections: [{ id: name, pools }] },
    undefined, stamp, async () => varby, attempt, today);
  assert.equal(output.sections[0].pools[0].temperatureApproximate, 27.5);
  assert.deepEqual(output.sections[0].pools[1], pools[1]);
});

test("Named pool readings refresh independently, retain old timestamps and reject reversed ranges", async () => {
  const id = "brunflobadet";
  const url = "https://www.ostersund.se/uppleva-och-gora/idrott-fritid-och-friluftsliv/badhus.html";
  const html = '<link rel="canonical" href="' + url + '"><main><h1>Badhus</h1><h2>Brunflobadet</h2>' +
    '<p>Stora bassängen (6 banor, 25 meter lång,12,5 meter bred, djup mellan 1,20-1,70 meter, 28 grader varm)</p>' +
    '<p>Lilla bassängen (12 meter lång, 8 meter bred, djup mellan 0,6-0,9 meter, 32 grader varm)</p></main>';
  const first = await readFilters(id, html);
  assert.deepEqual(first.pools.map(pool => pool.temperature), [[28, 28], [32, 32]]);
  const old = "2026-12-29T13:00:00Z";
  for (const pool of first.pools) pool.temperatureSource.checkedAt = old;
  const refreshed = await readFilters(id, html.replace("28 grader", "29 grader")
    .replace("<p>Lilla", "<h2>Litsbadet</h2><p>Lilla"), first);
  assert.deepEqual(refreshed.pools.map(pool => pool.temperature), [[29, 29], [32, 32]]);
  assert.deepEqual(refreshed.pools.map(pool => pool.temperatureSource.checkedAt), [stamp, old]);
  const range = '<link rel="canonical" href="https://linneassimskola.se/linneabassangen"><main>' +
    '<h1>Vår härliga bassäng - Linnéabassängen</h1><p>Bassängen är 12 x 6 m (130 cm djup) och håller 34-35 grader.</p></main>';
  const current = await readFilters("linneabassangen-uppsala", range);
  assert.deepEqual(current.pools[0].temperature, [34, 35]);
  assert.equal(current.pools[0].temperatureSource.checkedAt, stamp);
  const reversed = await readFilters("linneabassangen-uppsala", range.replace("34-35", "35-34"));
  assert.equal(reversed.pools[0].temperatureSource, undefined);
});

test("Spa pool readings never borrow steam room or sauna temperatures", async () => {
  const id = "akersberg-andrum-spa";
  const url = "https://akersberg.se/andrum/";
  const html = '<link rel="canonical" href="' + url + '"><main><h1>Tid för stillhet</h1><h2>För ditt sinne</h2>' +
    '<ul><li>Inomhuspool 35°</li><li>Utomhuspool 37°</li><li>Hamamsten 40°</li><li>Ångrum 50°</li><li>Torrbastu 80°</li></ul></main>';
  const updated = await readFilters(id, html);
  assert.deepEqual(updated.pools.map(pool => pool.temperature), [[35, 35], [37, 37]]);
  const unavailable = await readFilters(id, html.replace("Utomhuspool 37°", "Utomhuspool stängd"));
  assert.equal(unavailable.pools[1].temperature, undefined);
  const old = "2026-12-29T11:00:00Z";
  updated.pools[1].temperatureSource.checkedAt = old;
  const offline = await readFilters(id, '<main><h1>Fel hotell</h1></main>', updated);
  assert.equal(offline.pools[1].temperatureSource.checkedAt, old);
  assert.deepEqual(offline.pools[1].temperature, [37, 37]);
});

test("An unreadable optional pool source keeps Parkmöllan café evidence with a propagating caller", async () => {
  const id = "trampoolin-parkmollan";
  const base = { ...section(id), amenities: { cafe: { available: true } } };
  const page = "<main><h2>Hyr hela bassängen!</h2><p>I anläggningen finns även ett café.</p></main>";
  const result = await collectVerifiedSwedishFilters({ id, sections: [base] }, undefined, stamp,
    async () => page, async (_, read) => read(), today);
  assert.deepEqual(result.sections[0], base);
});

function official(url, title, content) {
  return '<link rel="canonical" href="' + url + '"><main><h1>' + title + '</h1>' + content + '</main>';
}

test("Västra Ingelstad temporary closure overrides the general sauna listing until the notice clears", async () => {
  const id = "badhuset-vastra-ingelstad";
  const url = venues.find(v => v.id === id).url;
  const closed = "Bastun är stängd tillsvidare på grund av teknisk orsak.";
  const page = official(url, "Badhuset Västra Ingelstad",
    "<p>Här finns en gemensam bastu.</p><h2>Aktuellt på badhuset</h2><p>" + closed + "</p>");
  async function check(html, previous) {
    const current = { ...section(id), amenities: { sauna: { available: true } } };
    const f = await collectVerifiedSwedishFilters({ id, sections: [current] }, previous, stamp, async () => html, attempt, today);
    return f.sections[0];
  }
  const first = await check(page);
  assert.equal(first.amenities.sauna.available, false);
  assert.deepEqual(first.amenities.sauna.source, { url, checkedAt: stamp });
  assert.match(first.visit.notes[0], /stängd tills vidare/u);
  first.amenities.sauna.source.checkedAt = "2026-12-29T19:00:00Z";
  const prior = await check("<title>503</title>", first);
  assert.deepEqual(prior.amenities.sauna, first.amenities.sauna);
  assert.deepEqual(prior.visit, first.visit);
  for (const html of [page.replace(closed, "Bastun är öppen igen."), page.replace(closed, "<span hidden>" + closed + "</span>"),
    page.replace(closed, "</p><h2>Arkiv</h2><p>" + closed)]) {
    const open = await check(html, first);
    assert.deepEqual(open.amenities.sauna, { available: true });
    assert.equal(open.visit, undefined);
  }
});

test("First Camp companion admission requires the current day-visitor policy and a reviewed destination pool", async () => {
  const html = '<title>Tillgänglighet på våra destinationer - First Camp</title>' +
    '<link rel="canonical" href="https://firstcamp.se/tillganglighet"><body><div>' +
    '<button>Behöver ledsagare eller personliga assistenter betala entré till poolområdet?</button>' +
    '<div>Nej. Ledsagare eller personliga assistenter har fri entré till våra poolområden i samband med besök tillsammans med den ' +
    'person som har behov av ledsagning, även där ordinarie entréavgift gäller. Detta gäller både för boende och icke-boende gäster.' +
    'Vid behov kan ledsagarintyg visas upp vid entrén.</div></div></body>';
  async function check(id, page, operator = "First Camp", website = venues.find(v => v.id === id)?.url) {
    const facility = { id, operator, sections: [{ ...section(id), website }] };
    return (await collectVerifiedSwedishFilters(facility, undefined, stamp, async () => page, attempt, today)).sections[0];
  }
  for (const id of ["arcusbadet", "bjorknas-utebad", "first-camp-molle-utebad", "first-camp-orsa-utomhusbad",
    "first-camp-sommarvik-utomhusbad", "raa-vallar", "rostanga-friluftsbad"]) {
    const current = await check(id, html);
    assert.equal(current.visit.notes.length, 1, id);
    assert.match(current.visit.notes[0], /gratis.*tillsammans med.*dagsgäster.*Ledsagarintyg/u);
    assert.equal(current.visit.links[0].url, "https://firstcamp.se/tillganglighet");
    assert.equal(current.amenities.accessible, undefined);
    assert.deepEqual(current.sources.visit, { url: current.visit.links[0].url, checkedAt: stamp });
  }
  assert.equal((await check("arcusbadet", html.replace("både för boende och icke-boende", "bara för boende"))).visit, undefined);
  assert.equal((await check("arcusbadet", html, "New operator")).visit, undefined);
  assert.equal((await check("arcusbadet", html, "First Camp", "https://firstcamp.se/destinationer/other/pool")).visit, undefined);
  assert.equal((await check("enabadet-rattvik", html)).visit, undefined);
});

test("Jörn private pool rental keeps the hourly charge and the per-person supplement together", async () => {
  const id = "jorns-badhus";
  const price = "Hyr badet för personalgruppen, kalaset, syjuntan, kvartersfesten eller annat skoj. Det kostar 600 kronor per timme plus 20 kronor per person.";
  const html = "<main><h2>Hyra lokaler för privata kalas/fester</h2><p>" + price + "</p><h2>Gruppträning</h2><p>40 kr</p></main>";
  const out = await readAdmission(id, html);
  assert.deepEqual(out.admission[0].prices, [price]);
  assert.match(out.admission[0].title, /Privat hyra/u);
  assert.equal((await readAdmission(id, html.replace(" plus 20 kronor per person", ""))).admission, undefined);
});

test("Jörn partial accessibility requires both the municipal assessment and the pool-entry description", async () => {
  const id = "jorns-badhus";
  const url = admissions[id][0].url;
  const html = official(url, "Välkommen till Jörns badhus", table("", [["Tillgänglighetsanpassat", "Delvis"]]) +
    "<h2>Tillgänglighet i lokalerna</h2><p>Stort omklädningsrum och stor dusch. Bassängen har trappa längst hela långsidan ner i poolen.</p>");
  const out = await readFilters(id, html);
  assert.deepEqual(out.amenities.accessible, { available: true, source: { url, checkedAt: stamp } });
  assert.equal((await readFilters(id, html.replace("Delvis", "Nej"))).amenities.accessible, undefined);
  assert.equal((await readFilters(id, html.replace("har trappa", "saknar trappa"))).amenities.accessible, undefined);
});

test("Kallis adaptations remain paired with the specific limitations on getting into the water", async () => {
  const id = "kallis-helsingborg";
  const html = official(accessibility[id].url, "Kallis", "<h2>Information om Kallis</h2>" +
    "<p>Parkering och entré Anpassad parkeringsplats och angöringsplats finns mindre än 25 meter från entrén. Vägen till entrén är lättframkomlig och entrédörren har automatisk dörröppnare.</p>" +
    "<p>Framkomlighet Inomhus kan du ta dig runt utan trappsteg eller andra hinder. Vägen från omklädningsrummen till badbryggan är mindre tillgänglig. Trappan till bryggan saknar kontrastmarkering och det finns ingen lyftanordning för att komma i och ur vattnet.</p>" +
    "<p>Toalett, omklädning och dusch Anpassad toalett finns på både dam- och herravdelningen. Omklädningsrum och duschar är utan trösklar. Duscharna har ledstång och handdusch. Besöksduschrullstol finns inte. Det finns inte möjlighet att byta om eller duscha avskilt.</p>");
  async function read(html, previous) {
    const current = section(id);
    await refreshReviewedAccessibility([{ name: "Kallis", sections: [current] }], accessibility, new Map([[id, previous]]),
      async () => html, attempt, stamp);
    return current;
  }
  const current = await read(html);
  assert.equal(current.amenities.accessible.available, true);
  assert.match(current.visit.notes[0], /anpassad toalett.*ingen lift ner i vattnet/u);
  assert.equal((await read(html.replace("ingen lyftanordning", "en ny lyftanordning"))).amenities.accessible, undefined);
  current.amenities.accessible.source.checkedAt = "2026-12-29T10:00:00Z";
  assert.deepEqual((await read("<title>404</title>", current)).amenities, current.amenities);
});

test("Kista spa access distinguishes the day visit from hotel guest gym access", async () => {
  const id = "voco-stockholm-kista-spa";
  const html = "<title>Spa, Pool &amp; Sauna in Kista, Stockholm | voco Stockholm - Kista</title><body>" +
    "<header><h1>SPA &amp; Gym</h1></header><main><h2>Welcome</h2>" +
    "<p>Enjoy access to the gym and our spa facilities, including the swimming pool, hydromassage bath, steam room, and sauna, with SPA treatments available.</p>" +
    "<h2>Packages</h2><h3>Gym</h3><p>Our 24/7 gym is free for all hotel guests.</p><h3>Spa Visit</h3>" +
    "<p>Escape to our serene spa zone for a peaceful retreat. Plus, enjoy full access to our fully-equipped gym to stay active and energized.</p></main></body>";
  const current = await readFilters(id, html);
  assert.equal(current.amenities.sauna.available, true);
  assert.equal(current.amenities.gym.available, true);
  assert.equal((await readFilters(id, html.replace("Spa Visit", "Hotel Guests"))).amenities.gym, undefined);
  assert.equal((await readFilters(id, html.replace("and sauna", "and bath"))).amenities.sauna, undefined);
  assert.equal((await readFilters(id, html.replace("Kista", "Malmö"))).amenities.sauna, undefined);
});

test("Seasonal and on-site amenities require the reviewed venue heading and visible evidence", async () => {
  const cases = [
    ["arvika-simhall", "Simhall, badhus", "Öppettider",
      "I simhallens cafédel hittar du 24SJU:s obemannade automater med ett varierat sortiment – som smörgåsar, sallader och drycker – till kaffe och enklare fika."],
    ["asele-simhall", "Simhall", "",
      "Kafeteria finns i anslutning till simhallen.",
      "https://www.asele.se/fritid-turism-och-kultur/idrott-och-motion/simhall/"],
    ["gyllene-hornet-pool", "Pool, bastu och relax i Tällberg", "Stor inomhuspool på Gyllene Hornet",
      "Poolbaren håller öppet vid utvalda tillfällen med dryck och enklare tilltugg.",
      "https://www.gyllenehornet.se/sv/relaxavdelning"],
    ["vallabadet", "Vallabadet, Hörnefors", "",
      "I kiosken säljer vi glass, varma chips, läsk, kaffe samt varmkorv med bröd eller mos, toast, pizza och pannkaka med sylt.",
      "https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/vallabadethornefors.4.27a2de8b172da059ace1b3c.html"],
    ["kockum-fritid-simhall", "RESTAURANG", "Restaurang FreDa49",
      "Är du ute efter den perfekta lunchen? Välkommen till FreDa@Kockum Fritid, där vi serverar lunch.",
      "https://kockumfritid.se/ovrig-verksamhet/restaurang/"],
    ["fagelbro-sateri", "Spa och kvalitetstid för hela familjen", "Dagspapaket, en rolig aktivitet för barn",
      "I vårt dagspaket ingår 2 timmar entré till vårt spa samt frukost eller lunch.",
      "https://www.fagelbrosateri.se/spa/besok-oss-med-barn/"],
    ["tanumstrand-spa-horisont", "SPA för dagsutflykten!", "Välj bland flera dagsSPA-paket:",
      "Boka dagspa med lunch →",
      "https://tanumstrand.se/dagspa/"],
    ["grinda-sea-lodge-bastu", "Aktiviteter", "Äta och dricka",
      "I vårt nya pensionat Grinda Sea Lodge finner du vår BBQ grill på kvällarna & enklare lunchrätter samt glass & fika.",
      "https://grinda.se/aktiviteter/"],
    ["grinda-sea-lodge-bastu", "Aktiviteter", "Våra aktiviteter",
      "I underbar utomhusmiljö vid vårt Grinda Sea Lodge har vi ett utegym fullt av fria vikter, kettlebells och pullup-räcken. Du betalar enkelt för tillgång till gymmet på plats via Swish.",
      "https://grinda.se/aktiviteter/", "gym"],
    ["solviken-gamleby", "Solviken - charterkänsla i småland", "Mat och café",
      "Pizza, churros och glass – utan att lämna poolkanten."],
    ["solvikens-barnbassang", "Här kan du bada", "Solviken i Mölle",
      "Solvikens badstrand är en härlig klippstrand vid Kullaberg. Det finns klippor, solgropar, toalett, lekutrustning och kiosk. För de små barnen finns en ouppvärmd utomhusbassäng.",
      "https://www.hoganas.se/besok--upplev/badplatser-och-strander/har-kan-du-bada.html"],
    ["badholmarna-bovallstrand", "På holmarna", "Kiosken",
      "Kiosken på Badholmarna är öppen när det är sommar och vackert väder. Här finns bl.a. godis, glass, kakor, kaffe, the, läsk & frukt.",
      "https://www.badholmarna.se/pa-holmarna/"],
    ["badholmarna-bovallstrand", "På holmarna", "Badholmen",
      "På västra sidan finns trampolin, badstegar och hopptorn.", "https://www.badholmarna.se/pa-holmarna/", "divingTower"],
    ["stromstads-kallbadhus", "Kallbadhus", "Vinterbad med bastu",
      "Uppehåll under juni-juli-augusti</p><p>Bastu med salta bad!", "https://stromstad-bad.se/kallbadhus", "sauna"],
    ["kusthotellet-styrso-havskuren", "Vanliga frågor", "Kan man besöka hotellet även utan att övernatta?",
      "Självklart! Du är välkommen oavsett om du önskar övernatta eller inte. Du är välkommen till vår restaurang och kan boka entré till Havskuren Spa.",
      "https://kusthotelletstyrso.se/fragor-och-svar/"],
    ["frost-spa-hundfjallet", "Frost Spa", "",
      "Här hittar du inom- och utomhuspool, bubbelpool, sauna och istapp. I vår bar serverar vi kylda drycker och lättare tilltugg."],
    ["brosarps-gastgifveri-spa", "Dagspa", "En oas mitt i Skånska Brösarp",
      "12.00 Dagens Husman i restaurangen på Gästgifveriet 13.00-16.00 Tillgång till SPA", undefined, "cafe", "h4"],
    ["hotell-hogland-wellness", "SPA PAKET", "VARDAGSMYS MED LUNCH", "Entré till Wellnessavdelningen</p><p>Lunch i Vitan"],
    ["hotel-strana-ocean-spa", "Upplev Strana Ocean Spa – på ditt sätt", "The Nordic Morning",
      "I vårt morgonpaket ingår tillgång till Strana Ocean Spa och en generös frukostbuffé i restaurangen."],
  ];
  for (const [id, title, heading, content, url, key = "cafe", tag = "h2"] of cases) {
    const header = heading ? "<" + tag + ">" + heading + "</" + tag + ">" : "";
    const html = official(url ?? venues.find(v => v.id === id).url, title, header + "<p>" + content + "</p>");
    const current = await readFilters(id, html);
    if(key==="cafe"&&["kusthotellet-styrso-havskuren","hotell-hogland-wellness","hotel-strana-ocean-spa","gyllene-hornet-pool"].includes(id)){
      // Exact former restaurant/package wording still does not establish
      // an ordinary on-site café. The dedicated current multi-source
      // scope tests preserve those historical package/restaurant notes
      // plus independent café proof without reintroducing a filter.
      assert.equal(current.amenities[key],undefined,id);
      assert.equal((await readFilters(id,html.replace(heading||title,"Övriga bad"))).amenities[key],undefined,id);
      assert.equal((await readFilters(id,html.replaceAll("<p>","<p hidden>"))).amenities[key],undefined,id);
      const stale=await readFilters(id,"<title>Unavailable</title>",current);
      assert.equal(stale.amenities[key],undefined,id);
      assert.deepEqual(stale.visit,current.visit,id);
      continue;
    }
    assert.equal(current.amenities[key]?.available, true, id);
    assert.equal(current.amenities[key].source.checkedAt, stamp, id);
    assert.equal((await readFilters(id, html.replace(heading || title, "Övriga bad"))).amenities[key], undefined, id);
    assert.equal((await readFilters(id, html.replaceAll("<p>", "<p hidden>"))).amenities[key], undefined, id);
    current.amenities[key].source.checkedAt = "2026-12-29T08:30:00Z";
    const stale = await readFilters(id, "<title>Unavailable</title>", current);
    assert.deepEqual(stale.amenities[key], current.amenities[key], id);
    assert.deepEqual(stale.visit, current.visit, id);
  }
});

test("Stockholm pool temperatures cite the individual pool inventory and preserve approximate values", () => {
  const id = "beckomberga-simhall";
  const url = "https://motionera.stockholm/trana-gymma-simma/" + id + "/";
  const item = { id, facilityId: id, url, name: "Beckomberga simhall", environment: "indoor" };
  const page = official(url, item.name, "<p>Simhallen är stängd för renovering.</p><h2>Fakta om anläggningen</h2><ul>" +
    "<li>25-metersbassäng. Djup 1,4-1,9 meter, temperatur 30 grader.</li>" +
    "<li>Terapibassäng (höj- och sänkbar) med vattentemperatur på 32-34 grader.</li>" +
    "<li hidden>Undervisningsbassäng, temperatur 28 grader.</li><li>Lekbassäng. Temperatur 70 grader.</li></ul>" +
    "<h2>Andra simhallar</h2><ul><li>Barnbassäng. Temperatur 31 grader.</li></ul>");
  const parse = html => parseSection(html, item, stamp).pools;
  const pools = parse(page);
  assert.deepEqual(pools.map(p => p.temperature), [[30, 30], [32, 34], undefined]);
  assert.deepEqual(pools[0].temperatureSource, { url, checkedAt: stamp });
  assert.deepEqual(pools[1].temperatureSource, pools[0].temperatureSource);
  assert.equal(pools[2].temperatureSource, undefined);
  const approx = parse(page.replace("temperatur 30", "temperatur cirka 30"))[0];
  assert.equal(approx.temperatureApproximate, 30);
  assert.equal(approx.temperature, undefined);
  assert.deepEqual(approx.temperatureSource, pools[0].temperatureSource);
  assert.equal(parse(page.replace(url, url + "other/"))[0].temperatureSource, undefined);
  assert.equal(parse(page.replace("32-34", "34-32"))[1].temperature, undefined);
});

test("Medley pool temperatures follow the named family-bath, open-swim and outdoor pages independently", async () => {
  const home = '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>';
  const hours = '<table><tbody><tr><td>Simhall</td>' + '<td class="closed">Stängt</td>'.repeat(7) + '</tr></tbody></table>';
  const venue = id => ({ id, name: id, url: "https://www.medley.se/" + id + "/", environment: "indoor" });
  const ping = venue("pingvinen");
  const url = ping.url + "bad/familjebad/";
  const facts = official(url, "Pingvinen", "<p>Simhallen består av en 50-meters bassäng.</p>" +
    "<p><strong>Temperatur i bassängerna</strong><br>50:an: 28 grader<br>Multi1: 32,5 grader</p>");
  const parse = html => parseMedley(ping, home, hours, html, today, stamp).sections[0].pools;
  const pools = parse(facts);
  assert.deepEqual(pools.map(p => p.temperature), [[28, 28], [32.5, 32.5]]);
  assert(pools.every(p => p.temperatureSource.url === url && p.temperatureSource.checkedAt === stamp));
  assert(!parse(facts.replace(url, ping.url)).some(p => p.temperatureSource));
  assert(!parse(facts.replace("<p><strong>", "<p hidden><strong>")).some(p => p.temperatureSource));
  const sol = venue("solskiftesbadet");
  const openUrl = sol.url + "oppet-bad/";
  const html = official(openUrl, "Öppet bad", "<p>Vattentemperaturen i bassängen på Solskiftesbadet är sköna 33 grader.</p>");
  const section = { pools: [], sources: {}, notices: [] };
  await collectMedleyOpenSwim(sol, section, undefined, async () => html, attempt, stamp);
  assert.deepEqual(section.pools[0].temperatureSource, { url: openUrl, checkedAt: stamp });
  const loga = venue("logarangsbadet");
  const outdoorUrl = loga.url + "utomhusbad/";
  const outdoor = official(outdoorUrl, "Utomhusbad", "<ul><li><p>26 grader varmt i poolerna</p></li></ul>");
  const read = (content, prior) => parseMedley(loga, home, hours, "", "2026-07-14", "2026-07-14T08:30:00Z", undefined, content, prior).sections[1];
  const outside = read(outdoor);
  assert.equal(outside.pools.length, 2);
  assert(outside.pools.every(p => p.temperature[0] === 26 && p.temperatureSource.url === outdoorUrl));
  assert.equal(read(outdoor.replace("26 grader", "25 grader")).pools[0].temperature[0], 25);
  assert(!read(outdoor.replace(outdoorUrl, loga.url)).pools.some(p => p.temperatureSource));
  outside.pools[0].temperatureSource.checkedAt = "2026-07-13T11:30:00Z";
  assert.deepEqual(read(undefined, outside).pools, outside.pools);
});

test("Reviewed pool-specific water records stay within the named basin, section and published units", async () => {
  const id = "allehallen";
  const url = "https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/badet.html";
  const html = official(url, "Badet", "<h2>Stora bassängen</h2><p>28 grader varm.</p>" +
    "<h2>Aktivitetsbassängen</h2><p>Bassängen är 1,3 meter djup och håller 30 grader.</p>" +
    "<h2>Plaskpoolen för barn</h2><p>34 grader varm.</p>" +
    "<h2>Undervisningsbassängen, höj- och sänkbar rehabbassäng</h2><p>33 grader varm.</p>");
  const outside = { id: "allehallen-utomhuspool", pools: [{ name: "Stora bassängen", length: 25 }] };
  const out = await collectVerifiedSwedishFilters({ id, sections: [outside, section(id)] }, undefined, stamp,
    async () => html, attempt, today);
  assert.equal(out.sections[0], outside);
  assert.deepEqual(out.sections[1].pools.map(p => p.temperature), [[28, 28], [30, 30], [34, 34], [33, 33]]);
  assert(out.sections[1].pools.every(p => p.temperatureSource.url === url));
  const missingHead = await readFilters(id, html.replace("Plaskpoolen för barn", "Bastu"));
  assert.equal(missingHead.pools[2].temperatureSource, undefined);
  const grums = official("https://www.grums.se/upplevagora/badochsporthall/oppettiderbad.5807.html", "Öppettider bad",
    "<h2>Simbassänger</h2><p>Stora simbassängen 25x8,5 m, 27,5°C-28°C</p><p>Lilla bassängen 10x5 m, 33°C-34°C</p>" +
    "<p>Trollbassängen 0-3 år med tre vattenhöjder: 20, 30 och 40 cm, 33°C</p>");
  const current = await readFilters("grums-bad-och-sport", grums);
  assert.deepEqual(current.pools.map(p => p.temperature), [[27.5, 28], [33, 34], [33, 33]]);
  assert(current.pools.every(p => p.temperatureSource.checkedAt === stamp));
  const reversed = await readFilters("grums-bad-och-sport", grums.replace("27,5°C-28", "28,5°C-28"));
  assert.equal(reversed.pools[0].temperatureSource, undefined);
  assert.equal(reversed.pools[1].temperatureSource.checkedAt, stamp);
});

test("Reviewed pool-specific water records preserve sibling checks, season ranges and conflicting claims", async () => {
  const id = "lundbybadet-mjolby-utomhus";
  const url = "https://www.mjolby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/lundbybadet/utomhusbad";
  const page = official(url, "Utomhusbad", "<p>Välkommen till vårt utomhusbad intill Svartån! Vattentemperaturen i bassängerna håller en behaglig temperatur på 24 grader.</p>");
  const prior = await readFilters(id, page);
  assert.equal(prior.pools.length, 4);
  for (const pool of prior.pools) {
    assert.equal(pool.temperatureSource.url, url);
    pool.temperatureSource.checkedAt = "2026-07-14T09:00:00Z";
  }
  const old = await collectVerifiedSwedishFilters({ id: "lundbybadet-mjolby", sections: [section(id)] },
    prior, stamp, async () => { throw Error("offline"); }, attempt, today);
  assert.deepEqual(old.sections[0].pools, prior.pools);
  const other = await collectVerifiedSwedishFilters({ id: "another-bath", sections: [section(id)] },
    undefined, stamp, async () => page, attempt, today);
  assert.equal(other.sections[0].pools[0].temperatureSource, undefined);
  const seasons = official("https://kusthotelletstyrso.se/havskuren-spa/", "Havskuren spa och pool",
    "<h2>Poolen</h2><p>Njut av utsikten i vår uppvärmda pool som håller 38 grader under vinterhalvåret och 28 grader under sommartid.</p>");
  const spa = await readFilters("kusthotellet-styrso-havskuren", seasons);
  assert.deepEqual(spa.pools[0].temperature, [28, 38]);
  assert.equal(spa.pools[1].temperatureSource, undefined);
  const orbaden = await readFilters("orbaden-spa", official("https://orbaden.se/spa/", "Spa",
    "<h2>Vanliga frågor</h2><p>Swimmingpool 27°C, mineralpool 37°C, utepooler 35°C.</p>"));
  assert.equal(orbaden.pools[0].temperatureSource.checkedAt, stamp);
  assert.equal(orbaden.pools[1].temperatureSource.checkedAt, stamp);
  assert.equal(orbaden.pools[2].temperatureSource, undefined);
});

test("Torsby municipal temperatures use labelled inventory rows even with a paragraph inside each table cell", async () => {
  for (const [id, title, labels] of [
    ["torsbybadet", "TorsbyBadet", [
      ["Bassäng 25 meter", "4 simbanor, startpallar", 29],
      ["Undervisningsbassäng", "Höj- och sänkbar botten", 33],
      ["Barnpool", "Plaskbassäng för de minsta", 33],
      ["Trivseldel", "Virvelkanal, sittbänk med champagnebubbel", 29],
    ]],
    ["sysslebacksbadet", "Sysslebäcksbadet", [
      ["Bassäng", "Ja, 20 x 8 m, 4 banor, startpallar", 29],
      ["Barnpool", "Ja, plaskbassäng för de minsta", 29],
      ["Relaxavdelning", "Ja, bubbelpool, TV, AUX-ljud", 37],
    ]],
  ]) {
    const url = venues.find(v => v.id === id).url;
    const rows = table("", [["I anläggningen", "Information", "Temperatur"], ...labels.toReversed()
      .map(([pool, description, temp]) => [pool, description, "<p>" + temp + " grader</p>"])]);
    const make = content => official(url, title, content);
    const current = await readFilters(id, make(rows));
    assert.deepEqual(current.pools.map(p => p.temperature[0]), labels.map(x => x[2]));
    assert(current.pools.every(p => p.temperatureSource.url === url));
    for (const malformed of [rows + rows, rows.replace("Temperatur", "Lufttemperatur"), rows.replaceAll("<p>", "<p hidden>")]) {
      assert(!(await readFilters(id, make(malformed))).pools.some(p => p.temperatureSource));
    }
  }
});

test("Medley Simstadion requires all named pools and the seawater temperature on the same operator page", () => {
  const venue = { id: "simstadion", name: "Simstadion", environment: "outdoor", url: "https://www.medley.se/simstadion/" };
  const home = '<script type="application/ld+json">{"geo":{"latitude":57,"longitude":12},"address":{"streetAddress":"Gatan 1"}}</script>';
  const url = venue.url + "bad/";
  const html = official(url, "Bad &amp; upplevelser i Varberg", "<article><p>På härliga Simstadion finns en stor motionsbassäng om 50-meter med 8 banor, " +
    "hoppbassäng med trampolin och svikter, undervisningsbassäng och plaskbassäng för de yngsta barnen. Vattnet är klorerat och tempererat havsvatten som håller 24-26°C.</p></article>");
  const parse = h => parseMedley(venue, home, "", h, today, stamp).sections[0].pools;
  const pools = parse(html);
  assert.equal(pools.length, 4);
  for (const p of pools) {
    assert.deepEqual(p.temperature, [24, 26]);
    assert.deepEqual(p.temperatureSource, { url, checkedAt: stamp });
  }
  for (const malformed of [html.replace("24-26", "26-24"), html.replace("undervisningsbassäng", "gym"),
    html.replace(url, venue.url), html.replace("<p>", "<p hidden>")]) {
    assert(!parse(malformed).some(p => p.temperatureSource));
  }
});

test("Free admission uses the complete scoped answer, including voluntary donations", async () => {
  for (const [id, name] of [["aronsbadet", "Aronsbadet"], ["ranepoolen", "Rånepoolen"]]) {
    const faq = '<main><h2>Svar på vanligt förekommande frågor om ' + name +
      '</h2><p>Är det gratis inträde?<br>Ja!</p><h2>Simskola</h2><p>Kurspris 700 kr</p></main>';
    const current = await readAdmission(id, faq);
    assert.deepEqual(current.admission[0].prices, ["Fri entré"]);
    assert.equal((await readAdmission(id, faq.replace("Ja!", "Nej!"))).admission, undefined);
    assert.equal((await readAdmission(id, faq.replace("Ja!", "Ja! För barn."))).admission, undefined);
    assert.equal((await readAdmission(id, faq.replace(name, "Ett annat bad"))).admission, undefined);
    assert.deepEqual((await readAdmission(id, "<main></main>", current)).admission, current.admission);
  }
  const note = "GLIF tar inte någon avgift för badningen men vi tar tacksamt emot om ni vill ge ett bidrag.";
  const free = '<main><h2>Utebad</h2><p>' + note + '</p><h2>Ishallen</h2><p>Medlemskap 800 kr</p></main>';
  const swim = (await readAdmission("glommerstrask-utebad", free)).admission[0];
  assert.deepEqual(swim.prices, ["Fri entré"]);
  assert.deepEqual(swim.terms, [note]);
  for (const id of ["himmelstalundsbadet", "inre-hamnens-bassangbad"]) {
    const html = '<main><h2>Öppettider</h2><ul><li>Badet är gratis.</li></ul></main>';
    assert.deepEqual((await readAdmission(id, html)).admission[0].prices, ["Fri entré"]);
    assert.equal((await readAdmission(id, html.replace("gratis", "gratis för barn"))).admission, undefined);
  }
});

test("Jokkmokk public admission includes the annual pass alongside the day ticket", async () => {
  const day = "Gratis inträde för barn - alla under 18 år. Bad för vuxen kostar 40 kr, betalas med swish på plats.";
  const annual = "Årskort för vuxen kan köpas för 800 kronor.";
  const html = "<main><h1>Välkommen till allmänna badet, Östra simhall</h1><p>" + day + "</p><p>" +
    annual + "</p><h2>Träning</h2><p>Träningskort för vuxen kan köpas för 2 000 kronor.</p></main>";
  const result = await readAdmission("ostra-simhall-jokkmokk", html);
  assert.deepEqual(result.admission[0].prices, [day, annual]);
  assert.equal((await readAdmission("ostra-simhall-jokkmokk", html.replace(annual, ""))).admission, undefined);
});

test("Separate spa bookings keep both sauna and jacuzzi evidence with the booking restriction", async () => {
  const id = "sikfors-utomhuspool";
  const url = "https://www.destinationsikfors.se/spa-i-pitea/";
  const html = official(url, "Spa och bastu vid Piteå älv", "<h2>Hela spahuset för er själv</h2>" +
    "<p>Ni bokar spahuset i ett pass på tre timmar för 4 000 kronor och det gäller sällskapet, inte personen. " +
    "I huset finns två jacuzzis, bastun och ett sällskapsutrymme där ni kan sitta ner.</p><h2>Stugor</h2>");
  const current = await readFilters(id, html);
  for (const key of ["hotTub", "sauna"]) {
    assert.deepEqual(current.amenities[key], { available: true, source: { url, checkedAt: stamp } });
    assert.equal((await readFilters(id, html.replace("jacuzzis", "rum"))).amenities[key], undefined);
    assert.equal((await readFilters(id, html.replace("<p>", "<p hidden>"))).amenities[key], undefined);
  }
  assert.equal(current.visit.notes.length, 1);
  assert.match(current.visit.notes[0], /bokas separat/u);
  const retry = await readFilters(id, "<main></main>", current);
  assert.deepEqual(retry.amenities, current.amenities);
  assert.deepEqual(retry.visit, current.visit);
  assert.deepEqual(retry.sources.visit, current.sources.visit);
  const hotel = "overkalix-camping-utebad";
  const hotelHtml = "<title>Grand Arctic Resort in Överkalix</title><main><h1>Grand Arctic Resort</h1>" +
    "<p>The indoor relaxation area has two saunas, an indoor jacuzzi and comfortable seating, and is complimentary for hotel guests.</p>" +
    "<p>The relax area is free for our hotel guests but can also be booked by non-guests.</p></main>";
  assert.equal((await readFilters(hotel, hotelHtml)).amenities.sauna.available, true);
  assert.equal((await readFilters(hotel, hotelHtml.replace("but can also", "but cannot"))).amenities.sauna, undefined);
});

test("On-site tubs require the pool listing and reject adjacent accommodation promotions", async () => {
  const id = "sonjas-camping-pool";
  const html = official("https://sonjascamping.se/", "Något för alla",
    '<div class="list_item"><a href="https://sonjascamping.se/bad/"><div class="list_right"><h4>Bada</h4>' +
    '<div>Poolområde med två pooler, varav en är en liten babypool + jacuzzi</div></div></a></div>');
  assert.equal((await readFilters(id, html)).amenities.hotTub.available, true);
  assert.equal((await readFilters(id, html.replace("/bad/", "/stugor/"))).amenities.hotTub, undefined);
  assert.equal((await readFilters(id, html.replace(" + jacuzzi", ""))).amenities.hotTub, undefined);
});

test("Färna spa suite closure applies only while the jacuzzi and renovation are both confirmed", async () => {
  const id = "farna-herrgard-spa";
  const closed = "OBS! Spasviten är fortfarande stängd på grund av renovering";
  const html = official("https://farnaherrgard.se/spa/spasviten/", "Spasviten", "<h4>" + closed + "</h4>" +
    "<p>Här väntar en jacuzzi, ångbastu, avkopplande relaxavdelning och en uppvärmd stenhäll.</p>");
  const current = await readFilters(id, html);
  assert.equal(current.amenities.hotTub.available, false);
  assert.equal(current.amenities.sauna, undefined);
  assert.match(current.visit.notes[0], /Spasviten med jacuzzi/u);
  const reopened = await readFilters(id, html.replace(closed, "Spasviten är öppen"), current);
  assert.equal(reopened.amenities.hotTub, undefined);
  assert.equal(reopened.visit, undefined);
  assert.equal((await readFilters(id, html.replace("jacuzzi", "pool"))).amenities.hotTub, undefined);
});

test("Outdoor swimming sauna rules keep the combined ticket condition and stay on the reviewed section", async () => {
  const id = "kopings-bad-och-sport-utebad";
  const url = "https://koping.se/kultur-fritid--natur/simma-och-bada/kopings-bad--sport/varje-dag-i-badhuset/utebadet-sommartid.html";
  const html = official(url, "Utebadet sommartid", "<h3>Välj att bada ute – eller både ute och inne</h3>" +
    "<p>Du väljer i kassan om du vill köpa biljett till utebadet eller både inne- och utebadet. Det är olika priser som gäller.</p>" +
    "<p>Väljer du att bada både inne och ute har ni tillgång till vanliga omklädningsrummen, bastu, skåp och rutschkana.</p>");
  const current = await readFilters(id, html);
  assert.equal(current.amenities.sauna.available, true);
  assert.match(current.visit.notes[0], /både inne och ute/u);
  assert.equal((await readFilters(id, html.replace("bastu,", ""))).amenities.sauna, undefined);
  assert.equal((await readFilters(id, html.replace("Utebadet sommartid", "Simhallen"))).amenities.sauna, undefined);
});

test("Temperature review skips contact-only sections and does not require an old pool inventory", async () => {
  const id = "larkans-familjebad";
  const prior = { id, contact: { phone: "0224-74 78 31" } };
  const contactOnly = { id, sections: [prior] };
  let requests = 0;
  const offline = async () => { requests++; throw Error("offline"); };
  const result = await collectVerifiedSwedishFilters(contactOnly, prior, stamp, offline, attempt, today);
  assert.deepEqual(result, contactOnly);
  assert.equal(requests, 0);
  const known = section(id);
  assert.ok(known.pools.length);
  const refreshed = await collectVerifiedSwedishFilters({ id, sections: [known] }, prior, stamp, offline, attempt, today);
  assert.deepEqual(refreshed.sections[0], known);
});

test("Krokom municipal day tickets include Alsen and Föllinge without the booklet charges", async () => {
  const members = "I Krokoms kommun finns det badhus i Krokom, Änge, Alsen och i Föllinge.";
  const html = '<main><h1>Allmänbad</h1><p>' + members + '</p><div id="svid12_76e697c618e55cadc6741197">' +
    '<h2>Vad kostar det att bada i våra badhus?</h2><ul><li>Barn och unga till och med 17 år 20 kronor</li>' +
    '<li>Vuxen 40 kronor</li><li>Pensionär 20 kronor</li></ul><h3>Rabatthäfte</h3><ul><li>Vuxen 400 kronor</li></ul></div></main>';
  for (const id of ["alsens-badhus", "follinge-badhus"]) {
    const current = await readAdmission(id, html);
    assert.deepEqual(current.admission[0].prices, ["Barn och unga till och med 17 år 20 kronor", "Vuxen 40 kronor", "Pensionär 20 kronor"]);
    assert.equal((await readAdmission(id, html.replace(members, "Krokom och Änge"))).admission, undefined);
  }
});

test("Day tickets and season passes are separated even when both use the same age labels", async () => {
  const html = '<main><div class="entry-content"><p>Säsongskort:</p><p>Vuxen (från 16 år) 350:-</p><p>Barn (3-15 år) 250:-</p>' +
    '<p>Dagkort:</p><p>Vuxen (från 16 år) 50:-</p><p>Barn (3-15 år) 40:-</p></div></main>';
  const id = "asenbadet-alvdalen";
  assert.deepEqual((await readAdmission(id, html)).admission[0].prices, ["Vuxen (från 16 år) 50:-", "Barn (3-15 år) 40:-"]);
  assert.equal((await readAdmission(id, html.replace("Dagkort:", "Klippkort:"))).admission, undefined);
});

test("Outside visitor prices and restrictions are kept together", async () => {
  const id = "clarion-sea-u-takpool";
  const price = "Pris: 125kr/person och timme (195kr för gäster utanför hotellet)";
  const html = "<main><h3>Pris och öppettider</h3><p>" + price + "</p></main>";
  assert.deepEqual((await readAdmission(id, html)).admission[0].prices, [price]);
  assert.equal((await readAdmission(id, html.replace("utanför hotellet", "på hotellet"))).admission, undefined);
  const spa = "blommenhof-skogens-ro";
  const day = '<div id="wsite-content"><div class="paragraph"><strong><font>Dagspa -2 timmar 395 SEK</font></strong>' +
    '<br>Entré till Skogens ro 2 timmar<br>*gäller ej lördagar</div></div>';
  assert.deepEqual((await readAdmission(spa, day)).admission[0].prices, ["Dagspa -2 timmar 395 SEK"]);
  assert.equal((await readAdmission(spa, day.replace("lördagar", "söndagar"))).admission, undefined);
});

test("Stockholm free entry rejects another bathing site with the same FAQ answer", async () => {
  const html = "<main><h1>Hägerstensbadet</h1><h2>Bra att veta</h2><ul><li>Det här badet har inte någon entréavgift.</li></ul></main>";
  assert.deepEqual((await readAdmission("hagerstensbadet", html)).admission[0].prices, ["Fri entré"]);
  assert.equal((await readAdmission("nytorpsbadet", html)).admission, undefined);
  assert.equal((await readAdmission("hagerstensbadet", html.replace("inte någon", "en"))).admission, undefined);
});

test("Local pool day tariffs keep dotted leaders out of prices and identify each pass", async () => {
  const id = "kosta-bad-och-camping";
  const rows = ["Bad - dag - Vuxen . . . . . 100:-", "Bad - dag - Barn . . . . . . 50:-", "- Barn 0-4 år gratis",
    "Bad - 10-kort . . . . . . . . . 600:-", "Personligt säsongskort . 750:-", "Familjekort Säsongskort 1600:-"];
  const html = "<h2>POOLEN</h2>" + rows.map(row => "<p>" + row + "</p>").join("") + "<h2>Golf</h2><p>Bad - dag - Barn 80:-</p>";
  const result = await readAdmission(id, html);
  assert.deepEqual(result.admission[0].prices, ["Bad - dag - Vuxen 100:-", "Bad - dag - Barn 50:-", "Barn 0-4 år gratis",
    "Bad - 10-kort 600:-", "Personligt säsongskort 750:-", "Familjekort Säsongskort 1600:-"]);
  assert.equal((await readAdmission(id, html.replace("0-4 år", "0-8 år"))).admission, undefined);
});

test("Day spa and separate guest tariffs preserve the price for non-guests", async () => {
  const id = "naas-fabriker-badhuset";
  const html = "<h2>Öppettider & bokning</h2><p>PRIS HOTELLGÄSTER<br>Vuxen 245:-<br>Barn 95:-</p>" +
    "<p>PRIS DROP IN<br>Vuxen 345:-<br>Barn 95:-</p><h2>Badhusritual</h2><p>Pris: 250 kr</p>";
  assert.deepEqual((await readAdmission(id, html)).admission[0].prices, ["PRIS HOTELLGÄSTER Vuxen 245:- Barn 95:-", "PRIS DROP IN Vuxen 345:- Barn 95:-"]);
  assert.equal((await readAdmission(id, html.replace("DROP IN", "SPA"))).admission, undefined);
});

test("Long admission paragraphs keep the qualifying terms alongside non-member prices", async () => {
  const id = "kvarnparksbadet";
  const conditions = "För att kunna göra detta avdrag måste betalning ske på badet där samtidigt kvitto ska visas upp.";
  const trial = "Provbad: 100kr. Besökande som ej är medlem på badet kan lösa provbadsbiljett. " +
    "Dessa kostar 100kr/person, denna avgift kan dras av vid tecknande av sommarkort (gäller 1 kvitto om max 500kr för sommarkort familj och 200kr för sommarkort enskild).";
  const guest = "Gästbiljett: 90kr. Innehavare sommarkort kan ta med en gäst som då löser gästbiljett för 90kr.";
  const html = "<h1>Bli medlem!</h1><p><strong>Provbad</strong><br>" + trial + " " + conditions + "</p>" +
    "<p><strong>Gästbiljett</strong><br>" + guest + "</p>";
  const current = (await readAdmission(id, html)).admission[0];
  assert.deepEqual(current.prices, [trial, guest]);
  assert.deepEqual(current.terms, [conditions]);
  assert.equal((await readAdmission(id, html.replace(conditions, ""))).admission, undefined);
});

test("Reviewed admission tariffs classify the booking currency and preserve a previous terms-only snapshot", async () => {
  const id = "the-wellbox-linkoping";
  const rule = admissions[id][0];
  const html = '<h1>Spaentré förmiddag ons-fre</h1><div class="text-gray-500 flex-1">From SEK 245.00</div>';
  assert.deepEqual((await readAdmission(id, html)).admission[0].prices, ["Från 245,00 SEK"]);
  assert.deepEqual((await readAdmission(id, html.replace("From ", ""))).admission[0].prices, ["Pris 245,00 SEK"]);
  assert.equal((await readAdmission(id, html.replace("SEK", "EUR"))).admission, undefined);
  assert.equal((await readAdmission(id, html.replace("förmiddag", "eftermiddag"))).admission, undefined);
  const old = { id, admission: [{ title: rule.title, url: rule.url, prices: [], terms: ["From SEK 239.00"],
    checkedAt: "2026-12-29T11:00:00Z" }] };
  assert.deepEqual((await readAdmission(id, "", old)).admission, old.admission);
  const current = await readAdmission(id, html, old);
  assert.deepEqual(current.admission[0].terms, []);
  assert.equal(current.admission[0].checkedAt, stamp);
});

test("Reviewed admission tariffs bind timed child and adult charges to the exact table header", async () => {
  const id = "storhogna-pool";
  const rows = ["10.00-12.00 229 kr 179 kr", "12.00-14.00 229 kr 179 kr", "14.00-16.00 279 kr 229 kr",
    "16.00-18.00 279 kr 229 kr", "18.00-20.00 279 kr –"];
  const html = '<main><div class="media-and-text__text"><p><strong>Tid Pris vuxen Pris barn 4-12 år</strong><br>' +
    rows.join("<br>") + '</p></div></main>';
  const source = (await readAdmission(id, html)).admission[0];
  assert.equal(source.prices[0], "10.00-12.00 – Vuxen 229 kr, barn 4–12 år 179 kr");
  assert.equal(source.prices.at(-1), "18.00-20.00 – Vuxen 279 kr, barn 4–12 år –");
  assert.equal((await readAdmission(id, html.replace("4-12 år", "6-15 år"))).admission, undefined);
  assert.equal((await readAdmission(id, html.replace(rows[3], ""))).admission, undefined);
});

test("Reviewed admission tariffs retain each meal, day range and starting price on its own offer", async () => {
  const id = "haga-slott-spa";
  const html = '<div data-id="0ee053d"><p>Spapaket:<br>Dagspa och lunch 650,-/p (måndag-torsdag)<br>' +
    'Dagspa och 3-rätters middag 1090,-/p (vardagar)<br>Dagspa och 4-rätters middag 1200,-/p (utvalda lördagar)<br>' +
    'Dagspa och eftermiddagsbjudning 625,-/p (utvalda lördagar)</p></div>';
  const source = (await readAdmission(id, html)).admission[0];
  assert.equal(source.prices[0], "Dagspa och lunch 650 kr/p (måndag-torsdag)");
  assert.equal(source.prices.length, 4);
  const spa = '<div class="working-hours__entry entry"><h3>DAGSPA ENTRÉAVGIFT</h3>' +
    '<p>Från 595 SEK per person / session<br>Tillgängligt Söndag-Torsdag.</p></div>';
  const source2 = (await readAdmission("riverton-serenity-spa", spa, undefined, 1)).admission[0];
  assert.deepEqual(source2.prices, ["Från 595 SEK per person / session"]);
  assert.deepEqual(source2.terms, ["Tillgängligt Söndag-Torsdag."]);
});

test("Seasonal public swim rates separate the summer and winter sections of a shared price page", async () => {
  const id = "vallabadet";
  const list = (heading, price) => "<h3>" + heading + "</h3><ul>" +
    "<li>Barn 0–1 år: gratis</li><li>Barn och ungdom 2–17 år: 45 kronor</li>" +
    "<li>Vuxen från 18 år: " + price + " kronor</li><li>Minigrupp, 1 vuxen och 2 barn/ungdomar: 110 kronor</li>" +
    "<li>Grupp, 2 vuxna och 2 barn/ungdomar: 175 kronor</li><li>Extra barn/ungdom (max 3 extra per grupp): 30 kronor</li></ul>";
  const outside = list("Entrépris bad utomhus, juni-augusti", 80);
  const inside = list("Entrépris bad inomhus, september-maj", 65);
  const html = "<main>" + outside + inside + "</main>";
  assert.equal((await readAdmission(id, html)).admission[0].prices[2], "Vuxen från 18 år: 65 kronor");
  assert.equal((await readAdmission(id, html, undefined, 1)).admission[0].prices[2], "Vuxen från 18 år: 80 kronor");
  assert.equal((await readAdmission(id, outside)).admission, undefined);
});

test("On-site visitor fee lists distinguish pool entry from sunbeds and cabin rental", async () => {
  const id = "solviken-gamleby";
  const lines = ["Entré 95 kr/person", "2-dagarsentré 145 kr/person", "10-kort 800 kr", "Solsäng 35 kr/st", "Barn under 90 cm Gratis"];
  const html = '<div class="price-list">' + lines.map(line => '<div class="price-row">' + line + '</div>').join("") + '</div>';
  assert.deepEqual((await readAdmission(id, html)).admission[0].prices, lines.filter((_, n) => n !== 3));
  assert.equal((await readAdmission(id, html.replace("2-dagarsentré", "Stuga"))).admission, undefined);
});

test("Day admission conditions stay next to the relevant child or adult price", async () => {
  const id = "sannabadet";
  const rows = ["Barn 0-2 år: 25 kr", "Barn 2-18 år: 45 kr", "(från den dagen dom fyller 2 år till dagen innan dom fyller 18 år)",
    "Vuxen 18 år-uppåt: 70 kr", "Vuxen med Delfinenbandet 80 kr", "(Obligatoriskt vid bad med barn under 12 år)", "Pensionär: 50 kr"];
  const html = "<h3>Entré</h3>" + rows.map(row => "<p>" + row + "</p>").join("") + "<h3>Säsongskort</h3><p>Pensionär: 500 kr</p>";
  const current = await readAdmission(id, html);
  assert.equal(current.admission[0].prices[1], rows[1] + " " + rows[2]);
  assert.equal(current.admission[0].prices[3], rows[4] + " " + rows[5]);
  assert.equal(current.admission[0].prices.length, 5);
  assert.equal((await readAdmission(id, html.replace(rows[5], ""))).admission, undefined);
});

test("Municipal accessibility adaptations keep the ramp and entry toilet distinct from access to the water", async () => {
  const venue = venues.find(v => v.id === "mullsjo-simhall");
  const url = venue.visitPages.find(p => p.title === "Tillgänglig toalett vid entrén").url;
  const html = official(url, "Snart öppnar simhallen i Mullsjö igen!",
    '<p class="env-text-caption-01">I entrén finns nu även bland annat en tillgänglighetsanpassad toalett.</p>') + '<h1>Kontakt</h1>';
  assert.equal((await readFilters(venue.id, html)).amenities.accessible.available, true);
  assert.equal((await readFilters(venue.id, html.replace("i Mullsjö", "i en annan ort"))).amenities.accessible, undefined);
  const seaside = "varbergs-kallbadhus";
  const pier = official("https://varbergsfastighets.se/fastigheter/fastighetsbestand/kallbadhuset", "Kallbadhuset",
    "<h2>Fakta</h2><p>Tillgänglighet</p><p>Anpassade parkeringsplatser vid Tullhusets baksida, ramp till brygga samt HWC.</p>");
  assert.equal((await readFilters(seaside, pier)).amenities.accessible.available, true);
  assert.equal((await readFilters(seaside, pier.replace("ramp till brygga", "trappa"))).amenities.accessible, undefined);
  const id = "stodehuset-utebad";
  const site = official("https://sundsvall.se/kommun/uppleva-och-gora/idrott-motion-och-friluftsliv/bad/badstrander", "Badstränder",
    "<h2>Vången, Stöde</h2><p>Vången i Stöde ligger centralt. Intill badet ligger Stödehuset med bland annat tempererad utebassäng, kiosk, tennisbanor och Stöde camping.</p>");
  assert.equal((await readFilters(id, site)).amenities.cafe.available, true);
  assert.equal((await readFilters(id, site.replace("Vången, Stöde", "Annan strand"))).amenities.cafe, undefined);
});

test("On-site accessibility guides retain the limits of shared visitor equipment", async () => {
  const id = "parkenbadet";
  const html = "<p>Vad ingår i en dagsentré? Hos oss ingår allt i entrén – Djurparken, fria åk i Tivolit, Parkenbadet och konserter!</p>" +
    "<p>Är Parken Zoo handikappvänligt? Det finns några backar. Handikappanpassade toaletter finns vid alla ställen där vi har toaletter.</p>" +
    "<p>Kan man låna rullstol? Vi erbjuder ett begränsat antal transportrullstolar som våra gäster kan låna utan extra kostnad över dagen. Rullstolarna lämnas ut hos Gästservice.</p>";
  async function check(body) {
    const current = section(id);
    await refreshReviewedAccessibility([{ name: "Parkenbadet", sections: [current] }], accessibility, new Map(), async () => body, attempt, stamp);
    return current;
  }
  const current = await check(html);
  assert.equal(current.amenities.accessible.available, true);
  assert.match(current.visit.notes[0], /Bassänglift är inte bekräftad/u);
  assert.equal((await check(html.replace("Parkenbadet och konserter", "Tivolit"))).amenities.accessible, undefined);
});

test("Solviken dimensions stay with the roofed leisure pool and retain their own check time", async () => {
  const id = "solviken-gamleby";
  const url = "https://www.campa.se/kustcamp-gamleby/solviken/";
  const tile = '<div class="fl-rich-text"><h2>25 × 10 m</h2> <p>pool, 1,40 m djup</p></div>';
  const html = '<link rel="canonical" href="' + url + '"><main><h1>Solviken - charterkänsla i småland</h1>' +
    '<p>28 grader i vattnet, palmer, solstolar och Sveriges största öppningsbara pooltak.</p>' + tile +
    '<div class="fl-rich-text"><h2>0,40 m</h2> <p>grund barndel</p></div></main>';
  const current = await readFilters(id, html);
  const [pool] = current.pools;
  assert.equal(pool.length, 25);
  assert.equal(pool.width, 10);
  assert.equal(pool.kind, "leisure");
  assert.deepEqual(current.sources.poolMeasurements, { url, checkedAt: stamp });
  const old = "2026-12-27T18:00:00.000Z";
  current.sources.poolMeasurements.checkedAt = old;
  const updated = await readFilters(id, html.replace(tile, tile + tile), current);
  assert.equal(updated.sources.poolMeasurements.checkedAt, old);
  assert.equal(updated.pools[0].length, 25);
  assert.equal(updated.pools[0].temperatureSource.checkedAt, stamp);
  assert.equal((await readFilters(id, html.replace("pool, 1,40", "strand, 1,40"))).pools[0].length, undefined);
});

test("Österås measurements describe the separate summer pool, leaving the year-round terrace pool alone", async () => {
  const id = "osterasbadet-utebadet";
  const url = "https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/familjebadet";
  const html = '<link rel="canonical" href="' + url + '"><main><h1>Familjebadet</h1>' +
    '<h2>Uteterass med varmpool</h2><p>På uteterassen i anslutning till Familjebadet hittar du en varmpool på 37 grader som är öppen året runt.</p>' +
    '<h2>Sommarpool</h2><p>Under sommarsäsongen har vi en svalkande utomhuspool öppen, med splashlek för de yngre.</p>' +
    '<p>Mått: 9 × 16,5 meter</p></main>';
  const current = await readFilters(id, html);
  const [warm, summer] = current.pools;
  assert.equal(warm.length, undefined);
  assert.deepEqual(warm.temperature, [37, 37]);
  assert.deepEqual(summer, { name: "Sommarpool (säsongsöppen)", kind: "leisure", length: 16.5, width: 9 });
  assert.deepEqual(current.sources.poolMeasurements, { url, checkedAt: stamp });
  const moved = html.replace("<p>Mått:", "<h2>Annan bassäng</h2><p>Mått:");
  assert.equal((await readFilters(id, moved)).pools.length, 1);
  assert.deepEqual((await readFilters(id, moved, current)).pools[1], summer);
});

test("Municipal inventory panels distinguish the outdoor ramp from a mobile lift in the indoor pool", async () => {
  const fixtures = [
    ["bralandabadet", "Brålandabadet", "Skolgatan 1", "18 december 2026", {
      "Rullstolstoalett (RWC)": "Fri dörrbredd: 90 cm Armstöd: vänster och höger sida",
      "Bassäng": "Trappa för att komma i och ur bassäng: ja Personlyft: saknas",
    }],
    ["lundbybadet-utomhus", "Lundby utomhusbad", "Lantmannagatan 5", "12 oktober 2021", {
      "Bassängrum/Bassäng": "Högsta vattendjup: 190 cm Lägsta vattendjup: 120 cm",
      "Bassängrum/Ramp": "Förankring: permanent Bredd: 88 cm En ledstång vänster sida En ledstång höger sida",
      "Bassängrum/Personlyft": "Typ av personlyft: saknas",
      "Bassängrum - Barn/Personlyft": "Typ av personlyft: saknas",
    }],
  ];
  const html = '<script type="module" src="/assets/app.js"></script><div id="root"></div>';
  for (const [id, name, address, published, panels] of fixtures) {
    const rule = accessibility[id];
    const identity = tdAccessibilitySource(rule.url, html, (_, site) => site);
    assert.deepEqual([identity.name, identity.address, identity.published], [name, address, published]);
    const read = async (texts, prior) => {
      const current = section(id), neighbour = section("lundbybadet");
      const get = async (_url, _html, paths) => paths.map(path => texts[path.join("/")]);
      await refreshReviewedAccessibility([{ name, sections: [current, neighbour] }], { [id]: rule },
        new Map([[id, prior]]), async () => html, attempt, stamp, get);
      assert.equal(neighbour.amenities.accessible, undefined);
      return current;
    };
    const accepted = await read(panels);
    assert.deepEqual(accepted.amenities.accessible, { available: true, source: { url: rule.url, checkedAt: stamp } });
    assert(accepted.visit.notes.includes("Tillgänglighet – " + rule.summary));
    const changed = Object.fromEntries(Object.entries(panels).map(([k, v]) => [k, v.replace("saknas", "mobil")]));
    assert.equal((await read(changed)).amenities.accessible, undefined);
    const old = "2026-12-29T05:30:00Z";
    accepted.amenities.accessible.source.checkedAt = old;
    assert.equal((await read(undefined, accepted)).amenities.accessible.source.checkedAt, old);
  }
});

test("Rödeby outdoor café requires both the summer pool and café in the same venue description", async () => {
  const id = "rodeby-utebad";
  const html = official("https://www.visitkarlskrona.se/sv/rodeby-simhall", "Rödeby Simhall",
    '<div class="col-12 mb-4">Det finns både tempererat utebad under sommaren och simhall. Övriga faciliteter är, gym, bordtennis, café, idrottshall, motionsspår, tennisbanor och grusplan.</div>');
  assert.equal((await readFilters(id, html)).amenities.cafe?.available, true);
  assert.equal((await readFilters(id, html.replace("utebad", "bad"))).amenities.cafe, undefined);
  assert.equal((await readFilters(id, html.replace("café", "gym"))).amenities.cafe, undefined);
});

test("Named Swedish visitor conditions stay on the reviewed section and preserve the original source during outages", async () => {
  const cases = [
    ["sannabadet", "Entré", "",
      "https://sannabadet.se/priser",
      "<p>Betalning sker via kort eller Swish, ej kontant.</p>", "h3"],
    ["skogas-simhall", "Södertörns Simsällskap", "Skogåshallen",
      "https://www.sodertornsim.se/start/?ID=495740",
      "<p>Simhallen har en 25-metersbassäng med fyra banor och en vattentemperatur på cirka 28 grader. Under öppettiderna finns det alltid banor avsatta för motionssim, och på helgerna och onsdag kväll är bassängen öppen även för lek och familjebad.</p>"],
    ["skogs-simhall", "Skogs simhall", "",
      "https://www.kramfors.se/se--gora/idrott-och-motion/sim--och-idrottshallar/skogs-simhall.html",
      "<p>Simhallen i skog drivs av Skogs IF, för ändringar i öppettider och kursverksamhet besök deras facebook sida Skogs IF Länk till annan webbplats, öppnas i nytt fönster.</p>"],
    ["forshedabadet", "FORSHEDABADET", "Inför ditt besök",
      "https://forshedabadet.se/badet/",
      "<ul><li>Minst en bana är alltid öppen för motionssim.</li></ul>", "h3"],
    ["varnamobadet", "FAQ", "Finns det parkeringsmöjligheter vid anläggningen?",
      "https://varnamobadet.se/faq/",
      "<p>Ja, gratis parkering finns vid sjukhusets norra och södra entréer. Har du möjlighet så ta gärna cykeln till oss. Bra för både hälsa och miljö.</p>"],
    ["djupadalsbadet-utomhus", "Vanliga frågor", "",
      "https://www.djupadalsbadet.se/bra-att-veta/vanliga-fragor.html",
      "<p>När du besöker oss på Djupadalsbadet får du ett armband med ett chip som används för att låsa ditt skåp. Armbandet fungerar även som passerkort för att komma in i de delar av anläggningen som du har betalat entré till.</p>"],
    ["gislebadet", "Simhall, Gislebadet", "Att tänka på inför besöket i simhallen",
      "https://www.gislaved.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-badhus/simhall-gislebadet",
      "<p>Det finns låsbara skåp i omklädningsrummen, hänglås finns att köpa i kassan.</p>"],
    ["horsjobadet", "Utomhusbad, Hörsjöbadet", "Att tänka på inför besöket",
      "https://www.gislaved.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-badhus/utomhusbad-horsjobadet",
      "<p>Barn under 10 år och barn som inte är simkunniga, måste ha en badande vuxen i sällskap.</p>"],
    ["jarpens-badhus", "Järpens badhus", "",
      "https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/jarpens-badhus",
      "<p>Icke simkunniga barn och ungdomar ska alltid vistas i målsmans sällskap.</p>"],
    ["kopings-bad-och-sport-utebad", "Utebadet sommartid", "",
      "https://koping.se/kultur-fritid--natur/simma-och-bada/kopings-bad--sport/varje-dag-i-badhuset/utebadet-sommartid.html",
      "<ul><li>Max tre barn under 12 år (eller icke-simkunniga) per vuxen.</li></ul>"],
    ["kristinehamn-arena", "Bra att veta!", "",
      "https://kristinehamnarena.se/bad/",
      "<p>För att låsa våra omklädningsskåp behöver du ha med dig ett eget hänglås. Hänglås finns att köpa i receptionen.</p>"],
    ["ockelbo-simhall", "Ockelbo simhall", "Trivselregler",
      "https://ockelbo.se/kultur--fritid/ockelbo-simhall",
      "<p>Barn under 12 år får bara besöka simhallen i vuxet sällskap. Ha uppsikt och var med i vattnet om barnen inte är simkunniga.</p>"],
    ["sorredsbadet", "Sörredsbadet – vår simhall", "Allmänna",
      "https://www.slsgoteborg.se/sorredsbadet/",
      "<p>Du behöver ett hänglås till ditt skåp. Lås finns att köpa hos badvärden.</p>"],
    ["storhogna-pool", "Spa & Pool", "Ordinarie öppettider",
      "https://storhogna.se/att-gora/spa-och-pool/",
      "<p>Alla dagar 10.00-20.00 (externa gäster)</p><p>Barn under 12 år får vara i poolområdet 09.00-18.00 alla dagar (i målsmans sällskap)</p>"],
    ["storumans-simhall", "Simhallen i Storuman", "Bada utan vuxen",
      "https://www.storuman.se/kommun/kultur-fritid/idrott-friluftsliv-och-motion/simhallen-i-storuman/",
      "<p>För att få bada utan förälder eller annan ansvarig vuxen måste du kunna simma 25 meter bröstsim och visa att du är vattenvan på djupt vatten. Detta ska du kunna visa för badpersonalen.</p>"],
    ["storviksbadet", "Storviksbadet", "Viktigt att veta när du badar med barn",
      "https://sandviken.se/kulturochfritid/idrotttraningochbad/storviksbadet.17123.html",
      "<p>Barn under 12 år måste ha sällskap av simkunnig vuxen (minst 18 år)</p><p>Icke simkunniga – oavsett ålder – måste ha sällskap i vattnet av simkunnig vuxen</p><p>Simkunnig = kunna simma 200 meter bröstsim på djupt vatten</p>"],
    ["toreboda-simhall", "Om simhallen", "Utrustning",
      "https://toreboda.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bada-i-toreboda-kommun/simhallen/om-simhallen",
      "<p>I simhallen finns simdynor, armkuddar och flytleksaker att låna utan kostnad.</p>"],
    ["halledals-sport-och-simhall", "Hälledals sport- och simhall", "Barn och ungdomar utan sällskap av vuxen",
      "https://harnosand.se/kultur--fritid/sport-fritid--friluftsliv/simhallar-och-badplatser/halledals-sport--och-simhall.html",
      "<p>Barn och ungdomar som besöker Simhallen Hälledal utan sällskap av vuxen, ska ha fyllt sju år och kunna simma 200 meter bröstsim.</p>"],
    ["heby-arena", "Heby Arena", "Inför besöket",
      "https://www.heby.se/kultur-och-fritid/idrott-motion-och-lek/heby-arena",
      "<p>För värdesaker ansvaras ej, hänglås finns att köpa i kassan.</p>"],
  ];
  for (const [id, title, heading, canonical, body, titleTag = "h1"] of cases) {
    const html = '<link rel="canonical" href="' + canonical + '"><main><' + titleTag + '>' + title + '</' + titleTag + '>' +
      (heading ? "<h2>" + heading + "</h2>" : "") + body + "</main>";
    const current = await readFilters(id, html);
    assert.ok(current.visit?.notes.length, id);
    assert.ok(current.visit.links.some(link => link.url === current.sources.visit.url), id);
    assert.equal(current.sources.visit.checkedAt, stamp, id);
    assert.equal((await readFilters(id, html.replace(title, "Annan anläggning"))).visit, undefined, id);
    assert.equal((await readFilters(id, html.replace(body, "<div hidden>" + body + "</div>"))).visit, undefined, id);
    current.sources.visit.checkedAt = "2026-12-29T10:00:00Z";
    const outage = await readFilters(id, "<title>Otillgänglig</title>", current);
    assert.deepEqual(outage.sources.visit, current.sources.visit, id);
    assert.deepEqual(outage.visit, current.visit, id);
  }
});

test("Reviewed extra Swedish water sources preserve approximation, pool identity and lower bounds", async () => {
  const cases = [
    ["larslunda-simhall", {"Stora bassängen": [28, 28], "Undervisningsbassängen": [28, 35], "Varmvattenbassängen": [28, 35]},
      "<link rel=\"canonical\" href=\"https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall/bassanger-i-larslunda-simhall\"><main><h1>Bassänger i Larslunda simhall</h1><div class=\"readings\"><h2>Stora bassängen</h2><p>Temperatur: 28 grader</p><h2>Undervisningsbassängen</h2><p>Temperatur: Mellan 28–35 grader beroende på aktivitet</p><h2>Varmvattenbassängen</h2><p>Temperatur: Mellan 28–35 grader beroende på aktivitet.</p></div></main>"],
    ["garden-spa-ronneby-brunn", {"Varmvattenbassäng": [34, 34]},
      "<link rel=\"canonical\" href=\"https://ronnebybrunn.se/garden-spa/spa-2/entre-oppettider/\"><main><h1>Entré & Öppettider</h1><h2>Relaterad information</h2><div class=\"readings\"><p>I entréavgiften ingår att utnyttja vår varmvattenbassäng (34 grader), ångbastu, torrbastu och bubbelbad inomhus och varma badtunnor utomhus i vår SPA-trädgård.</p></div></main>"],
    ["alundabadet", {"Stora bassängen": [24, 27], "Mellanbassängen": [24, 27], "Plaskbassängen": [24, 27]},
      "<link rel=\"canonical\" href=\"https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/alundabadet/\"><main><h1>Alundabadet</h1><div class=\"readings\"><p>Ett utomhusbad med tre bassänger och två vattenrutschkanor. Uppvärmda bassänger från 24-27 grader, med solens hjälp stiger temperaturen ytterligare</p></div></main>"],
    ["vattenhuset-bergshamra", {"Varmvattenbassäng": 32},
      "<link rel=\"canonical\" href=\"https://vattenhuset.com/vara-anlaggningar\"><main><h1>Våra anläggningar</h1><div class=\"readings\"><p>Våra anläggningar har alla en härlig varmvattenbassäng med minst 32 grader.</p><a href=\"/vara-anlaggningar/solnabergshamra\">Solna/Bergshamra</a></div></main>"],
    ["falsterbo-utomhuspool", {"25-metersbassängen": [27, 28]},
      "<link rel=\"canonical\" href=\"https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/falsterbo-utomhuspool\"><main><h1>Falsterbo utomhuspool</h1><div class=\"readings\"><p>Falsterbo utomhuspool är en 25-metersbassäng utomhus med cirka 27–28 grader i vattnet.</p></div></main>"],
    ["stuguns-inomhusbad", {"Bassäng": [25, 27]},
      "<link rel=\"canonical\" href=\"https://www.ragunda.se/upplevaochgora/badplatserochinomhusbad.1371.html\"><main><h1>Badplatser och inomhusbad</h1><h2>Inomhusbadet i Stugun</h2><div class=\"readings\"><p>Badtemperaturen ligger kring 25-27 grader.</p></div></main>"],
    ["varvets-bad-ellos", {"Simbassäng": [29, 30]},
      "<link rel=\"canonical\" href=\"https://hotellvarvet.se/bad\"><main><h1>Bad & Wellness</h1><h2>Information & Trivselregler</h2><div class=\"readings\"><p>OBS! Vår simbassäng håller cirka 29–30 grader vilket kan upplevas som lite svalt för de minsta barnen.</p></div></main>"],
    ["first-camp-sommarvik-utomhusbad", {"Infinitypoolen": [20, 25], "Utomhuspoolen": [20, 25], "Barnpoolen": [20, 25]},
      "<link rel=\"canonical\" href=\"https://firstcamp.se/destinationer/sommarvik-arjang/pool\"><main><h1>Poolområde med sjöutsikt på Sommarvik - Årjäng</h1><div class=\"readings\"><p>På Sommarvik – Årjäng finns tre olika pooler. Alla poolerna värms upp med solenergi och håller en temperatur på ungefär 20–25 grader.</p></div></main>"],
    ["utebadet-kungalv", {"50-metersbassäng": [22, 24], "Rund lekbassäng": [22, 24]},
      "<link rel=\"canonical\" href=\"https://www.kungalv.se/kultur--fritid/bada/utebadet/\"><main><title>Utebadet i Kungälv - kungalv.se</title><h1>Utebadet i Kungälv</h1><h2>På Utebadet finns:</h2><div class=\"readings\"><p>50-metersbassäng med 8 banor. Bassängerna är uppvärmda och håller en temperarur på cirka 22-24 grader.</p></div></main>"],
    ["asele-simhall", {"Stora bassängen": [28, 28], "Undervisningsbassängen": [28, 28]},
      "<link rel=\"canonical\" href=\"https://www.asele.se/fritid-turism-och-kultur/idrott-och-motion/simhall/\"><main><h1>Simhall</h1><div class=\"readings\"><p>Stora bassängen: 25x8,5 meter, 4 st. simbanor. Vattendjup 1,1-1,6-3,4 meter. Vattentemperatur +28 C.</p><p>Undervisningsbassängen: 8,5x5,0 meter. Vattendjup 0,7-0,9 meter. Vattentemperatur +28 C.</p></div></main>"],
    ["astad-vingard-sinnenas-spa", {"Uppvärmd utomhuspool": [39, 39]},
      "<link rel=\"canonical\" href=\"https://astadvingard.se/sinnenas-spa/\"><main><h1>Mata dina sinnen</h1><h2>VARMA OCH KALLA BAD</h2><div class=\"readings\"><p>På Sinnenas Spa finns varma och kalla utomhusbad där du kan värma dig i utomhuspoolens 39°C året om.</p></div></main>"],
    ["bassangen-pa-hedens-by", {"Varmvattenbassäng": [32, 34]},
      "<link rel=\"canonical\" href=\"https://www.ockero.se/fritid-och-kultur/idrott-motion-och-friluftsliv/idrottsanlaggningar/bassangen-pa-hedens-by\"><main><h1>Bassängen på Hedens by</h1><h2>Simhall eller badhus?</h2><div class=\"readings\"><p>Bassängen på Hedens by är en varmvattenbassäng. Bassängens mått: 6 m x 12 m Bassängens djup: 1,20 m till 1,50 m Temperatur: varierar mellan 32 - 34 C</p></div></main>"],
    ["dalecarlia-spa", {"Inomhuspool för simning": 28},
      "<link rel=\"canonical\" href=\"https://www.dalecarlia.se/faq/\"><main><h1>Vanliga Frågor & Svar&#8203;</h1><h2>Spa & Relax</h2><div class=\"readings\"><ul><li>Inomhuspool: ca 28°C</li><li>Varma utomhuspooler: ca 36–38°C</li></ul></div></main>"],
    ["gimo-simhall", {"Stora bassängen": 28},
      "<link rel=\"canonical\" href=\"https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/gimo-simhall-fakta/\"><main><h1>Gimo Simhall Fakta</h1><div class=\"readings\"><p><strong>Stora bassängen/6 banor</strong></p><table class=\"table-default\"><tr><td>Mått 12,5x25m Djup 1,25-3,6m Temperatur ca 28 grader Placering Markplan</td></tr></table></div></main>"],
    ["haggardsbadet", {"Varmvattenbassäng": [34, 34]},
      "<link rel=\"canonical\" href=\"https://fisab.se/lediga-lokaler/hagg%C3%A5rdsbadet-42066979\"><main><h2>Haggårdsbadet</h2><div class=\"readings\"><span class=\"js-text-content\">Hyr en simhall! Haggårdsbadet, behagligt 34 gradigt vatten för både allmänhet och gruppverksamheter.</span></div></main>"],
    ["hoganas-sportcenter", {"Hopptornsbassängen": [27, 27], "Multibassängen": [33, 33]},
      "<link rel=\"canonical\" href=\"https://www.hoganas.se/besok--upplev/hoganas-sportcenter/vanliga-fragor-och-allman-information.html\"><main><h1>Vanliga frågor och allmän information</h1><h2>Simhallens utbud</h2><div class=\"readings\"><ul><li>1 st. 25 metersbassäng med 6 banor, 27 grader (hopptornsbassängen)</li><li>Multibassängen, 33 grader (rehabbassängen)</li><li>Bubbelpool, 35 grader</li></ul></div></main>"],
    ["sjobo-simanlaggning", {"25-metersbassängen": [28, 28], "Multibassängen": [32, 34], "Barnbassängen": [34, 34]},
      "<link rel=\"canonical\" href=\"https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/bassanger-och-temperaturer.html\"><main><h1>Bassänger och temperaturer</h1><h2>Vattentemperaturer</h2><div class=\"readings\"><ul><li>25 metersbassäng 28˚C</li><li>Multibassäng 32-34˚C</li><li>Barnpool 34˚C</li><li>Utvändig bubbelpool 38˚C</li></ul></div></main>"],
    ["tanumstrand-spa-horisont", {"Lagunen": [34, 34]},
      "<link rel=\"canonical\" href=\"https://tanumstrand.se/dagspa/\"><main><h1>SPA för dagsutflykten!</h1><h2>Ingår alltid i alla dagSPA paket:</h2><div class=\"readings\"><ul><li>Lagunen, vår egen lugna oas en trappa ner med 34 gradig varm pool.</li></ul></div></main>"],
    ["toreboda-simhall", {"Motionsbassäng": [27.5, 27.5], "Lilla bassängen": [27.5, 27.5]},
      "<link rel=\"canonical\" href=\"https://toreboda.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bada-i-toreboda-kommun/simhallen/om-simhallen\"><main><h1>Om simhallen</h1><h2>Simhallen</h2><div class=\"readings\"><p>I simhallen finns två bassänger. Den större är 25 meter lång. Vattentemperaturen är 27,5 grader i båda bassängerna.</p></div></main>"],
    ["trosa-stadshotell-spa", {"Varm källa inomhus": [38, 38]},
      "<link rel=\"canonical\" href=\"https://www.trosastadshotell.se/spa/\"><main><h1>Spa</h1><h2>Harmoni och avkoppling</h2><div class=\"readings\"><p>Kryp ner i 38 gradig varm källa och känn hur musklerna slappnar av.</p></div></main>"],
    ["ansia-badpark", {"Motionsbassängen": 25, "Vågbassängen": 25, "Barnbassängen": 25, "Tårtan": 25, "Champagnepoolen": 25},
      "<link rel=\"canonical\" href=\"https://www.ansiabadpark.se/attraktioner.html\"><main><title>Attraktioner</title><h2>Attraktioner</h2><div class=\"readings\"><div class=\"paragraph\">På Ansia Badpark finns flera olika bassänger och attraktioner. Vattnet är alltid över 25 grader, oftast ännu varmare.</div><div class=\"paragraph\">Motionsbassängen</div><div class=\"paragraph\">Vågbassängen</div><div class=\"paragraph\">Barnbassängen</div><div class=\"paragraph\">Tårtan</div><div class=\"paragraph\">Champagnepoolen</div></div></main>"],
  ];
  for (const [id, expected, html] of cases) {
    const current = await readFilters(id, html);
    const readings = pools => Object.fromEntries(pools
      .filter(pool => (pool.temperatureSource ?? pool.temperatureMinimumSource)?.checkedAt === stamp)
      .map(pool => [pool.name, pool.temperature ?? pool.temperatureApproximate ?? pool.temperatureRangeApproximate ?? pool.temperatureMinimum]));
    assert.deepEqual(readings(current.pools), expected, id);
    for (const pool of current.pools) {
      if (!section(id).pools.find(p => p.name === pool.name)?.temperatureRangeApproximate) continue;
      assert.deepEqual(pool.temperatureRangeApproximate, expected[pool.name], id);
      assert.equal(pool.temperature, undefined, id);
    }
    const changed = html.replace('class="readings"', "hidden");
    assert.deepEqual(readings((await readFilters(id, changed)).pools), {}, id);
    const previous = structuredClone(current);
    for (const pool of previous.pools) {
      const source = pool.temperatureSource ?? pool.temperatureMinimumSource;
      if (source) source.checkedAt = "2026-12-29T04:30:00Z";
    }
    const retained = await readFilters(id, changed, previous);
    assert.deepEqual(retained.pools, previous.pools, id);
  }
});

test("Approximate ranges must be bounded and cannot qualify a pool for an exact minimum temperature", async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
  const venue = catalogue.facilities.find(entry => entry.id === "eriksdalsbadet");
  const [area] = venue.sections;
  catalogue.facilities = [venue];
  venue.sections = [area];
  const sample = { name: "Sommarpool", kind: "leisure", temperatureRangeApproximate: [27.5, 29] };
  area.pools = [sample];
  assert(isCatalogue(catalogue));
  for (const value of [27, null, [], [27], [28, 27], [27, 27], [0, 25], [-1, 25], [22, 46], [27, 28, 29], [27, "28"], [27, Infinity]]) {
    area.pools = [{ ...sample, temperatureRangeApproximate: value }];
    assert.equal(isCatalogue(catalogue), false, String(value));
  }
  for (const conflict of [{ temperature: [27, 29] }, { temperatureApproximate: 28 }, { temperatureMinimum: 27 }]) {
    area.pools = [{ ...sample, ...conflict }];
    assert.equal(isCatalogue(catalogue), false);
  }
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
      return next(specifier, context);
    },
  });
  const previous = globalThis.location;
  globalThis.location = { pathname: "/se/" };
  try {
    const { initialFilters, findFacilities } = await import("../src/directory.ts");
    const count = temperature => findFacilities([venue], { ...initialFilters(), temperature }, "name", undefined,
      new Date(stamp), true).length;
    area.pools = [sample];
    assert.equal(count(0), 1);
    assert.equal(count(27), 0);
    area.pools = [{ name: "Simbassängen", temperature: [27, 30] }];
    assert.equal(count(27), 1);
    assert.equal(count(28), 0);
    area.pools = [{ name: "Varmbassängen", temperatureMinimum: 30 }];
    assert.equal(count(30), 1);
    assert.equal(count(31), 0);
  } finally {
    if (previous === undefined) delete globalThis.location;
    else globalThis.location = previous;
    hooks.deregister();
  }
});

test("Midgårdsbadet outdoor conditions retain their timestamp only for the same basin on an incomplete update", () => {
  const venue = venues.find(v => v.id === "midgardsbadet-outdoor");
  const url = venue.url;
  const line = "<p>Temperaturen i utomhusbassängerna är omkring 22-24 grader lite beroende på väder och temperatur i luften.</p>";
  const html = "<main><h2>Bassänger</h2><ul><li>en hoppbassäng om cirka 650 kvadratmeter</li>" +
    "<li>en simbassängsdel om cirka 1200 kvadratmeter</li></ul>" + line + "<h2>Annan bassäng</h2>" + line + "</main>";
  const read = (page, old) => midgardsbadetOutdoorDetails(load(page), url, venue, stamp, old);
  const current = read(html);
  assert.equal(current.pools.length, 2);
  assert.deepEqual(current.pools[0].temperatureSource, { url, checkedAt: stamp });
  assert.deepEqual(current.pools[0].temperatureRangeApproximate, [22, 24]);
  assert.equal(current.pools[0].temperature, undefined);
  const previous = { id: venue.id, pools: [structuredClone(current.pools[0])] };
  previous.pools[0].temperatureSource.checkedAt = "2026-12-29T04:30:00Z";
  for (const invalid of ["", line + line, line.replace("22-24", "26-24"), line.replace("<p>", "<p hidden>")]) {
    const next = read(html.replace(line, invalid), previous);
    assert.deepEqual(next.pools[0], previous.pools[0]);
    assert.equal(next.pools[1].temperatureSource, undefined);
    assert.equal(read(html.replace(line, invalid), { ...previous, id: "midgardsbadet" }).pools[0].temperatureSource, undefined);
  }
  assert.deepEqual(read(html.replace("omkring ", "")).pools[0].temperature, [22, 24]);
});

test("Ronneby weekend and weekday prices switch at Stockholm New Year without reviving old or hotel rates", async () => {
  const id = "garden-spa-ronneby-brunn";
  const page = `<div class="elementor-widget-wrap">
    <div class="elementor-element-e1aa410"><h3>Spaentré<div>(*Nytt pris 1/1 2027)</div></h3></div>
    <h4>För boende gäster (Vuxna)</h4><ul><li>Mån-Tors: 175kr - ingår handduk (*195 kr)</li></ul>
    <h4>För ej boende gäster (Vuxna)</h4><div class="elementor-element-f1fdc14"><ul>
      <li>Mån-Tors: 275kr -ingår handduk (*295 kr)</li>
      <li>Fre-Sön: 450kr - ingår badrock, tofflor och handduk (*475 kr)</li></ul></div>
    <h4>För ej boende gäster (Barn)</h4><div class="elementor-element-8f854d8"><ul>
      <li>Mån-Tors: 100kr - ingår handduk (*110 kr)</li>
      <li>Fre-Sön: Barn 3-6 år 150kr - ingår handduk (*175 kr)</li>
      <li>Fre-Sön: Ungdom 7-12 år 250kr - ingår badrock, tofflor och handduk (*275 kr)</li></ul></div>
    <p>Observera att under röda dagar/ högtidsdagar gäller helgpris på entré till spa.</p></div>`;
  const collect = async (html, at, day, previous) => {
    const current = section(id);
    await refreshAdmission([{ name: id, sections: [current] }], admissions, new Map([[id, previous]]),
      async () => html, attempt, at, day);
    return current;
  };
  const amounts = current => current.admission[0].prices.map(line => Number(/(\d+) kr/u.exec(line)[1]));
  const before = await collect(page, "2026-12-31T22:59:59Z", "2026-12-31");
  assert.deepEqual(amounts(before), [275, 450, 100, 150, 250]);
  const midnight = "2026-12-31T23:00:00Z";
  const after = await collect(page, midnight, "2027-01-01", before);
  assert.deepEqual(amounts(after), [295, 475, 110, 175, 275]);
  assert.match(after.admission[0].prices[4], /Ungdom 7-12 år 275 kr – ingår badrock/u);
  assert.match(after.admission[0].terms[0], /helgpris/u);
  for (const bad of [page.replace("1/1 2027", "1/2 2027"), page.replace("helgpris", "vardagspris"),
    page.replace("För ej boende gäster (Barn)", "För boende gäster (Barn)"), page.replace("(*275 kr)", "")]) {
    assert.equal((await collect(bad, midnight, "2027-01-01")).admission, undefined);
  }
  assert.deepEqual(amounts(await collect("", midnight, "2027-01-01", before)), []);
  assert.deepEqual((await collect("", "2027-01-01T04:30:00Z", "2027-01-01", after)).admission, after.admission);
});

test("An outage after a dated Swedish tariff ends keeps the old source date but clears the expired rates", async () => {
  const id = "pepparrotsbadet";
  const rule = admissions[id].find(value => value.validTo === "2026-12-31");
  const prior = { title: rule.title, url: rule.url, prices: ["Barn 4–11 år i vuxens sällskap: 60 kr",
    "Ungdom 12–17 år i vuxens sällskap: 75 kr", "Från 18 år: 120 kr", "Pensionär och personer med funktionsnedsättning: 80 kr"],
    terms: [], checkedAt: stamp };
  const refresh = async day => {
    const current = section(id);
    await refreshAdmission([{ name: id, sections: [current] }], { [id]: [rule] }, new Map([[id, { admission: [prior] }]]),
      async () => { throw new Error("offline"); }, attempt, day + "T08:30:00Z", day);
    return current.admission;
  };
  assert.deepEqual(await refresh("2026-12-31"), [prior]);
  assert.deepEqual(await refresh("2027-01-01"), [{ ...prior, prices: [] }]);
});

test("Named package and sauna fees preserve day passes, time slots and group conditions", async () => {
  const cases = [
    ["hagabadet-yttermalung", ["Dagkort 40 kr", "Säsongskort familj 500 kr", "Säsongskort barn/vuxen 250 kr"],
      "<div class=\"section-content published\"><div class=\"template-text\"><p>Hagabadet är öppet varje dag 10-19 under sommaren.</p><p>Dagkort 40 kr</p><p>Säsongskort familj 500 kr</p><p>Säsongskort barn/vuxen 250 kr</p></div></div>"],
    ["lundsbrunn-nova-spa", ["Ja, även när du inte bor på hotellet kan du njuta av vårt spa och våra behandlingar. Boka spaentré från 595 kr och/eller en spabehandling."],
      "<h1>Frågor &amp;&nbsp;svar</h1><a><p class=\"question-title\">Kan jag gästa spaet utan att bo på hotellet?</p></a><div class=\"faq-content\"><p>Ja, även när du inte bor på hotellet kan du njuta av vårt spa och våra behandlingar. Boka spaentré från 595 kr och/eller en spabehandling.</p></div>"],
    ["sunne-sommarland", ["Vuxna och barn över en meter: 385 kr", "Under 1 meter: Gratis", "Senior: 235 kr"],
      "<main><h1>Våra öppettider och priser 2027</h1><div class=\"column\"><h4>ENTRÉ 1 DAG</h4><p>Vuxna och barn över en meter: 385 kr<br>Under 1 meter: Gratis<br>Senior: 235 kr</p><p>1-dagsbiljett säljs i entrékassan och online</p><p>Entrébiljetterna är inte datumstyrda utan gäller valfri dag under säsongen 2027.</p><p>OBS! Entrébiljetterna är inte avbokningsbara.</p></div></main>"],
    ["tibro-varmbadhus", ["Priset är 725 kr/timme till och med december 2026. Från och med januari 2027 är priset 743 kr/timme. Max tio personer kan bada samtidigt."],
      "<main><h1>Varmbadhuset</h1><h2>Bokning</h2><p>Priset är 725 kr/timme till och med december 2026. Från och med januari 2027 är priset 743 kr/timme. Max tio personer kan bada samtidigt.</p></main>"],
    ["hamnbadet-jubileumsparken", ["Fri entré"],
      "<main><h1>Hamnbadet i Jubileumsparken</h1><p>Hamnbadet är kostnadsfritt.<br><br><a>På parkens Instagram finns senaste informationen.</a></p></main>"],
    ["hydrotrim-eskilstuna", ["DUORELAX Duorelax för 2 personer i 1 timme och 30 minuter. 1000:-"],
      "<h1>Relaxen: Bad, bubbel och bastu</h1><div id=\"1669361572\"><h3>DUORELAX</h3> <p>Duorelax för 2 personer i 1 timme och 30 minuter.</p> <span data-auto=\"button-text\">1000:-</span></div>"],
    ["obie-spa-goteborg", ["Från 395,00 SEK"],
      "<h1>Obie Spa Experience - Day Spa</h1><div class=\"react-availability-check\" data-offering-id=\"6759824029b911b7a50b52a5\"><div class=\"text-gray-500 text-sm flex-1\">From <span class=\"block text-xl\">SEK&nbsp;395.00</span></div></div>"],
    ["marholmen-spa", ["från 1 188 kr / 2 gäster"],
      "<div class=\"visit-package-card-component\"><p>Spaentré till Marholmen Spa i 3 timmar och lunch i Hermans Matsal</p><div class=\"card-footer\"><a href=\"/sv/visit_packages/R9SDSCECG19J\">Visa detaljer</a><div class=\"price\"><span class=\"price-prefix\">från</span> <strong>1 188 kr <span class=\"price-guest-count\">/ 2 gäster</span></strong></div></div></div>"],
    ["selma-spa-sunne", ["799 SEK per person"],
      "<main><h1>Dagspa heldag</h1><ul><li>Frukostbuffé i vår restaurang 08:00-09:00.</li><li>Lunch i restaurangen.</li></ul><h5>799 SEK per person</h5></main>"],
    ["hagabadet-alvstranden", ["Ord. pris fr 700 kr"],
      "<div class=\"wp-block-mild-brp-service-info\"><div class=\"card\"><p>Ord. pris fr 700 kr</p><p>Tid: ca 2 timmar</p><p>Erbjuds på:</p><p>Hagabadet Älvstranden,</p><p>Hagabadet Drottningtorget,</p><p>Hagabadet i Haga</p><p>Erbjudande Hagabadet Älvstranden 25 dec till 10 jan, 500 kr (ord 700-800 kr)</p></div></div>"],
    ["hagabadet-drottningtorget", ["Ord. pris fr 700 kr"],
      "<div class=\"wp-block-mild-brp-service-info\"><div class=\"card\"><p>Ord. pris fr 700 kr</p><p>Tid: ca 2 timmar</p><p>Erbjuds på:</p><p>Hagabadet Älvstranden,</p><p>Hagabadet Drottningtorget,</p><p>Hagabadet i Haga</p><p>Erbjudande Hagabadet Älvstranden 25 dec till 10 jan, 500 kr (ord 700-800 kr)</p></div></div>"],
    ["hagabadet-haga", ["Ord. pris fr 700 kr"],
      "<div class=\"wp-block-mild-brp-service-info\"><div class=\"card\"><p>Ord. pris fr 700 kr</p><p>Tid: ca 2 timmar</p><p>Erbjuds på:</p><p>Hagabadet Älvstranden,</p><p>Hagabadet Drottningtorget,</p><p>Hagabadet i Haga</p><p>Erbjudande Hagabadet Älvstranden 25 dec till 10 jan, 500 kr (ord 700-800 kr)</p></div></div>"],
    ["idre-fjalls-utomhusbad", ["Entré till poolen kan köpas online och du hämtar ditt badband på Aktivitetscenter under öppettiderna. Barn under 8 år badar gratis men behöver också boka entré. Dagskort köps på plats från 65 kronor."],
      "<h1>Aktivitetsområdet</h1><h4>Pool &amp; vattenrutschkanor</h4><div class=\"ec-text-and-image-text-content\"><p>Barn som badar själva måste vara 12 år eller äldre. Barn under 12 år måste alltid ha en betalande vuxen som badar med dem. Entré till poolen kan köpas online och du hämtar ditt badband på Aktivitetscenter under öppettiderna. Barn under 8 år badar gratis men behöver också boka entré. Dagskort köps på plats från 65 kronor.</p></div>"],
    ["trampoolin-kungsholmstorg", ["Bokningen gäller upp till 10 personer om ni är fler så tillkommer 150 kronor per person. Vi rekommenderar max 12 personer. Bassängen är varm och härlig, efter simningen kan ni köpa toast, korv och festis i caféet. Att hyra bassängen kostar 1950 kr."],
      "<main><h1>Simskola på Kungsholmen, Kungsholmstorg</h1><h2>Hyr hela bassängen!</h2><p>Kom och simma tillsammans med familj och vänner. Här har ni möjlighet att få hela bassängen för er själva. Ni går tillgång till bassängen under 1 timme, leksaker samt simmaterial finns på plats som får användas. Bokningen gäller upp till 10 personer om ni är fler så tillkommer 150 kronor per person. Vi rekommenderar max 12 personer. Bassängen är varm och härlig, efter simningen kan ni köpa toast, korv och festis i caféet. Att hyra bassängen kostar 1950 kr.</p><p>Avbokningsavgift 500 kr</p></main>"],
    ["trampoolin-parkmollan", ["Bokningen gäller upp till 10 personer om ni är fler så tillkommer 150 kronor per person. Vi rekommenderar max 12 personer. Bassängen är varm och härlig, efter simningen kan ni köpa toast, korv och festis i caféet. Att hyra bassängen kostar 1950 kr."],
      "<main><h1>Simskola i Malmö, Friskis & Svettis Parkmöllan</h1><h2>Hyr hela bassängen!</h2><p>Kom och simma tillsammans med familj och vänner. Här har ni möjlighet att få hela bassängen för er själva. Ni går tillgång till bassängen under 1 timme, leksaker samt simmaterial finns på plats som får användas. Bokningen gäller upp till 10 personer om ni är fler så tillkommer 150 kronor per person. Vi rekommenderar max 12 personer. Bassängen är varm och härlig, efter simningen kan ni köpa toast, korv och festis i caféet. Att hyra bassängen kostar 1950 kr.</p><p>Avbokningsavgift 500 kr</p></main>"],
    ["skutbergets-motionscentral-bastu", ["I hjärtat av Skutberget ligger motionscentralen med omklädningsrum, dusch och bastu. Anläggningen är öppen för alla och kostar 20 kronor per person att nyttja."],
      "<main><h1>Skutberget - en vacker plats vid Vänerns strand</h1><h2>Ta chansen att förena nytta med nöje</h2><p>I hjärtat av Skutberget ligger motionscentralen med omklädningsrum, dusch och bastu. Anläggningen är öppen för alla och kostar 20 kronor per person att nyttja. Här hittar du också ett trivsamt café med fika, glass och lättare luncher – en naturlig samlingsplats för både motionärer och besökare.</p></main>"],
    ["season-spa-ekero", ["Måndag–torsdag kl. 08.00–11.00 eller 11.00–14.00: dagspa, kaffe och fika för 195 kr per person. Ta med giltig legitimation."],
      "<h1>Season Spa</h1><div class=\"sp-answer\"><h3>Dagspa för dig som är 65+</h3><p>Måndag–torsdag kl. 08.00–11.00 eller 11.00–14.00: dagspa, kaffe och fika för 195 kr per person. Ta med giltig legitimation.</p></div>"],
    ["orbaden-spa", ["Barn tom 13 år 250 SEK (gäller under särskilda barntider)", "Pris vardag: 495 kr", "Pris helg: 595 kr"],
      "<main><h2>Lyxentré</h2><p>Pris vardag: 695 kr<br>Pris helg: 795 kr</p><h2>Enkel spaentré</h2><p>Barn tom 13 år 250 SEK (gäller under särskilda barntider)</p><p>Pris vardag: 495 kr<br>Pris helg: 595 kr</p></main>"],
    ["sysslebacksbadet", ["Vuxen (Dagkort) – 45 kr", "Barn/ungdom 2 - 17 år (Dagkort) – 30 kr", "Barn 0 - 1 år (Dagkort) – 0 kr", "Pensionär (Dagkort) – 30 kr"],
      "<main><h2>Entréavgifter O.B.S Pris gäller t.o.m 2026-12-31. Nya priser kommer.</h2><table><tr><th></th><th>Dagkort</th><th>10 ggr</th></tr><tr><td>Vuxen</td><td>45 kr</td><td>405 kr</td></tr><tr><td>Barn/ungdom 2 - 17 år</td><td>30 kr</td><td>270 kr</td></tr><tr><td>Barn 0 - 1 år</td><td>0 kr</td><td>0 kr</td></tr><tr><td>Pensionär</td><td>30 kr</td><td>270 kr</td></tr></table></main>"],
    ["sankt-jorgen-park-spa", ["Fr 750 sek/gäst"],
      "<main><h1>Day Bliss</h1><span class=\"label\">Fr 750 sek/gäst</span></main>"],
    ["aktiv-skargard-uto-bastu-badtunna", ["Pris: 2950:-/badtunna och 100:-/pers för bastu Antal deltagare: 10-80 st Tidsåtgång: 2 h"],
      "<h1>Bastu &amp; badtunna</h1><h2>Vid Utös inlopp!</h2><p>Pris: 2950:-/badtunna och 100:-/pers för bastu<br>Antal deltagare: 10-80 st<br>Tidsåtgång: 2 h</p>"],
    ["bastad-hotel-skansen-spa", ["Entré Spa/Rooftop/Kallbadhus/Gym – Måndag–torsdag 650 kr", "Entré Spa/Rooftop/Kallbadhus/Gym – Fredag–söndag, samt röda dagar 750 kr"],
      "<main><h3>ENTRÉPRISER - DAGSGÄSTER</h3><p>Entré Spa/Rooftop/Kallbadhus/Gym<br>Måndag–torsdag 650 kr<br>Fredag–söndag, samt röda dagar 750 kr</p><p>Entré Kallbadhuset<br>Måndag–torsdag 130 kr</p><p>All betalande entré är i mån av plats och kan inte garanteras i förväg.</p><h3>ENTRÉPRISER – BOENDE GÄSTER</h3><p>Entré Spa/Rooftop/Kallbadhus/Gym<br>Måndag–torsdag 395 kr</p></main>"],
    ["grand-hotel-nordic-spa", ["Pris: 2 250 kr eller 750 kr som tillägg till behandling"],
      "<main><h2>SPAENTRÉ: NORDISKA BADET DE LUXE</h2><p>Tid: Du bestämmer takten, men avsätt minst 2 timmar<br>Pris: 2 250 kr eller 750 kr som tillägg till behandling</p><h2>GRAND START</h2><p>Pris: 2 450 kr, endast mån-tors.</p></main>"],
    ["grinda-kallvikens-bastu", ["Bastu / Sauna Källviken 1 tim / hour 1-4 pers. 500 kr"],
      "<div class=\"pricemenu--item-row\"><div class=\"pricemenu-text\">Bastu / Sauna Källviken 1 tim / hour 1-4 pers.</div> <div>500 kr</div></div>"],
    ["brosarps-gastgifveri-spa", ["ENTRÉ TILL SPA – Entré till spa med lån av badrock, handduk och tofflor. 10:00-13:00, 11:00-14:00 eller 12:00-15:00 - 495 kr", "ENTRÉ TILL SPA – 15:00-18:00 - 595 kr"],
      "<main><div id=\"comp-lcjopl4u\"><p>LÖRDAGAR &amp; SÖNDAGAR</p><h1>DAGSPA MED HOTELLFRUKOST</h1><p>575 kr</p><p>ENTRÉ TILL SPA</p><p>Entré till spa med lån av badrock, handduk och tofflor.<br>10:00-13:00, 11:00-14:00 eller 12:00-15:00 - 495 kr</p><p>15:00-18:00 - 595 kr</p><p>DAGSPA MED VÅRA KLASSIKER</p><p>12:00-15:00 - 795 kr</p></div></main>"],
    ["hotel-1622-spa", ["Morgonstund har guld i mund! Starta dagen rätt med en lugn frukosttimme innan ni fortsätter koppla av i vårt spa (fr. 700 SEK).", "För dig som bara vill komma och njuta i vårt spa ett par timmar under dagen. Börja eller avsluta med dagens lunch (fr. 700 SEK)."],
      "<h1>SPA från morgon till kväll</h1><div class=\"articleTemplate_BlockContent\"><p>Morgonstund har guld i mund! Starta dagen rätt med en lugn frukosttimme innan ni fortsätter koppla av i vårt spa (fr. 700 SEK).<br>Det går även att boka endast Spa.</p><p>För dig som bara vill komma och njuta i vårt spa ett par timmar under dagen. Börja eller avsluta med dagens lunch (fr. 700 SEK).<br>Det går även att boka endast Spa och under vintern Jullunch.</p></div>"],
    ["hotel-tylosand-spa", ["Pris: 650 kr/person"],
      "<main><h1>MORGONSPA - HELLO SUNSHINE</h1><p>Pris: 650 kr/person</p><p>Paketet går att boka måndag-torsdag med tillgång till spa mellan klockan 9-13.</p></main>"],
    ["varbergs-stadshotell-asia-spa", ["Måndag–torsdag: 495–595:-", "Fredag–söndag samt lov- och helgdagar: 595–695:-"],
      "<main><h1>Bara Vara</h1><h2>En avkopplande halvdag på asia spa</h2><p>Måndag–torsdag: 495–595:-<br>Fredag–söndag samt lov- och helgdagar: 595–695:-<br>Åldersgräns 15 år, (undantag förmiddagar på sommar och utvalda skollov).</p></main>"],
    ["badhuset-overkalix", ["Fri entré"],
      "<main><h2>Simbassängen</h2><p>Badhusets ordinarie öppetsäsong är från början av september till slutet av maj. Entré till badhuset är gratis.</p></main>"],
  ];
  for (const [id, expected, html] of cases) {
    const current = await readAdmission(id, html + "<p>Andra erbjudanden 998 kr</p>");
    assert.deepEqual(current.admission?.[0].prices, expected, id);
    assert.equal(current.admission[0].checkedAt, stamp, id);
    const hidden = "<div hidden>" + html + "</div><p>Andra erbjudanden 998 kr</p>";
    assert.equal((await readAdmission(id, hidden)).admission, undefined, id);
    const previous = structuredClone(current);
    previous.admission[0].checkedAt = "2026-12-29T04:30:00Z";
    assert.deepEqual((await readAdmission(id, hidden, previous)).admission, previous.admission, id);
  }
});

const bookVisitOffer = (url, name, rows) =>
  '<body><main><link rel="canonical" href="' + url + '"><template id="B:7"></template></main>' +
  '<div hidden id="S:7"><div class="bv:flex-1"><h1>' + name + '</h1>' + rows.join("<br>") +
  '</div></div><script>$RC("B:7","S:7")</script></body>';

test("Pachanga gym requires a published spa pass, including when BookVisit streams its metadata outside the head", async () => {
  const id = "jacyz-pachanga-pool-club";
  const url = "https://booking.jacyzhotel.com/sv/extras/6284b530-e785-4dab-a132-881302f71faa";
  const html = bookVisitOffer(url, "ENTRÉ POOL CLUB & SPA – från 195kr", [
    "Välkommen till Pachanga Pool Club & Spa.", "Lån av badrock, tofflor och handduk ingår. Tillgång till gym.",
  ]);
  const area = await readFilters(id, html);
  assert.deepEqual(area.amenities.gym, { available: true, source: { url, checkedAt: stamp } });
  assert(area.visit.notes.includes("Gym ingår när du bokar Pool Club & Spa."));
  for (const other of [html.replace(url, url + "-other"), html.replace("$RC", "$X"),
    html.replace("Tillgång till gym.", "Tillgång till gym för boende."), html.replace("Välkommen", "Inte välkommen")]) {
    assert.equal((await readFilters(id, other)).amenities.gym, undefined);
  }
  area.amenities.gym.source.checkedAt = "2026-12-29T04:30:00Z";
  assert.deepEqual((await readFilters(id, "", area)).amenities.gym, area.amenities.gym);
});

test("Streamed spa offers require an exact product, public price and every named condition", async () => {
  const age = "På Lido Club & Spa är det 16-årsgräns.";
  const assisted = "I vårt spa har vi en åldersgräns på 18 år, eller 12 år i målsmans sällskap.";
  const cases = {
    "jacyz-pachanga-pool-club": [
      ["ENTRÉ POOL CLUB & SPA – från 195kr", "ENTRÉ POOL CLUB & SPA – från 195 kr",
        ["Välkommen till Pachanga Pool Club & Spa.", "Tillval av kött för 65 kr.", "18 års åldersgräns",
          "(13 års åldersgräns i målsmans sällskap mellan kl. 08:00-15:00 och 16 års åldersgräns i målsmans sällskap mellan kl. 15:00-22:30)"]],
    ],
    "ystad-saltsjobad": [
      ["Day Pass Morning", "Ordinarie pris 399 SEK", ["Best start of the day!", "Ordinarie pris 399 SEK",
        "• Lido Club & Spa kl. 8:00-11:30 (Utomhuspoolen på innergården inkluderas inte under sommarperioden 16 Juni till 17 augusti.)", age]],
      ["Day Pass & Breakfast", "Ordinarie pris från 595 SEK/person.", ["Frukost i Port", "Ordinarie pris från 595 SEK/person.",
        "• Lido Club & Spa kl. 10:30 - 13:30", "• Bokningsbart utvalda dagar", age]],
      ["Day Pass & Brunch 09:00 - 12:30", "Ordinarie pris 825 SEK/person.", ["Brunch", "Ordinarie pris 825 SEK/person.",
        "• Lido Club & Spa klockan 09:00 -12:30.", "• Bokningsbart utvalda helger.", age]],
      ["The Creek Experience Day 10:00 - 16:00", "Ordinarie pris från 995 SEK/person.", ["The Creek", "Ordinarie pris från 995 SEK/person.",
        "• Lido Club & Spa kl. 10:00 - 16:00. (Utomhuspoolen på innergården inkluderas inte under sommarperioden 16 Juni till 17 augusti.)",
        "• Bokningsbart måndag-söndag.", age]],
      ["Pool Club Bubbles & Bowls 18:30 - 23:00", "Ordinarie pris: 745 SEK /person", ["Bubbles", "Ordinarie pris: 745 SEK /person",
        "• Tillgång till Lido Club & Spa efter middagen och fram till kl 23:00", age]],
    ],
    "marstrands-havshotell-kontrasternas-spa": [
      ["Kontrasternas Dagspa", "Från 545 SEK", ["Från 545 | Vi har öppnat ett helt nytt spa.", "Välkommen till Kontrasternas Spa."]],
      ["Kvällsspa med chark", "Från 795 SEK", ["Från 795 | 20.00–22.00 | Kvällsspa",
        "I priset ingår: Entré till spa | Charkbricka | Lån av badrock och handduk.", assisted]],
      ["Kontrasternas Dagspa & frukostbuffé", "Från 745 SEK", [" Från 745 | 09.00–12.30 | Starta dagen",
        "I priset ingår: Entré till spa | Frukostbuffé i Otto Vardagsrum & Kök från 07.00-09.30 | Lån av badrock, handduk", assisted]],
      ["Kontrasternas Dagspa & Räksmörgås", "Från 795 SEK", ["Från 795 | Upplev Kontrasternas Spa",
        "I priset ingår: Entré till spa | Räksmörgås från Otto Vardagsrum & Kök | Lån av badrock & handduk"]],
    ],
  };
  for (const [id, entries] of Object.entries(cases)) {
    for (const [index, [name, price, labels]] of entries.entries()) {
      const rule = admissions[id][index];
      const url = rule.canonical ?? rule.url;
      const currency = '<template id="B:5"></template><div id="S:5" hidden><p>Priser visas i SEK</p></div><script>$RC("B:5","S:5")</script>';
      const html = bookVisitOffer(url, name, labels).replace("</body>", currency + "</body>");
      const read = (text, prior) => readAdmission(id, text, prior, index);
      const current = await read(html);
      assert.deepEqual(current.admission?.[0].prices, [price], name);
      assert.equal(current.admission[0].terms.length, rule.conditions.length, name);
      const changed = [html.replace(url, url + "-other"), html.replace(name, "Övernattning"), html.replace("$RC", "$X"),
        html.replace(labels.at(-1), "Nya villkor")];
      if (rule.fromPricePrefix) {
        changed.push(html.replace("i SEK", "i EUR"), html.replace('$RC("B:5"', '$RC("B:4"'));
      }
      for (const other of changed) assert.equal((await read(other)).admission, undefined, name);
      current.admission[0].checkedAt = "2026-12-29T04:30:00Z";
      assert.deepEqual((await read("", current)).admission, current.admission, name);
    }
  }
});

test("Nested booking segments require all public reveals before accepting gym and price evidence", async () => {
  const id = "jacyz-pachanga-pool-club";
  const url = admissions[id][0].url;
  const html = '<body><main><template id="B:1"></template></main><div hidden id="S:1"><template id="B:2"></template></div>' +
    '<div hidden id="S:2"><template id="P:4"></template></div>' +
    '<div hidden id="S:4"><link rel="canonical" href="' + url + '"><template id="P:6"></template></div>' +
    '<div hidden id="S:6"><template id="B:7"></template></div>' +
    '<div hidden id="S:7"><div><h1>ENTRÉ POOL CLUB &amp; SPA – från 235kr</h1>Välkommen till Pachanga Pool Club &amp; Spa.' +
    '<br>Lån av badrock, tofflor och handduk ingår. Tillgång till gym.<br>18 års åldersgräns' +
    '<br>(13 års åldersgräns i målsmans sällskap mellan kl. 08:00-15:00 och 16 års åldersgräns i målsmans sällskap mellan kl. 15:00-22:30)</div></div>' +
    '<script>$RC("B:1","S:1")</script><script>$RC("B:2","S:2")</script><script>$RS("S:4","P:4")</script>' +
    '<script>$RS("S:6","P:6")</script><script>$RC("B:7","S:7")</script></body>';
  assert.deepEqual((await readAdmission(id, html)).admission[0].prices, ["ENTRÉ POOL CLUB & SPA – från 235 kr"]);
  assert.equal((await readFilters(id, html)).amenities.gym.available, true);
  for (const step of ['"B:1"', '"B:2"', '"P:4"', '"P:6"', '"B:7"']) {
    const broken = html.replace(step, '"moved"');
    assert.equal((await readAdmission(id, broken)).admission, undefined, step);
    assert.equal((await readFilters(id, broken)).amenities.gym, undefined, step);
  }
});

test("Bråhögsbadet municipal panels join only the matching controls to their public answers", async () => {
  const panel = (key, title, rows) => '<section class="c-accordion__section">' +
    '<a class="c-accordion__button" href="#' + key + '" js-expand-button aria-expanded="false" aria-controls="c-accordion__aria-' + key + '">' +
    '<span class="c-accordion__button-column">' + title + '</span></a>' +
    '<div class="c-accordion__content" aria-hidden="true" id="c-accordion__aria-' + key + '"><div class="prose">' + rows +
    '</div></div></section>';
  const page = (path, title, content) => official("https://brahogsbadet.staffanstorp.se/om-brahogsbadet/" + path + "/", title, content);
  const outdoor = "brahogsbadet-friluftsbad";
  const adult = panel("abc123", "Vuxen (från året man fyller 18)",
    "<p>Enkel entréavgift: 88 kronor</p><p>Årskort: 2 058 kronor</p><p>Säsongskort utomhusbadet: 1 030 kronor</p>");
  const youth = panel("abc124", "Ungdom (från året man fyller 6)",
    "<p>Enkel entréavgift: 40 kronor</p><p>Säsongskort utomhusbadet: 582 kronor</p>");
  const prices = page("priser-och-avgifter", "Priser och avgifter", adult + youth);
  const good = await readAdmission(outdoor, prices);
  assert.deepEqual(good.admission[0].prices, [
    "Vuxen (från året man fyller 18) – Säsongskort utomhusbadet: 1 030 kronor",
    "Ungdom (från året man fyller 6) – Säsongskort utomhusbadet: 582 kronor",
  ]);
  for (const broken of [prices.replace("abc123", "abc125"), prices.replace("abc124", "abc123"),
    prices.replace("a class=", "a hidden class="), prices.replace("582 kronor", "saknas"),
    prices.replace("js-expand-button", ""), prices.replace(adult, adult + adult)]) {
    assert.equal((await readAdmission(outdoor, broken)).admission, undefined);
    assert.deepEqual((await readAdmission(outdoor, broken, good)).admission, good.admission);
  }
  const warm = page("inomhusbadet", "Inomhusbadet", panel("abc125", "Simhall och äventyrsbassäng",
    "<ul><li>Undervisningsbassäng 12,5 gånger 6,25 meter, djup 0,75 meter.</li>" +
    "<li>Temperatur vardagar mellan 27 till 28 grader. Lördagar och söndagar 30 till 31 grader i undervisningsbassängen.</li></ul>"));
  const indoor = (await readFilters("brahogsbadet", warm)).pools;
  assert.equal(indoor[0].temperatureSource, undefined);
  assert.deepEqual(indoor[1].temperature, [27, 31]);
  assert.equal(indoor[1].temperatureSource.checkedAt, stamp);
  assert.equal((await readFilters("brahogsbadet", warm.replace("30 till 31", "33 till 31"))).pools[1].temperatureSource, undefined);
  const summer = page("utomhusbadet", "Utomhusbadet", panel("abc126", "Utomhusbad/Friluftsbadet",
    "<ul><li>50 meters bassäng med 6 banor med ett djup från 1 meter till 3,6 meter.</li>" +
    "<li>Temperaturen är, beroende på väderleken – vi värmer vattnet till 26 grader.</li></ul>"));
  const pools = (await readFilters(outdoor, summer)).pools;
  assert.equal(pools[0].temperatureApproximate, 26);
  assert.equal(pools[0].temperature, undefined);
  assert.equal(pools[0].temperatureSource.checkedAt, stamp);
  assert.equal(pools[1].temperatureSource, undefined);
  assert.equal((await readFilters(outdoor, warm)).pools[0].temperatureSource, undefined);
  const terms = page("vanliga-fragor-och-svar", "Vanliga frågor och svar", panel("abc127",
    "Om jag köper ett årskort på hösten eller våren, får jag då tillträde till utomhus badet på sommaren och på inomhusbadet?",
    "<p>Årskortet gäller i ett år från inköpsdatum, både inomhus (ej på sommaren) och utomhus (endast på sommaren). Barn upp till 5 år går in gratis.</p>"));
  assert.match((await readFilters(outdoor, terms)).visit.notes[0], /utomhusbadet under sommaren/u);
  assert.equal((await readFilters(outdoor, terms.replace("endast på sommaren", "året runt"))).visit, undefined);
});

test("VIDA day spa retains the Saturday exception and holiday rule with adjacent price cells", async () => {
  const id = "sodra-berget-vida-spa";
  const holiday = "Helgpriser gäller även högtidsdagar såsom Alla hjärtans dag, påsk, Mors dag m.m.";
  const html = `<main><p>VIDA Spa Wellness</p><p>Dagspa</p><h2>Entrépriser</h2><ul>
    <li><span>Mån – tors</span><span>495 kr / person</span></li>
    <li><span>Fre – sön</span><span>595 kr / person</span></li>
    <li><span>Lördag 15.00 – 19.00</span><span>645 kr / person</span></li>
    </ul><p>${holiday}</p><h2>Årskort</h2><p>4 950 kr / person</p></main>`;
  const current = await readAdmission(id, html);
  assert.deepEqual(current.admission[0].prices, [
    "Mån – tors – 495 kr / person", "Fre – sön – 595 kr / person", "Lördag 15.00 – 19.00 – 645 kr / person",
  ]);
  assert.deepEqual(current.admission[0].terms, [holiday]);
  current.admission[0].checkedAt = "2026-12-29T04:30:00Z";
  for (const broken of [html.replace(holiday, ""), html.replace("Lördag 15.00 – 19.00", "Fre – sön"),
    html.replace("645 kr", "tillfälligt stängt"), html.replace("VIDA Spa Wellness", "Annat hotell")]) {
    assert.equal((await readAdmission(id, broken)).admission, undefined);
    assert.deepEqual((await readAdmission(id, broken, current)).admission, current.admission);
  }
});

test("Högby active booking services keep the day price, refreshments and Sunday yoga separate", async () => {
  const id = "hogby-spa";
  const venue = venues.find(v => v.id === id);
  const domain = "https://hogbygard.bokamera.se";
  const directory = domain + "/sv/book/services";
  const provider = { "@id": domain + "/#business" };
  const schema = data => '<script type="application/ld+json">' + JSON.stringify({ "@context": "https://schema.org", ...data }) + "</script>";
  const service = (name, path, number, description, price) => {
    const url = directory + "/" + path + "-" + number + "/availabletimes";
    return { "@type": "ListItem", item: { "@id": domain + "/#service-" + number, "@type": "Service", name, description, provider, url,
      offers: [{ "@type": "Offer", seller: provider, url, price, priceCurrency: "SEK", availability: "https://schema.org/InStock" }] } };
  };
  const swim = service("Badpaket", "badpaket", 123418, "Tillgång till vår fina spaavdelning.\nEnklare tilltugg och fika går bra att beställa på plats.", 590);
  const yoga = service("Spabad + yoga + lunch · söndag", "spabad-yoga-lunch-sondag", 123421,
    "På söndagar erbjuder vi yoga, lunch, sköna bad i vår spaavdelning och ett skönt yogapass.", 890);
  const page = list => '<link rel="canonical" href="' + directory + '">' +
    schema({ "@type": "DaySpa", ...provider, name: "Högby Spa och Konferens", sameAs: ["https://www.hogbygard.se"] }) +
    schema({ "@type": "ItemList", name: "Tjänster", numberOfItems: list.length, itemListElement: list });
  const html = page([swim, yoga]);
  const read = text => refreshSpaAmenities(section(id), undefined, venue, async url => url === directory ? text
    : "<main><p>Spadagen ger en stund med tillgång till hela vår spaavdelning med pooler inne och ute, torrbastu, ångbastu och relax.</p></main>", attempt, stamp);
  const offers = await read(html);
  assert.equal(offers.cafe.source.url, directory);
  assert.equal(offers.classes.source.url, directory);
  assert.equal(offers.sauna.source.url, "https://www.hogbygard.se/spadag");
  const current = await readAdmission(id, html);
  assert.deepEqual(current.admission[0].prices, ["Från 590 kr"]);
  current.admission[0].checkedAt = "2026-12-29T04:30:00Z";
  for (const broken of [page([yoga]), page([swim, swim]), html.replace("123418", "123421"),
    html.replace("SEK", "EUR"), html.replace("InStock", "SoldOut"), html.replace("590", "-1"),
    html.replace("www.hogbygard.se", "elsewhere.example"), html.replace(directory, "https://elsewhere.example")]) {
    assert.equal((await readAdmission(id, broken)).admission, undefined);
    assert.deepEqual((await readAdmission(id, broken, current)).admission, current.admission);
    assert.equal((await read(broken)).cafe, undefined);
  }
  assert.equal((await read(page([swim]))).classes, undefined);
  assert.equal((await read(page([yoga]))).classes.available, true);
});

test("Högby minimum age covers both the summer rule and the rest of the year", async () => {
  const id = "hogby-spa";
  const html = '<link rel="canonical" href="https://www.hogbygard.se/kontakt"><main><h1>Hör av dig</h1>' +
    "<dl><dt>Vilken åldersgräns gäller i spat?</dt><dd>15 år. Under juli och augusti är åldersgränsen 12 år.</dd></dl></main>";
  const current = await readFilters(id, html);
  assert.equal(current.amenities.babysim.available, false);
  for (const broken of [html.replace("i spat", "i restaurangen"), html.replace("12 år", "0 år"), html.replace("<dd>", "<dd hidden>")]) {
    assert.equal((await readFilters(id, broken)).amenities.babysim, undefined);
  }
});

test("Ulricehamn annual passes retain each purchase period, validity and youth conditions", async () => {
  const id = "ulricehamns-kallbadhus";
  const html = "<main><h2>Årskort</h2><p>Årskortet är personligt och ger tillgång till bad och bastu under kortets giltighetstid. Medlemskap i Ulricehamns Kallbadhusförening ingår i priset.</p>" +
    "<table><tr><th>Köpperiod</th><th>Pris</th><th>Giltighet</th></tr>" +
    "<tr><td>Januari–mars</td><td>1 300 kr</td><td>Till och med 31 december samma år</td></tr>" +
    "<tr><td>April-september</td><td>1 000 kr</td><td>Till och med 31 december samma år</td></tr>" +
    "<tr><td>Oktober-december</td><td>1 300 kr</td><td>Till och med 31 december nästkommande år</td></tr></table>" +
    "<h3>Ungdomar upp till 19 år</h3><p>Ordinarie pris för ungdomar upp till 19 år är 850 kr. Reducerat pris kan förekomma beroende på när under året kortet köps. Kontakta föreningen för aktuellt pris.</p>" +
    "<h2>Stödmedlem</h2><p>För 200 kr per år kan du bli stödmedlem.</p></main>";
  const { admission: [active] } = await readAdmission(id, html);
  assert.equal(active.prices.length, 4);
  assert.equal(active.prices[1], "April-september – 1 000 kr – Till och med 31 december samma år");
  assert.match(active.prices[2], /nästkommande år$/u);
  assert.match(active.prices[3], /850 kr.*Reducerat pris/u);
  assert.match(active.terms[0], /Medlemskap/u);
  assert.equal((await readAdmission(id, html.replace("April-september", "Sommar"))).admission, undefined);
});

test("Ulricehamn café requires the operator's same-building statement and seasonal drop-in", async () => {
  const id = "ulricehamns-kallbadhus";
  const html = '<link rel="canonical" href="https://riddargranden.se/"><h1>Riddargränden</h1>' +
    "<p>Riddargränden ligger numera Mitt i sjön, i samma byggnad som Kallbadhuset i Ulricehamn.</p>" +
    "<p>Sväng förbi på nymalet kaffe med nybakade bullar och kakor.</p><p>Under sommaren håller vi dörrarna öppna för drop-in.</p>";
  const current = await readFilters(id, html);
  assert.equal(current.amenities.cafe.available, true);
  assert.match(current.visit.notes[0], /separat.*sommaren/u);
  assert.equal((await readFilters(id, html.replace("i samma byggnad som", "nära"))).amenities.cafe, undefined);
  assert.equal((await readFilters(id, html.replace("öppna", "stängda"))).amenities.cafe, undefined);
});

test("Högby and Ulricehamn moved visitor pages keep verified contacts, booking and historic source dates", () => {
  const fixtures = ["hogby-spa", "ulricehamns-kallbadhus"].map(id => ({
    id, sections: [structuredClone(venues.find(venue => venue.id === id))],
  }));
  applyReviewedSpas(fixtures);
  applyReviewedContacts(fixtures);
  const [spa, bath] = fixtures.map(f => f.sections[0]);
  assert.equal(spa.url, "https://www.hogbygard.se/spadag");
  assert.equal(spa.spaSource, spa.url);
  assert.equal(spa.factsUrl, spa.url);
  assert.equal(spa.booking[0].url, spa.url + "/boka");
  assert.equal(spa.contact.phone, "072-060 45 60");
  assert.equal(spa.contact.email, "bokning@hogbygard.se");
  assert.equal(spa.contact.phoneSource, "https://www.hogbygard.se/kontakt");
  assert.equal(spa.contact.emailSource, spa.contact.phoneSource);
  assert(!spa.visit.notes.some(note => note.includes("måndagar")));
  const warm = spa.pools.find(pool => pool.name === "Varm inomhuspool");
  assert.equal(warm.temperatureApproximate, 38);
  assert.equal(warm.temperatureSource.checkedAt, "2026-12-17T09:08:00.732Z");
  assert.equal(bath.url, "https://ulricehamnskallbad.se/kallbadhuset/");
  assert.equal(bath.contact.email, "info@ulricehamnskallbad.se");
  assert.equal(bath.contact.emailSource, "https://ulricehamnskallbad.se/medlemskap/");
  assert(!bath.visit.notes.some(note => note.includes("gratis")));
  assert(bath.visitPages.find(page => page.url === "https://ulricehamnskallbad.se/trivselregler/")
    .rules.some(rule => rule.text.includes("under 12 år")));
});

test("Named water temperatures distinguish approximate readings from exact siblings and floor areas", () => {
  const fixtures = [
    ["ekobadet-overtornea", "<p>Ekobadet värms upp av solvärmepaneler och har alltid kring 25 grader varmt i vattnet.</p>",
      { "Utebassäng med barndel": 25 }],
    ["skogas-simhall", "<p>Simhallen har en 25-metersbassäng med fyra banor och en vattentemperatur på cirka 28 grader.</p>",
      { "25 m": 28 }],
    ["hagadal-simhall", "<article><p>Mellanbassängen och Trollgölen är uppvärmd till ca 32-33 grader varje dag. Stora bassängen ligger på ca 28 grader.</p></article>",
      { Mellanbassängen: [32, 33], Trollgölen: [32, 33] }],
    ["korpilombolo-utebad", "<p>Utebad med 2 uppvärmda pooler, badtemperatur ca 22-27 grader beroende på väder, klorerat badvatten</p>",
      { "Stora utomhusbassängen": [22, 27], "Lilla utomhusbassängen": [22, 27] }],
    ["pontusbadet", "<h2>Vattentemperatur</h2><p>Våra bassänger håller en temperatur på omkring 27–28 grader. När det står att lilla bassängen är uppvärmd ligger temperaturen runt 32–33 grader.</p>",
      { "Stora bassängen": [27, 28], "Lilla bassängen": [27, 28] }],
    ["klitterbadet", "<p>För de yngsta barnen har vi en undervisningsbassäng med ett djup på 70–90 cm. Bassängen används både för simskola och lek och håller en behaglig temperatur på cirka 30 grader.</p>" +
      "<p>Bassängen är cirka 65 kvadratmeter stor och håller en temperatur på 30 grader.</p>", { Undervisningsbassäng: 30 }, { Barnbassäng: [30, 30] }],
    ["sjovikens-badanlaggning-atran", "<p>Det finns en 25-meters simbassäng och en 25-meters barnbassäng. Bassängerna har en temperatur på cirka 25 grader.</p>",
      { Motionsbassäng: 25, Barnbassäng: 25 }],
    ["vanningen", "<p>I 25-metersbassängen finns totalt sex banor. Temperaturen är cirka 28 grader.</p>" +
      "<p>I vårt minivattenland är barn upp till sju år är välkomna att leka. Temperaturen är cirka 29 grader.</p>" +
      "<p>Bassängen är öppen för barn under sju år och har särskilda öppettider för allmänheten. Temperaturen är 33–34 grader.</p>",
      { "25-metersbassängen": 28, Minivattenlandet: 29 }, { Undervisningsbassängen: [33, 34] }],
    ["vattenlekpark-grodis", "<h2>Om Grodis</h2><p>I vattenlekparken finns fyra tempererade pooler med ett djup mellan 30 cm och 1 meter. Poolerna håller en temperatur på cirka 23 grader.</p>",
      { "Tempererade lekbassänger": 23 }],
    ["citadellbadet", "<p>Badet är öppet sommartid. Bassängerna är fyllda med renat havsvatten från Öresund och är uppvärmda och håller cirka 25 grader.</p>",
      { "50-metersbassäng": 25, Barnbassäng: 25, Hoppbassäng: 25 }],
    ["iksu-spa", "<ul><li>Baltiska havet är 14 x 10 m och har en varierande vattentemperatur på ca 31-32 grader. Djupet är 1,30 meter.</li></ul>",
      { "Baltiska havet": [31, 32] }],
    ["nastegardsbadet", "<p>Välkommen till Nästegårdsbadet i Kvänum! Vi har en 16x8 meter bassäng med en temperatur runt 31 grader varmt.</p>",
      { Motionsbassäng: 31 }],
    ["arken-art-garden-spa", '<div class="wp-block-group"><h3>Kallkar</h3><p>Temperatur ca 4–7 grader</p></div>', { Kallkar: [4, 7] }],
    ["brosarps-gastgifveri-spa", '<div id="comp-laeemtri"><p>Våra pooler<br>Bubbelpool inomhus, ca 37-38 grader</p></div>', { "Bubbelpool inomhus": [37, 38] }],
    ["varbergs-stadshotell-asia-spa", '<div class="wp-block-group"><h3>Kallkar</h3><p>Om du vågar kan du bada i vårt kallkar som är ca 10-12 grader. Att växla mellan varmt och kallt sätter fart på blodcirkulationen.</p></div>',
      { "Kallkar i Bastuoas": [10, 12] }],
  ];
  for (const [id, body, approximate, exact = {}] of fixtures) {
    const venue = venues.find(v => v.id === id);
    const config = [venue.poolTemperatures].flat().find(c => c.preserveApproximation);
    const source = { url: config.url ?? venue.factsUrl ?? venue.url, checkedAt: stamp };
    const html = '<link rel="canonical" href="' + source.url + '"><main>' + body + "</main>";
    const current = section(id);
    refreshNamedPoolTemperatures(current, undefined, config, html, source);
    for (const [name, value] of Object.entries(approximate)) {
      const match = current.pools.find(p => p.name === name);
      assert.equal(match.temperature, undefined, id);
      assert.deepEqual(match.temperatureApproximate ?? match.temperatureRangeApproximate, value, id);
      assert.deepEqual(match.temperatureSource, source, id);
    }
    for (const [name, value] of Object.entries(exact)) {
      const match = current.pools.find(p => p.name === name);
      assert.deepEqual(match.temperature, value, id);
      assert.equal(match.temperatureApproximate ?? match.temperatureRangeApproximate, undefined, id);
      assert.deepEqual(match.temperatureSource, source, id);
    }
    const fallback = section(id);
    refreshNamedPoolTemperatures(fallback, current, config, undefined, { ...source, checkedAt: "2026-12-31T08:30:00Z" });
    assert.deepEqual(fallback.pools, current.pools, id);
  }
});

test("Named pool evidence can switch precision but conflicting claims never imply an exact guarantee", () => {
  const rule = { preserveApproximation: true, prefixes: { Bad: "Bad: " }, valueOnly: true };
  const entry = { pools: [{ name: "Bad" }] };
  const source = { url: "https://example.test/bad", checkedAt: stamp };
  const update = text => refreshNamedPoolTemperatures(entry, undefined, rule, "<main>" + text + "</main>", source);
  update("<p>Bad: ca. 28-30 grader</p>");
  assert.deepEqual(entry.pools[0].temperatureRangeApproximate, [28, 30]);
  update("<p>Bad: 29 grader</p>");
  assert.deepEqual(entry.pools[0], { name: "Bad", temperature: [29, 29], temperatureSource: source });
  update("<p>Bad: cirka 29 grader</p>");
  assert.deepEqual(entry.pools[0], { name: "Bad", temperatureApproximate: 29, temperatureSource: source });
  update("<p>Bad: cirka 29 grader</p><p>Bad: 29 grader</p>");
  assert.deepEqual(entry.pools[0], { name: "Bad" });
});

test("Gnosjö visitor guidance requires both the public Pluspolare link and the named swimming hall", async () => {
  const venue = venues.find(v => v.id === "tollstorpshallen");
  const rule = venue.visitPages.find(page => page.title === "Pluspolarkortet i Gnosjö");
  const issue = Error("Missing issuer", { cause: { code: "UNABLE_TO_VERIFY_LEAF_SIGNATURE" } });
  const parse = async (target, activity) => {
    const current = section(venue.id);
    const read = url => gnosjoBrowserSource(url, "text", "GET", issue, async path => path === rule.url
      ? "<main><table><tr><td>" + activity + "</td></tr></table></main>"
      : '<main><a href="' + target + '">Anslutna verksamheter</a></main>');
    await refreshRegisteredVisitPages(current, undefined, [rule], read, attempt, today);
    return current.visit;
  };
  assert.deepEqual((await parse(rule.url, "Simhallen")).notes, [rule.rules[0].text]);
  assert.equal(await parse(rule.url + "/other", "Simhallen"), undefined);
  assert.equal(await parse(rule.url, "Sporthallen"), undefined);
  for (const url of [rule.linkedFrom, rule.url]) {
    const never = () => assert.fail("Unreviewed browser navigation");
    assert.equal(gnosjoBrowserSource(url + "?query", "text", "GET", issue, never), undefined);
    assert.equal(gnosjoBrowserSource(url, "text", "POST", issue, never), undefined);
    assert.equal(gnosjoBrowserSource(url, "bytes", "GET", issue, never), undefined);
    assert.equal(gnosjoBrowserSource(url, "text", "GET", Error("404"), never), undefined);
  }
});

test("Municipal visitor PDF exceptions retain a strict byte limit and require the exact PDF response", async () => {
  const fetchBytes = (url, size, type = "application/pdf", status = 200) => {
    const body = new Uint8Array(size);
    body.set(new TextEncoder().encode("%PDF-1.6"));
    const response = new Response(body, { status, headers: { "content-type": type } });
    Object.defineProperty(response, "url", { value: url });
    return readSourceResponse(response, "bytes");
  };
  const urls = ["norsjo-simhall", "landbadet-uddevalla"].map(id =>
    venues.find(v => v.id === id).visitPages.find(page => page.pdfPage).url.split("#")[0]);
  for (const url of urls) {
    assert.equal((await fetchBytes(url, 10_000_001)).length, 10_000_001);
    await assert.rejects(fetchBytes(url + "?extra", 10_000_001), /exceeds/u);
  }
  await assert.rejects(fetchBytes(urls[0], 10_000_001, "text/html"), /exceeds/u);
  await assert.rejects(fetchBytes(urls[0], 10_000_001, "application/pdf", 404), /exceeds/u);
  await assert.rejects(fetchBytes(urls[0], 12_000_001), /exceeds/u);
});

async function visitProof(id, indices, html, previous) {
  const venue = venues.find(v => v.id === id);
  const pages = indices.map(i => venue.visitPages[i]);
  const current = previous ? structuredClone(previous) : section(id);
  await refreshRegisteredVisitPages(current, previous, pages, async () => html, attempt, today);
  return current.visit;
}

test("The Nest overview requires both named public dialogs, the matching hotel and the exact 403", async () => {
  const id = "the-nest-downtown-camper";
  const { visitPages } = venues.find(v => v.id === id);
  const url = "https://www.scandichotels.com/sv/hotell/downtown-camper-by-scandic";
  const html = '<link rel="canonical" href="' + url + '"><main><h1>Downtown Camper by Scandic</h1>' +
    '<a href="?s=amenities">Bekvämligheter</a><a href="?s=wellness">Gym &amp; Wellness</a>' +
    '<div class="sr-only" inert><h2>Bekvämligheter</h2><details><summary>Utomhuspool</summary>' +
    "<ul><li>Poolens längd: 12.4 m</li><li>Poolens bredd: 2.1 m</li><li>Poolens djup: 0.8 m</li></ul></details></div>" +
    '<div class="sr-only" inert><h2>Gym &amp; Wellness</h2><ul><li>Könsneutral bastu</li></ul></div></main>';
  const denied = { status: 403, url, redirected: false };
  const recover = page => recoverNest403(url, denied, "text", {}, async () => ({
    stdout: page + "\n200\t0\t" + url + "\ttext/html; charset=utf-8",
  }));
  const proof = await visitProof(id, [0, 1], await recover(html));
  assert.deepEqual(proof.notes, visitPages.flatMap(page => page.rules.map(rule => rule.text)));
  assert.deepEqual(proof.links.map(link => link.url), [url]);
  const noDimensions = await visitProof(id, [0, 1], html.replace("2.1 m", "2.3 m"));
  assert.deepEqual(noDimensions.notes, [visitPages[1].rules[0].text]);
  for (const invalid of [html.replace(url, url + "/extra"), html.replace("?s=wellness", "?s=other"),
    html.replace("href=\"?s=amenities\"", 'hidden href="?s=amenities"'), html.replace("Utomhuspool", "Inomhuspool"),
    html.replace("Könsneutral bastu", "Bastu"), html.replace("<h1>Downtown", "<h1>Another")]) {
    await assert.rejects(recover(invalid), /Downtown Camper/u);
  }
  const never = () => assert.fail("Unreviewed Scandic retry");
  for (const [target, response, format, method] of [
    [url + "?other", denied, "text", "GET"], [url, { ...denied, status: 500 }, "text", "GET"],
    [url, { ...denied, redirected: true }, "text", "GET"], [url, denied, "bytes", "GET"], [url, denied, "text", "POST"],
  ]) assert.equal(await recoverNest403(target, response, format, { method }, never), undefined);
});

test("Centralbadet collects the public all-hours ten-visit prices with validity and no training fees", async () => {
  const id = "medley-centralbadet";
  const fee = (name, value) => '<li class="price-item"><div class="price-label"><span>' + name +
    '</span></div><div class="price-value">' + value + " kr</div></li>";
  const terms = "Klippkort är giltiga 1 år från inköpsdatumet (avvikelser kan förekomma vid kampanjer).";
  const html = '<div class="toggle-wrapper"><h4>bad alla tider 10ggr</h4><p>' + terms + "</p><ul>" +
    fee("Vuxen", 1170) + fee("Pensionär/student,", 900) + fee("Barn (3-17 år)", 720) +
    "</ul><h4>Träning inkl bad 10ggr</h4><ul>" + fee("Vuxen", 1999) + "</ul></div>";
  const active = await readAdmission(id, html, undefined, 1);
  assert.deepEqual(active.admission[0].prices, ["Vuxen – 1170 kr", "Pensionär/student – 900 kr", "Barn (3-17 år) – 720 kr"]);
  assert.deepEqual(active.admission[0].terms, [terms]);
  const incomplete = html.replace(terms, "");
  assert.equal((await readAdmission(id, incomplete, undefined, 1)).admission, undefined);
  active.admission[0].checkedAt = "2026-12-29T04:30:00Z";
  assert.deepEqual((await readAdmission(id, incomplete, active, 1)).admission, active.admission);
});

test("Högberga breakfast package requires its own live booking link and price, separate from accommodation", async () => {
  const id = "hogberga-gard-havsspa";
  const booking = "66dad3b1-4678-454c-a9f3-ab1afd474cb3";
  const html = '<main><div class="wp-block-cover__inner-container"><h2>Helgfrukost<br>och SPA</h2>' +
    '<div class="price"><p>625 kr pp</p></div><a href="https://boka.hogberga.se/extras/' + booking +
    '?channelid=a9fab1a0-7065-4b22-b722-fa42a73a1217">Boka</a></div><div class="wp-block-cover__inner-container"><h2>Hotellpaket</h2>' +
    '<div class="price"><p>1595 kr pp</p></div></div></main>';
  const current = await readAdmission(id, html);
  assert.deepEqual(current.admission[0].prices, ["625 kr pp"]);
  const visit = await visitProof(id, [0], html);
  assert.equal(visit.notes.length, 1);
  const increase = html.replace("625 kr", "635 kr");
  assert.deepEqual((await readAdmission(id, increase)).admission[0].prices, ["635 kr pp"]);
  assert.deepEqual((await visitProof(id, [0], increase, { id, visit })).notes, []);
  for (const invalid of [html.replace(booking, "other"), html.replace("boka.hogberga.se", "other.test"),
    html.replace("Helgfrukost", "Lunch")]) {
    assert.equal((await readAdmission(id, invalid)).admission, undefined);
    assert.equal(await visitProof(id, [0], invalid), undefined);
  }
});

test("Karlsrobadet and Leksandshallen retain venue guidance while withdrawn regular activity notes expire", async () => {
  const cases = [
    ["karlsrobadet", 2, 1, "<main><h2>Jullovs Öppettider Karlsrobadet (gäller den 21/12-10/1)</h2>" +
      '<div class="wysiwyg"><h2>Kiosk</h2><p>Badet har ingen egen kiosk, men badets besökare kan handla ' +
      "i bowlinghallens bistro när den är öppen.</p></div></main>", "Kiosk"],
    ["leksandshallen", 1, 2, "<main><h1>Simhall</h1><table><caption>Stora bassängens öppettider 21 december - 10 januari.</caption></table>" +
      "<p>Vi på Leksandshallen är badvärdar, inte badvakter. Vi har därför inte alltid bevakning på våra bassänger. " +
      "Det är medföljande vuxen som ansvarar för barnens säkerhet.</p></main>", "Simhall"],
  ];
  for (const [id, index, proof, html, heading] of cases) {
    const { rules, title, url } = venues.find(v => v.id === id).visitPages[index];
    const previous = { id, visit: { notes: [rules[0].text, "Annan information"], links: [{ title, url }] } };
    const visit = await visitProof(id, [index], html, previous);
    assert.deepEqual(visit.notes, ["Annan information", rules[proof].text]);
    assert.deepEqual(visit.links, [{ title, url }]);
    assert.equal(await visitProof(id, [index], html.replace(heading, "Sporthall")), undefined);
  }
});

test("Orbaden reads the current day pass column separately from other child packages and retains outdoor caveats", async () => {
  const id = "orbaden-spa";
  const pages = venues.find(v => v.id === id).visitPages;
  const html = '<main><h1>Dagspa</h1><div class="entry-content">' +
    "<p>Observera även att vi har begränsad tillgänglighet till hjälpmedel vid funktionsvariationer.</p>" +
    "<p>Vid -15°C eller kraftig blåst stängs våra utepooler.</p>" +
    '<div class="wp-block-column"><h2>Enkel spaentré</h2><p>Pris vardag: 495 kr<br>Pris helg: 595 kr</p>' +
    "<p>Barn tom 13 år 250 SEK (gäller under särskilda barntider)</p></div>" +
    '<div class="wp-block-column"><h2>Frukost</h2><p>Barn tom 13 år 375 SEK (gäller under särskilda barntider)</p></div>' +
    '<div class="wp-block-column"><h2>Lyxdag</h2><p>Flyt i vår 35-gradiga mineralsaltpool.</p></div></div></main>';
  const all = pages.slice(0, 2).flatMap(page => page.rules.map(rule => rule.text));
  assert.deepEqual((await visitProof(id, [0, 1], html)).notes, all);
  const updated = html.replace("250 SEK", "260 SEK").replace("375 SEK", "250 SEK");
  assert.deepEqual((await visitProof(id, [0, 1], updated)).notes, all.filter(note => note !== pages[1].rules[1].text));
  assert.equal(await visitProof(id, [1], html.replace("Enkel spaentré", "Företagspaket")), undefined);
});

test("Solviken checks complete adjacent fee rows and the exact pool entry question", async () => {
  const id = "solviken-gamleby";
  const page = venues.find(v => v.id === id).visitPages[0];
  const html = '<main><h1>Solviken</h1><div class="price-list">' +
    '<div class="price-row"><span>2-dagarsentré</span><strong>145 kr/person</strong></div>' +
    '<div class="price-row"><span>10-kort</span><strong>800 kr</strong></div></div>' +
    '<details><summary>Måste alla betala entré?</summary><div class="accordion-content">' +
    "Ja, alla i poolområdet betalar entré, även de som inte badar. Barn under 90 cm går in gratis.</div></details></main>";
  assert.deepEqual((await visitProof(id, [0], html)).notes, page.rules.map(rule => rule.text));
  assert.deepEqual((await visitProof(id, [0], html.replace("10-kort", "Årskort"))).notes, [page.rules[1].text]);
  assert.deepEqual((await visitProof(id, [0], html.replace("betala entré?", "boka tid?"))).notes, [page.rules[0].text]);
});

test("Trelleborg replaces only the superseded citation after confirming the linked 2027 tariff for each bath", async () => {
  const examples = [
    ["trelleborgs-badhus", 6, ["Tabell 4. Entréavgifter till badhus", "Enkel, vuxen (från 18 år) 70 kronor 80 kronor",
      "Morgonbad, enkel 50 kronor 60 kronor"]],
    ["anderslovs-friluftsbad", 7, ["Utomhusbad Anderslöv", "Enkel, vuxen (från 18 år) 50 kronor 65 kronor"]],
  ];
  for (const [id, page, lines] of examples) {
    const rule = venues.find(v => v.id === id).visitPages.find(p => p.pdfPage === page && p.replacesUrl);
    const { title, rules, url, linkedFrom, replacesUrl } = rule;
    assert.equal(url, replacesUrl.replace("/app/uploads/", "/wp-content/uploads/"));
    assert(url.endsWith(".pdf#page=" + page));
    const other = { title, url: "https://example.test/other.pdf" };
    const previous = { id, visit: { notes: rules.map(r => r.text), links: [{ title, url: replacesUrl }, other] } };
    // Supply the extracted page lines separately from the PDF transport.
    const dated = { ...rule, selector: "main p", pdfPage: undefined };
    const parse = async (target, fail) => {
      const current = structuredClone(previous);
      await refreshRegisteredVisitPages(current, previous, [dated], async path => {
        if (path === linkedFrom) return '<main><a href="' + target + '">2027</a></main>';
        assert.equal(path, url);
        if (fail) throw Error("Unavailable");
        return "<main><p>" + lines.join("</p><p>") + "</p></main>";
      }, attempt, today);
      return current.visit;
    };
    assert.deepEqual(await parse(url.split("#")[0]), { notes: previous.visit.notes, links: [other, { title, url }] });
    assert.deepEqual(await parse(url, true), previous.visit);
    assert(!(await parse(replacesUrl)).links.some(link => link.url === url));
  }
});

test("Loka Brunn public package charges retain the named audience, weekday restrictions and family tiers", async () => {
  const id = "loka-brunn-vattensalongen";
  const values = [
    ["morgonpaket frukost & spa", "Lovfria vardagar tisdag – fredag, 695 kr/person."],
    ["Dagspa heldag vardag", "Lovfria vardagar tisdag – torsdag, 995 kr/person."],
    ["Dagspa vardag förmiddag", "Lovfria vardagar tisdag – fredag, 750 kr/person."],
    ["Dagspa vardag eftermiddag", "Lovfria vardagar måndag – torsdag, 795 kr/person."],
    ["Dagspa weekend", "Fredag och söndag 995 kr/person", "Lördag 1 095 kr/person"],
    ["familjedagspa", "Vuxen 895 kr", "Barn 595 kr"],
  ];
  const html = "<article><h1>Dag &amp; kvällspa</h1>" + values.map(([label, ...prices]) =>
    '<div class="wp-block-column"><h4>' + label + "</h4><p>" + (prices.length === 2 ? "Pris:<br>" : "") +
    prices.join("<br>") + "</p><ul><li>Entré till pool &amp; sparelaxen i Vattensalongen 08.00-12.00</li></ul></div>").join("") +
    '<div class="wp-block-column"><h4>familjedagspa</h4><p>Vuxen 100 kr</p></div></article>';
  const expected = values.flatMap(([label, ...prices]) => prices.map(price => label + " – " + price));
  const active = await readAdmission(id, html);
  assert.deepEqual(active.admission[0].prices, expected);
  const invalid = html.replace("Lördag 1 095 kr/person", "Söndag 1 095 kr/person");
  assert.equal((await readAdmission(id, invalid)).admission, undefined);
  active.admission[0].checkedAt = "2026-12-29T04:30:00Z";
  assert.deepEqual((await readAdmission(id, invalid, active)).admission, active.admission);
});

test("BookVisit reservation links must identify the visible offer and seller without creating a fixed price", async () => {
  for (const id of ["varbergs-stadshotell-asia-spa", "loka-brunn-vattensalongen", "varbergs-kusthotell-spa"]) {
    const index = admissions[id].findIndex(rule => rule.format === "bookVisitLink");
    const { card, title, pageTitle, url, product, match, canonical } = admissions[id][index];
    const head = '<title>' + pageTitle + '</title><link rel="canonical" href="' + canonical + '">';
    const offer = card ? '<a href="' + card + '"><h2>' + product + "</h2></a>"
      : "<div><h1>" + product + "</h1><p>" + match + ".</p></div>";
    const visible = '<main><template id="B:2"></template></main><div hidden id="S:2">' + offer +
      '</div><script>$RC("B:2","S:2")</script>';
    const active = await readAdmission(id, head + visible, undefined, index);
    assert.deepEqual(active.admission, [{ title, url, checkedAt: stamp, prices: [], terms: [] }]);
    for (const invalid of [head.replace(canonical, "https://example.test/") + visible, head + visible.replace("B:2", "B:3"),
      head + visible.replace(product, "Bröllopspaket"), head + visible.replace(card ?? match, "other"),
      head.replace(pageTitle, "404") + visible]) {
      assert.equal((await readAdmission(id, invalid, undefined, index)).admission, undefined);
    }
  }
});

test("Ornö Båtvarv café must be located in the same named harbour as the rental sauna", async () => {
  const id = "orno-batvarvs-bastu";
  const url = "https://www.stockholmarchipelagotrail.com/sv/section/etapp-orno/";
  const html = '<link rel="canonical" href="' + url + '"><main><h1>Ornö</h1><p>På Sundby finns ett café.</p>' +
    "<p>Längst in i Brunnsviken, i närheten av Lättinge finns Ornö Båtvarv där det finns små campingstugor, " +
    "gästhamn, en Microbutik och ett litet café. Dessutom finns bastu och cyklar att hyra.</p></main>";
  const current = await readFilters(id, html);
  assert.deepEqual(current.amenities.cafe, { available: true, source: { url, checkedAt: stamp } });
  assert.equal((await readFilters(id, html.replace("Ornö Båtvarv", "Sundby"))).amenities.cafe, undefined);
});

async function registeredFilterProof(id, select, html, date = today) {
  const venue = venues.find(v => v.id === id);
  const pages = [venue.amenitiesPage, ...(venue.amenitiesPages ?? [])].filter(page => page && select(page));
  assert(pages.length > 0);
  const current = { ...section(id), sources: {} };
  await refreshRegisteredAmenityPages(current, undefined, venue, pages, async () => html, attempt, stamp, date);
  return current;
}

test("Rådahallen municipal list separates the rehabilitation pool from the lap pool and supports only named amenities", async () => {
  const id = "radahallen";
  const url = "https://mellerud.se/uppleva-och-gora/bad-och-simhall/";
  const html = "<title>Bad och simhall - Melleruds kommun</title><h1>Bad och simhall</h1><div><h2>Simhall</h2>" +
    "<p>Rådahallen i Mellerud är en sport och simhall, som är fullutrustad.</p><ul>\n<li>25 meters simbassäng</li>\n" +
    "<li>Varmvattenbassäng/rehabbassäng (uppvärmd till 35 grader året runt)</li>\n<li>Bubbelpool</li>\n<li>Bastu</li>\n" +
    "<li>Anpassade omklädningsrum (taklift till bassänger)</li>\n" +
    "<li>Simundervisning, babysim, 2-5:års simskola, simskola och sommarsimskola</li>\n</ul></div>";
  const water = await readFilters(id, html);
  assert.deepEqual(water.pools[1].temperature, [35, 35]);
  assert.deepEqual(water.pools[1].temperatureSource, { url, checkedAt: stamp });
  assert.equal(water.pools[0].temperatureSource, undefined);
  const registered = page => registeredFilterProof(id, rule => rule.url === url, page);
  const published = await registered(html);
  for (const key of ["babysim", "hotTub", "sauna", "accessible"]) {
    assert.deepEqual(published.amenities[key], { available: true, source: { url, checkedAt: stamp } });
  }
  assert.deepEqual(published.visit.notes, ["Tillgänglighet – Det finns anpassade omklädningsrum."]);
  assert.equal((await registered(html.replace("babysim, ", ""))).amenities.babysim, undefined);
  assert.equal((await registered(html.replace("<li>Simundervisning", "<li hidden>Simundervisning"))).amenities.babysim, undefined);
  assert.equal((await readFilters(id, html.replace("Rådahallen", "Sporthallen"))).pools[1].temperatureSource, undefined);
});

test("Åkerbobadet indoor pool keeps the school-year terms and kiosk evidence separate from the summer pool", async () => {
  const id = "akerbobadet";
  const url = "https://www.borgholm.se/akerbobadet/";
  const html = '<title>Åkerbobadet - Borgholms kommun</title><link rel="canonical" href="' + url + '">' +
    '<section class="page-content"><h1>Åkerbobadet</h1><h2>Inomhusbassäng</h2>' +
    "<p>Inomhusbassängen är 12,5 meter och vattnet är 33 grader varmt. Den är öppen under skolåret och vi öppnar efter sommaren, vecka 36.</p>" +
    "<p>Poolen och kiosken stänger 30 min tidigare.</p><h2>Utomhusbassäng</h2>" +
    "<p>Sommartid har vi en uppvärmd utomhusbassäng som är 25 meter och en plaskpool. Det finns omklädningsrum, duschar och kiosk.</p></section>";
  const s = await readFilters(id, html);
  assert.deepEqual(s.pools[0].temperature, [33, 33]);
  assert.deepEqual(s.pools[0].temperatureSource, { url, checkedAt: stamp });
  assert.equal(s.visit.notes.length, 1);
  assert.match(s.visit.notes[0], /skolåret.*vecka 36/u);
  const changed = await readFilters(id, html.replace("vecka 36", "vecka 37"));
  assert.equal(changed.visit, undefined);
  assert.equal((await readFilters(id, html.replace("12,5 meter", "25 meter"))).pools[0].temperatureSource, undefined);
  const cafe = async page => (await registeredFilterProof(id, rule => rule.keys?.includes("cafe"), page)).amenities.cafe;
  assert.equal((await cafe(html)).available, true);
  assert.equal((await cafe(html.replace("30 min tidigare", "30 minuter innan stängningstid"))).available, true);
  assert.equal((await cafe(html.replace("30 min tidigare", "30 minuter tidigare"))).available, true);
  assert.equal(await cafe(html.replace("Poolen och kiosken", "Poolen")), undefined);
});

test("Åkerbobadet seasonal charges keep the child concession separate from the January 2027 tariff change", async () => {
  const id = "akerbobadet";
  const concession = "Åkerbobadet erbjuder gratis inträde för barn under 12 år den sista fredagen i månaden till och med maj 2027. " +
    "Varmt välkomna på fredagsmys, lek och plask.";
  const row = cells => "<tr>" + cells.map(c => "<td>" + c + "</td>").join("") + "</tr>";
  const html = '<section class="page-content"><h1>Åkerbobadet</h1><p>' + concession + "</p><h2>Priser 2027</h2><table>" +
    row(["Åkerbobadet", "september-maj", "juni-augusti"]) + row(["Vuxna", "65 kronor", "65 kronor"]) +
    row(["Barn", "60 kronor", "55 kronor"]) + row(["Pensionärer", "60 kronor", "55 kronor"]) +
    row(["Vattengymnastik", "70 kronor", "75 kronor"]) + row(["Rabattkort 10 bad", "", ""]) +
    row(["Barn", "470 kronor", "470 kronor"]) + "</table><p>" + concession + "</p></section>";
  const tariffs = async (date, page = html) => {
    const current = section(id);
    await refreshAdmission([{ name: id, sections: [current] }], admissions, new Map(), async () => page, attempt,
      date + "T09:00:00Z", date);
    return current.admission.flatMap(item => item.prices);
  };
  assert.deepEqual(await tariffs("2026-12-30"), [concession]);
  assert.deepEqual(await tariffs("2026-12-30", html.replaceAll("barn under 12", "barn under 10")), []);
  const active = await tariffs("2027-01-01");
  assert.equal(active.length, 7);
  assert(active.includes("Barn (september-maj) – 60 kronor"));
  assert(active.includes("Barn (juni-augusti) – 55 kronor"));
  assert(!active.some(line => line.includes("470")));
  assert.deepEqual(await tariffs("2027-06-01"), active.slice(1));
  assert.deepEqual(await tariffs("2028-01-01"), []);
});

test("Loka Brunn yoga evidence is tied to the dated public day spa product including entry", async () => {
  const id = "loka-brunn-vattensalongen";
  const product = "https://boka.lokabrunn.se/extras/c3c8e705-76ad-4a14-9940-750c4f8047d6?channelid=1";
  const html = "<title>Sun &amp; Moon Yoga 4 april 2027 – Loka Brunn</title>" +
    '<article><h1>Sun &amp; Moon Yoga – dagspa söndag</h1><div class="meta">söndag 4 april 09:30 -söndag 4 april 16:00</div>' +
    '<ul><li>Spaentré</li><li>Mjuk lymfyoga</li></ul><a href="' + product + '">Gå till bokning</a></article>';
  const classes = async (page, date) =>
    (await registeredFilterProof(id, rule => rule.keys?.includes("classes"), page, date)).amenities.classes;
  assert.deepEqual(await classes(html, "2027-04-04"), {
    available: true, source: { url: "https://lokabrunn.se/event/sun-moon-yoga-4/", checkedAt: stamp },
  });
  assert.equal(await classes(html, "2027-04-05"), undefined);
  for (const invalid of [html.replace("2027", "2026"), html.replace("Spaentré", "Fika"), html.replace(product, "/brunch"),
    html.replace("<article>", "<article hidden>")]) assert.equal(await classes(invalid), undefined);
});

test("The Gnosjö visitor guide confirms named bathroom, entrance and parking facts together", async () => {
  const id = "tollstorpshallen";
  const guide = "https://gnosjo.se/uppleva-och-gora/tillganglighetsguide";
  const hall = "https://www.gnosjo.se/uppleva-och-gora/tollstorpshallen";
  const guideHtml = "<main><h1>Tillgänglighetsguide</h1><h2>Töllstorpshallen</h2><p>Fritidsvägen 6. Dörröppnare.</p>" +
    "<ul><li>Handikappanpassad toalett</li><li>Markerad handikapparkering</li></ul><h2>Annan hall</h2>" +
    "<p>Markerad handikapparkering</p></main>";
  const hallHtml = "<main><h1>Töllstorpshallen</h1><p>Välkommen till Töllstorphallens cafeteria, vi har ett brett sortiment med fika och lunch.</p>" +
    "<p>Välkommen till Töllstorps rehab och relax.</p></main>";
  const issue = Error("Missing issuer", { cause: { code: "UNABLE_TO_VERIFY_LEAF_SIGNATURE" } });
  for (const [url, html] of [[guide, guideHtml], [hall, hallHtml]]) {
    const page = await gnosjoBrowserSource(url, "text", "GET", issue, async path => path === url ? html : assert.fail());
    const current = await registeredFilterProof(id, rule => rule.url === url, page);
    const key = url === guide ? "accessible" : "cafe";
    assert.deepEqual(current.amenities[key], { available: true, source: { url, checkedAt: stamp } });
    assert.equal(gnosjoBrowserSource(url + "/other", "text", "GET", issue, () => assert.fail()), undefined);
  }
  const missing = await registeredFilterProof(id, rule => rule.url === guide, guideHtml.replace("Markerad handikapparkering", "Parkering"));
  assert.equal(missing.amenities.accessible, undefined);
});

test("Solviken café and Karlsrobadet diving tower use current first-party markers beyond a holiday schedule", async () => {
  const proof = async (id, key, page) =>
    (await registeredFilterProof(id, rule => rule.keys?.includes(key), page)).amenities[key];
  const cafe = "<main><h1>Solviken</h1><h3>Mat och café</h3><p>Pizza, churros och glass – utan att lämna poolkanten.</p></main>";
  assert.equal((await proof("solviken-gamleby", "cafe", cafe)).available, true);
  assert.equal(await proof("solviken-gamleby", "cafe", cafe.replace("Mat och café", "Grannhotellet")), undefined);
  const tower = "<main><h1>Karlsrobadet</h1><p>På Karlsrobadet finns något för hela familjen. " +
    "Här kan du utmana dig själv i hopptornet, leka i äventyrsbadet, simma längder i motionsbassängen.</p></main>";
  const venue = venues.find(v => v.id === "karlsrobadet");
  assert.deepEqual(await proof(venue.id, "divingTower", tower), { available: true, source: { url: venue.url, checkedAt: stamp } });
  assert.equal(await proof(venue.id, "divingTower", tower.replace("hopptornet", "simhallen")), undefined);
});
