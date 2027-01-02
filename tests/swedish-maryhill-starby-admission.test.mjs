import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseMaryhillPassTerms, parseStarbyDepartureAddon } from "../scripts/maryhill-starby-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(await readFile(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const maryhill = "maryhill-estate-pool-club", starby = "starby-spa";
const passes = rules[maryhill].filter(rule => rule.format === "maryhillPassTerms"), addon = rules[starby].find(rule => rule.format === "starbyDepartureAddon");
const conditions = [
  ["Morning Pass är bokningsbart i mån av plats, alla dagar kl 08:15-11:15",
    "Vi har 16-års åldersgräns i Pool Club i målsmans sällskap. Barn är dock välkomna under höstlov (v 42 + 44), jullov, sportlov (v 6-9) samt påsklov på morgonpasset."],
  ["Day Pass är bokningsbart i mån av plats, alla dagar kl 11:30-14:30",
    "Vi har 16-års åldersgräns i Pool Club i målsmans sällskap. Yngre barn är dock välkomna i den stora Resort poolen då den är öppen, mellan maj-september."],
  ["Evening Day Pass är bokningsbart i mån av plats, alla dagar kl 19:00-22:00",
    "Vi har 16-års åldersgräns i Pool Club i målsmans sällskap. Barn är dock välkomna i stora Resort poolen då den är öppen, maj-september."],
];
const productPage = (i) => {
  const rule = passes[i];
  return '<html><head><link rel="canonical" href="' + rule.url.split("?")[0].replace("/se/extras/", "/sv/extras/") +
    '"></head><body><aside>Totalpris: 0 SEK</aside><main><div><h1>' + rule.title +
    '</h1><p>' + conditions[i][0] + '</p><p>Priser i kalendern är per person. Lån av badlakan, badrock och tofflor ingår.</p>' +
    '<p>Avbokning måste ske senast 24h innan ankomst.</p><p>' + conditions[i][1] + '</p></div></main></body></html>';
};
const spaPage = '<html><head><link rel="canonical" href="' + addon.url +
  '"></head><body><main><div class="starby-faq__item"><button id="q-1" class="starby-faq__question" ' +
  'aria-controls="a-1" aria-expanded="false">Kan vi utnyttja spat dagen vi åker hem?</button>' +
  '<div class="starby-faq__answer" id="a-1" role="region" aria-labelledby="q-1" hidden>' +
  '<div class="starby-faq__answer-inner"><p>Extra spa går absolut att lägga till dagen man åker!<br>' +
  'Det finns tillgängligt att boka till de dagarna som spa har öppet på morgonen.<br>' +
  'Det går endast att lägga till om man redan har haft en bokad spa tid hos oss, då tillkommer en extra kostnad på 95:-/person för spa mellan 9.00-11.00.<br>' +
  'Detta kan man lägga till direkt vid bokningstillfället för att ha garanterade platser på morgonen. Men det går även att boka till i receptionen.' +
  '</p></div></div></div></main></body></html>';

test("Maryhill passes preserve individually published clocks, conditions and no selected or fixed price", () => {
  assert.deepEqual(passes.map(rule => rule.pass), ["morning", "day", "evening"]);
  const products = passes.map((rule, i) => parseMaryhillPassTerms(productPage(i), rule));
  assert.deepEqual(products.map(p => p.prices), [[], [], []]);
  assert.match(products[0].terms[0], /08.15–11.15.*vecka 42 och 44.*vecka 6–9.*påsklov/);
  assert.match(products[1].terms[0], /11.30–14.30.*Resort Pool.*maj–september/);
  assert.match(products[2].terms[0], /19.00–22.00.*Resort Pool.*maj–september/);
  assert.ok(products.every(p => p.terms[1].includes("kalenderpriset är per person") && p.terms[2].includes("24 timmar")));
  assert.throws(() => parseMaryhillPassTerms(productPage(1), passes[0]), /conditions/);
  assert.throws(() => parseMaryhillPassTerms(productPage(0).replace("16-års","18-års"),passes[0]), /conditions/);
  assert.throws(() => parseMaryhillPassTerms(productPage(0).replace("16-års","<del>16-års</del>"),passes[0]), /conditions/);
  assert.throws(() => parseMaryhillPassTerms(productPage(0).replace("<p>Morning Pass","<p hidden>Morning Pass"),passes[0]), /conditions/);
  assert.throws(() => parseMaryhillPassTerms(productPage(0).replace("08:15-11:15","08:15-12:15"),passes[0]), /conditions/);
  assert.throws(() => parseMaryhillPassTerms(productPage(0),{...passes[0],url:"https://example.test/"}), /rule/);
});

test("Starby departure supplement needs an exact visible-controlled public FAQ and all terms", () => {
  const product = parseStarbyDepartureAddon(spaPage, addon);
  assert.deepEqual(product.prices, ["Tillval extra spa kl. 09–11 på avresedagen – 95 kr/person"]);
  assert.match(product.terms[0], /Endast efter en redan bokad spatid.*öppet på morgonen.*ordinarie dagspaentré ingår inte/);
  for (const html of [
    spaPage.replace("95:-/person","85:-/person"),
    spaPage.replace("en bokad spa tid", "en bokad behandling"),
    spaPage.replace('aria-controls="a-1"','aria-controls="other"'),
    spaPage.replace('aria-labelledby="q-1"','aria-labelledby="other"'),
    spaPage.replace('<button id="q-1"', '<button hidden id="q-1"'),
    spaPage.replace('<main>', '<main hidden>'),
    spaPage.replace("95:-/person", "<del>95:-/person</del>"),
  ]) assert.throws(() => parseStarbyDepartureAddon(html,addon), /FAQ|terms/);
});

test("admission collector attaches only exact facilities and preserves existing hours; no price for Maryhill or Starby ordinary pass", async () => {
  assert.equal(rules[maryhill].filter(rule => rule.format === "bookvisitCalendar158").length, 1);
  assert.ok(rules[maryhill].find(rule => rule.format === "bookvisitCalendar158").validFrom > "2027-01-01");
  const hours = [{label:"Pool Club",kind:"swim",week:[null,null,null,null,null,null,null]}];
  const facilities = [{id:maryhill,sections:[{id:maryhill,hours:structuredClone(hours)}]},
    {id:starby,sections:[{id:starby}]}, {id:"wrong",sections:[{id:maryhill}]}];
  const fixture = new Map(passes.map((rule,i)=>[rule.url,productPage(i)]));
  fixture.set(addon.url,spaPage);
  fixture.set(rules[starby][0].url,"<main>Dagspa</main>");
  const attempted=[];
  const attempt=async(_,run)=>{try{return await run();}catch(e){attempted.push(e.message);}};
  await refreshAdmission(facilities,rules,new Map(),async url=>{
    if(!fixture.has(url))throw Error("unexpected request");
    return fixture.get(url);
  },attempt,"2027-01-01T10:00:00Z","2027-01-01");
  const [m,s,w]=facilities.map(f=>f.sections[0]);
  assert.deepEqual(m.hours,hours);
  assert.deepEqual(m.admission.map(a=>a.prices),[[],[],[]]);
  assert.equal(s.admission.filter(a=>a.prices.length).length,1);
  assert.equal(s.admission.find(a=>a.prices.length).title,addon.title);
  assert.equal(w.admission,undefined);
  assert.ok(attempted.filter(t=>t.includes("Incorrect Maryhill")).length===3);
});
