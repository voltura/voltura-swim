import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {bolgenPeriodCardsUrl,bolgenPeriodSpecs,bolgenPeriodCardProjection,readBolgenPeriodCards} from "../scripts/norwegian-bolgen-period-cards.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-bolgen-badebyen-drobak",rule=nordicTicketReviews.get(id).find(r=>r.url===bolgenPeriodCardsUrl),at="2027-01-01T09:35:00Z";
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const links=bolgenPeriodSpecs.map(g=>`<a href="https://bolgenbad.goactivebooking.com/buy-subscription?web-category=${g.id}&amp;facility=1">${g.link}</a>`).join("");
const html=`<html><head><title>Medlemsabonnement | Bølgen bad &amp; aktivitetssenter</title><link rel="canonical" href="${bolgenPeriodCardsUrl}"></head><body><main><h1>Bli medlem!</h1><h1>Velg medlemsabonnement LES all info før du klikker på ønsket abonnement</h1><p>Disse produktene kan kjøpes hhv. til badeanlegget, til treningssenteret eller en kombinasjon av disse (både bad og trening), med eller uten gruppetimer.</p><p>Periodekort er gyldige fra den dagen det kjøpes og for den tidsperioden det er kjøpt for.</p><p>Periodekort er personlige og kan ikke deles med andre.</p><p>Kortene er ikke refunderbare.</p>${links}</main></body></html>`;
const categories=bolgenPeriodSpecs.map(g=>({id:g.id,name:g.title,type:"PRODUCT"}));
const rows=bolgenPeriodSpecs.map(g=>g.products.map(([id,name,description,amount,givesMembership])=>({
  id,name,description,allowedToOrder:true,debitMethod:"MANUAL_DEBIT",givesMembership,userType:"SINGLE_USER",
  businessUnits:[{id:1,name:"Bølgen Bad & Aktivitetssenter",companyNameForInvoice:"Frogn Kommune",location:"NO"}],
  priceWithInterval:{interval:null,price:{amount,currency:"NOK"}},
  applicableCustomerTypes:[{customerType:{id:1,name:"Ordinær"},price:{amount,currency:"NOK"}}],
})));
test("Bølgen official period card links require exact publicly offered bath-only adult/senior products",()=>{
  const data=bolgenPeriodCardProjection(html,categories,rows);assert.equal(createHash("sha256").update(data).digest("hex"),rule.digest);
  assert.throws(()=>bolgenPeriodCardProjection(html.replace("web-category=44","web-category=45"),categories,rows));
  assert.throws(()=>bolgenPeriodCardProjection(html,categories.slice().reverse(),rows));
  for(const mutate of [v=>{v.allowedToOrder=false},v=>{v.priceWithInterval.interval="MONTH"},v=>{v.applicableCustomerTypes[0].price.amount=0},v=>{v.businessUnits[0].name="Other"},v=>{v.description="<p hidden>"+v.description+"</p>"}]){
    const changed=structuredClone(rows);mutate(changed[0][0]);assert.throws(()=>bolgenPeriodCardProjection(html,categories,changed));
  }
  const f=seed(),s=f.sections[0],before=structuredClone(s),page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.equal(page.readDocument,readBolgenPeriodCards);
  applyNordicReviewedArticle(page,s,data,at);
  assert.match(s.admission[0].prices[0],/7-dagerskort.*390 kr/u);
  assert.match(s.admission[0].prices[2],/4 880 kr.*4 110 kr/u);
  assert.match(s.admission[0].terms[2],/enkeltbillett.*ikke bekreftet/u);
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
  s.address="Ukjent adresse";assert.ok(!isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Bølgen expired 2026 drop-in scope becomes currently published adult/senior period cards only",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
  assert.ok(s.admission.some(a=>a.scope==="Drop-in bad 2026 · hverdag / helg og helligdag"));
  assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live anonymous operator-linked Bølgen public product catalogue",async()=>{
  assert.equal(createHash("sha256").update(await readBolgenPeriodCards(rule.url)).digest("hex"),rule.digest);
});
