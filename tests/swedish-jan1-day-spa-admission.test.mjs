import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseBillingehusDaySpaAdmission, billingehusDaySpaUrl } from "../scripts/billingehus-day-spa-admission.mjs";
import { parseElementsUmeaAdmission, elementsUmeaCatalogue } from "../scripts/elements-umea-admission.mjs";
import { parseBarnensGard2027Admission, barnensGardAdmissionUrl } from "../scripts/barnens-gard-2027-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(await readFile(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const page = (url, title, body) => '<html><head><title>' + title + '</title><link rel="canonical" href="' + url + '"></head><body>' + body + '</body></html>';

const billing = page(billingehusDaySpaUrl, "Hela dig, hela dagen | Billingehus | Du hör hemma på toppen",
  '<main><h1>Hela dig, Hela dagen</h1><h2>Avkoppling</h2><ul><li>En hel dag på spa från kl. 09.00*</li><li>Aktivitetsklasser</li><li>En lunch på Sandbergs</li><li>Lån av badrock, tofflor och handduk.</li></ul>' +
  '<p>Pris: 950–1450:-/person</p><p>*Observera att Elevation Spa är tillgängligt först från kl. 14.00 tisdag–fredag. Övriga dagar från kl 09.00.</p>' +
  '<p>Under sommar och utvalda skollov har vi ”Lovfrid” då familjer med barn välkomnas till Earth Spa kl. 9–13. Elevation Spa har alltid 15-årsgräns.</p><h2>Vanliga frågor och svar</h2><p>Pris: 99–199:-/person</p></main>');
test("Billingehus package preserves exact Elevation access, duration, age, and ignores unrelated FAQ prices", () => {
  const rule = rules["billingehus-elevation-spa"][0];
  const parse = html => parseBillingehusDaySpaAdmission(html, rule);
  assert.deepEqual(parse(billing).prices, ["Hela dig, hela dagen – 950–1 450 kr/person"]);
  assert.match(parse(billing).terms[0], /14 tisdag–fredag.*15-årsgräns/);
  assert.throws(() => parse(billing.replace("Elevation Spa är tillgängligt", "Earth Spa är tillgängligt")), /scope/);
  assert.throws(() => parse(billing.replace("<p>Pris:", "<p hidden>Pris:")), /price range/);
  assert.throws(() => parse(billing.replace("950–1450", "1450–950")), /price range/);
});

const elementRules = rules["elements-spa-umea"];
const element = (rule, amount, description = "Clarion Hotel Umeå erbjuder inomhuspool.") => page(rule.url, "SPA · Clarion Hotel Umeå",
  '<h1>' + rule.heading + '</h1><li><span>Lasts 2 hours</span></li><p>' + description + '</p><div class="react-availability-check"><div class="text-gray-500 text-sm flex-1">From SEK ' + amount + '.00</div></div>');
test("Elements Umeå does not confuse standard, hotel-guest, member or child starting rates", () => {
  assert.deepEqual(parseElementsUmeaAdmission(element(elementRules[0], 300), elementRules[0]).prices, ["Ordinarie spaentré, 2 timmar – från 300 kr"]);
  assert.deepEqual(parseElementsUmeaAdmission(element(elementRules[1], 200), elementRules[1]).prices, ["Hotellgäst, 2 timmar – från 200 kr"]);
  assert.throws(() => parseElementsUmeaAdmission(element(elementRules[0], 300), elementRules[1]), /identity/);
  assert.throws(() => parseElementsUmeaAdmission(element(elementRules[2], 150), elementRules[2]), /audience/);
  assert.deepEqual(parseElementsUmeaAdmission(element(elementRules[2], 150, "Clarion Hotel Umeå erbjuder inomhuspool; uppvisa ditt medlemskap vid ankomst"), elementRules[2]).prices, ["Strawberry-medlem, 2 timmar – från 150 kr"]);
  const child = element(elementRules[3], 100, "Välkommen till Elements Spa. Vår pool tillsammans med er vuxna. Barn badar i vår pool tillsammans med er vuxna fredag till söndag, mellan klockan 10:00 och 14:00. Detta gäller för barn i åldrarna 4 till 12 år.");
  assert.deepEqual(parseElementsUmeaAdmission(child, elementRules[3]).prices, ["Barn 4–12 år, 2 timmar – från 100 kr"]);
  assert.throws(() => parseElementsUmeaAdmission(child.replace("4 till 12", "2 till 14"), elementRules[3]), /audience/);
  assert.throws(() => parseElementsUmeaAdmission(element(elementRules[0], 300).replace('class="react-availability-check"', 'hidden class="react-availability-check"'), elementRules[0]), /fee/);
});
const barn = page(barnensGardAdmissionUrl, "Priser & biljetter | BarnensGård",
  '<h1>Priser & biljetter 2027</h1><div class="b43-opening">☀️ Sommaren 2027 12 juni – 15 augusti 10.00–18.00 Stängt midsommarafton, 25 juni.</div>' +
  '<div class="b43-body"><h2>Valfri dag</h2><del>299 kr</del><div class="b43-price">160 kr</div><a href="/kop-valfri-dag/">Köp valfri dag →</a></div>' +
  '<div class="b43-body"><h2>Säsongskort</h2><div class="b43-price">1390 kr</div></div>' +
  '<details><summary>Vad ingår i biljetten?</summary><p>Entré till hela Karlskrona Sommarland Barnens Gård med vattenlandet, leklandet och våra gårdsdjur. Parkering, mat och vissa tilläggsaktiviteter betalas separat.</p></details>' +
  '<details><summary>Hur fungerar valfri dag?</summary><p>Köp biljetten nu och välj besöksdag senare under sommarsäsongen 2027 enligt biljettvillkoren och i mån av plats.</p></details>');
