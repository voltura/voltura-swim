import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {sommarland2027CardsUrl,sommarland2027CardsProjection,readSommarland2027Cards} from "../scripts/norwegian-sommarland-2027-season-cards.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-bo-sommerland",rule=nordicTicketReviews.get(id).find(r=>r.url===sommarland2027CardsUrl),at="2027-01-01T10:00:00Z";
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const html='<head><title>Bø Sommarland Sesongkort | Platinum, Junior eller andre typer sesongkort</title><link rel="canonical" href="'+sommarland2027CardsUrl+'"></head><main><h1>Sesongkort</h1><h2>Platinum sesongkort 2027</h2><h2>Junior sesongkort 2027</h2><p>Juletilbud</p><p>Husk parkens aldersgrense; Barn under 14 år må være i følge med en voksen person over 18 år.</p>'+
'<div class="block-card"><h2>Andre sesongkort 2027</h2><h2>Honnør og funksjonsnedsatt</h2><p>Honnør er for deg som enten er over 60 år, eller som innehar et honnørkort. Funksjonsnedsatt er for deg deg med gyldig ledsagerbevis. Ledsager (over 18 år) har fri inngang, og behøver ikke egen billett.</p><ul><li>Begge kortene har samme fordeler som Platinum sesongkort.</li></ul><div class="cc46"><h2>Pris Honnør og Funksjonsnedsatt</h2><div class="price-list">799,-</div></div></div>'+
'<table><tr><th>Sesongkort 2027</th><th>Platinum</th><th>Junior (80-140 cm)</th></tr><tr><td>Ordinær pris 2027</td><td>1499,-</td><td>1399,-</td></tr><tr><td>Gyldig</td><td>Alle ordinære åpningsdager</td><td>Alle ordinære åpningsdager</td></tr></table><p>Alle sesongkort hos Bø Sommarland er personlige. Det vil si at ett kort tilhører kun en person og kan kun brukes av denne personen. Ved mistanke om mislighold vil vi be om kvittering på kjøp og i noen tilfeller legitimasjon.</p></main>';
test("Bø Sommarland explicit ordinary 2027 season cards exclude promotions and old day tariff",()=>{
  const data=sommarland2027CardsProjection(html);
  assert.equal(createHash("sha256").update(data).digest("hex"),rule.digest);
  assert.deepEqual(sommarland2027CardsProjection(html.replace("<p>Juletilbud</p>","")),data);
  for(const changed of [html.replace("1499,-","1299,-"),html.replace("Ordinær pris 2027","Ordinær pris 2026"),html.replace("799,-","699,-"),
    html.replace("over 60 år","over 65 år"),html.replace("80-140 cm","80-150 cm"),html.replace('class="price-list"','class="price-list" hidden')]){
    assert.throws(()=>sommarland2027CardsProjection(changed));
  }
  const f=seed(),s=f.sections[0],before=structuredClone(s);
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.equal(page.readDocument,readSommarland2027Cards);
  applyNordicReviewedArticle(page,s,data,at);
  assert.deepEqual(s.admission[0].prices,["Platinum 1 499 kr","Junior (80–140 cm) 1 399 kr","Honnør eller funksjonsnedsatt med gyldig ledsagerbevis 799 kr"]);
  assert.match(s.admission[0].terms.join(" "),/dagpristabell er merket 2026/);
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
  assert.ok(!nordicReviewedArticles("no",f,"2027-12-31T23:00:00Z",true).some(p=>p.rules.includes(rule)));
  s.address="Annen park";assert.ok(!isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual expired Bø ordinary 2026 price is replaced only by published scoped season cards",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
  assert.deepEqual(s.admission,[rule.previous]);assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact operator published Bø 2027 season cards",async()=>{
  assert.equal(createHash("sha256").update(await readSommarland2027Cards(rule.url)).digest("hex"),rule.digest);
});