test("Barnens Gård publishes only the current prepaid single-day ticket, not struck-out or unannounced day rates", () => {
  const rule = rules["barnens-gard-vattenland"].find(r => r.format === "barnensGard2027");
  const parse = html => parseBarnensGard2027Admission(html, rule);
  assert.deepEqual(parse(barn).prices, ["Valfri dag 2027 (förköp) – 160 kr/biljett"]);
  assert.throws(() => parse(barn.replace("vattenlandet, ", "")), /terms/);
  assert.throws(() => parse(barn.replace("Priser & biljetter 2027", "Priser & biljetter 2026")), /season/);
  assert.throws(() => parse(barn.replace("/kop-valfri-dag/", "/kop-sasongskort/")), /bookable/);
  assert.throws(() => parse(barn.replace('class="b43-price">160', 'aria-hidden="true" class="b43-price">160')), /bookable/);
});
test("Admission collection scopes exact facilities, excludes expired season and verifies active product catalogue", async () => {
  const id = "billingehus-elevation-spa", wrong = {id:"wrong", name:"Wrong", sections:[{id}]};
  const failures = [];
  const attempt = async (label, run) => { try { return await run(); } catch(error) { failures.push(error.message); } };
  await refreshAdmission([wrong], rules, new Map(), async () => billing, attempt, "2027-01-01T00:00:00Z", "2027-01-01");
  assert.equal(wrong.sections[0].admission, undefined);
  assert.match(failures[0], /Incorrect Billingehus/);
  const elements = {id:"elements-spa-umea", name:"Elements", sections:[{id:"elements-spa-umea"}]};
  const linked = "<a href='" + elementRules[0].url + "'>Entré</a>";
  await refreshAdmission([elements], rules, new Map(), async (url) => url === elementsUmeaCatalogue ? linked : element(elementRules[0],300), attempt, "2027-01-01T00:00:00Z", "2027-01-01");
  assert.equal(elements.sections[0].admission.length, 1);
  assert.equal(elements.sections[0].admission[0].prices.length, 1);
  const barnId = "barnens-gard-vattenland", venue = {id:barnId, name:"Barnens", sections:[{id:barnId}]};
  await refreshAdmission([venue], rules, new Map(), async () => barn, attempt, "2027-08-16T00:00:00Z", "2027-08-16");
  assert.ok(venue.sections[0].admission.every(offer => offer.prices.length === 0));
});

import { parseExperiumAnnualAdmission, collectWineryDaycationAdmission, parseStrandbadenMorningAdmission } from "../scripts/swedish-resort-public-products.mjs";
const experiumRule = rules["experium-aventyrsbad"].find(r=>r.format==="experiumAnnual");
const skistarTable = (prices) => '<table><tr><th>Vuxen</th><th>Senior (65+)</th><th>Ungdom (7–17)</th><th>Barn (3–6)</th><th>Familj (två vuxna, två barn/ungdomar)</th></tr><tr>' + prices.map(price=>'<td>'+price+' SEK</td>').join('') + '</tr></table>';
const skistar = page(experiumRule.url, "Experium Äventyrsbad i Sälen | För hela familjen",
  '<main><h1>Experium äventyrsbad</h1><button class="c-collapse__toggle" aria-controls="annual">Experiumkort – badkort och priser</button><div class="c-collapse__body" id="annual"><p>Bada så mycket du vill under ett helt år!</p>' +
  '<p>Med Experiumkortet har du tillgång till både äventyrsbadet och morgonsim.</p>'+skistarTable(["2 200","1 750","1 750","1 100","4 800"]) +
  '<p>Årsbadkortet är giltigt i 12 månader från inköpsdatum. Folkbokförda i kommunen har 25 % rabatt på årsbadkortet.</p><h2>Höstbadkort</h2>'+skistarTable(["725","575","575","365","1 600"]) +
  '<p>Villkor: Experiumkortet köps på plats på Experium. Kortet är personligt och spa ingår inte. Alla besök måste förbokas med den kampanjkod du får vid köp. Du får ta del av fullständiga villkor i samband med köp.</p></div></main>');
test("Experium annual card does not apply autumn, ordinary single-visit, or separate spa rates", () => {
  const parse = html => parseExperiumAnnualAdmission(html,experiumRule);
  const a = parse(skistar);
  assert.equal(a.prices.length,5);
  assert.equal(a.prices[0],"Årsbadkort Vuxen – 2 200 kr");
  assert.doesNotMatch(a.prices.join(" "), /725/);
  assert.match(a.terms[0],/Spa ingår inte.*enstaka besök/);
  assert.throws(()=>parse(skistar.replace("12 månader","6 månader")),/terms/);
  assert.throws(()=>parse(skistar.replace("Höstbadkort", "Övriga priser")),/boundaries/);
  assert.throws(()=>parse(skistar.replace("<th>Vuxen", "<th>Barn")),/columns/);
});

const wineryRule = rules["the-winery-hotel-rooftop-pool"][0];
const wineryDetail = "https://www.thewineryhotel.se/erbjudanden/winery-daycation";
const wineryOffer = page(wineryRule.url, "Våra bästa hotellerbjudanden | The Winery Hotel",
  '<a href="'+wineryDetail+'"><h2>Winery Daycation</h2><p>Tillgång till vår rooftop pool och tvårätterslunch i vår italienska trattoria Gallo Nero ingår.</p><p>Från 1025 kr/pers</p></a>' +
  '<a href="/erbjudanden/hotel"><p>Från 550 kr/pers</p></a>');
const wineryProof = page(wineryDetail, "Winery Daycation | The Winery Hotel",
  '<h1>Paketerbjudande: Winery Daycation</h1><li>Tillgång till takterrass, rooftop pool och gym</li><li>Tvårätterslunch i vår italienska trattoria Gallo Nero (valfri varmrätt samt val av förrätt eller efterrätt)</li>' +
  '<p>NB: Barn är välkomna att bada i poolen varje dag fram till klockan 12.00. Därefter är poolen endast öppen för vuxna och ungdomar över 16 år.</p><a>BOKA WINERY DAYCATION</a>');
test("Winery daycation requires exact priced public product and rooftop pool inclusion, not unrelated hotel offers", async () => {
  const collect = (offer = wineryOffer, proof = wineryProof) => collectWineryDaycationAdmission(wineryRule, async url => url===wineryRule.url ? offer : proof);
  assert.deepEqual((await collect()).prices,["Winery Daycation – från 1 025 kr/person"]);
  await assert.rejects(collect(wineryOffer.replace("1025", "gratis")), /card/);
  await assert.rejects(collect(wineryOffer, wineryProof.replace("rooftop pool","gym")),/proof/);
  await assert.rejects(collect(wineryOffer.replace("<p>Från 1025", "<p hidden>Från 1025")),/card/);
});

const strandRule = rules["falkenberg-strandbad"].find(r=>r.format==="strandbadenMorning");
const strand = page(strandRule.url,"Day Retreat | En härlig dag med poolhäng | Falkenberg Strandbad®",
  '<h1>Dagspa i Falkenberg</h1><div class="fusion-builder-row inner-row"><h4><span class="title-text">Morning Retreat</span></h4><p>Starta dagen lugnt &amp; stillsamt i vår Pool Club! Tid: 09:00 – 12:00</p></div>' +
  '<div class="fusion-builder-row inner-row"><h4><span class="title-text">Månadskort på Morning Retreat</span></h4><p>Ge dina morgnar i en magisk start på Strandbaden<br>Månadskort: 545 kr / 30 dagar.</p><p>Köp i receptionen</p></div>');
test("Strandbaden 30-day Morning Retreat card is separated from single day and other pool products", () => {
  const parse = html=>parseStrandbadenMorningAdmission(html,strandRule);
  const a = parse(strand);
  assert.deepEqual(a.prices,["Morning Retreat månadskort – 545 kr/30 dagar"]);
  assert.match(a.terms[0],/09–12.*enstaka dagspass/);
  assert.throws(()=>parse(strand.replace("Månadskort:","Dagspa:")),/price/);
  assert.throws(()=>parse(strand.replace("Pool Club!","Gym!")),/access/);
  assert.throws(()=>parse(strand.replace("30 dagar","45 dagar")),/price/);
});
