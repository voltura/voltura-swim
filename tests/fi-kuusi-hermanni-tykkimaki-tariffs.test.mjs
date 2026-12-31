import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const rules=id=>finnishTicketTables.filter(x=>x.section===id);
const fixture=(item,rows,url=item.url)=>({id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,
sections:[{id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:item.reservationOnly,
admission:rows.map(x=>({...structuredClone(x),url,checkedAt:"2026-12-30T00:00:00Z"}))}]});
const apply=(item,f,at)=>applyFinnishTicketPage({url:item.url,sectionId:item.section,item:{...item,verify:()=>true}},f.sections[0],"",at);
test("Kuusijärvi ordinary and private sauna products stay separate regardless of collection order",()=>{
 const [pub,priv]=rules("fi-kuusijarven-saunat-vantaa");
 for(const order of [[pub,priv],[priv,pub]]){
  const f=fixture(pub,pub.seedOffers);
  for(const [i,item] of order.entries())assert.equal(apply(item,f,`2026-12-31T13:0${i}:00Z`),true);
  assert.equal(f.sections[0].admission.length,3);
  const pass=f.sections[0].admission.find(x=>x.title.includes("kausiranneke"));
  assert.ok(pass.scope.includes("Vain sähkösaunat"));
  assert.equal(f.sections[0].admission.find(x=>x.title.includes("Metsätuvan")).prices[0],"Alkaen 247 €/3 h");
  assert.ok(!pass.prices.some(x=>x.includes("45 €")));
 }
});
test("Hermanni reopening date and Tykkimäki holiday cap preserve exact operation windows",()=>{
 const [herm]=rules("fi-sauna-hermanni-helsinki"), f=fixture(herm,herm.offers);
 assert.equal(finnishTicketPages("fi",f,"2027-01-01T12:00:00Z",true).length,0);
 assert.equal(apply(herm,f,"2027-01-02T10:00:00Z"),true);
 assert.equal(f.sections[0].admission[1].prices[0],"Enintään 10 henkilön ryhmälle alkaen 200 €");
 const [tyk]=rules("fi-tykkimaen-sauna-kouvola"),g=fixture(tyk,tyk.seedOffers);
 assert.equal(apply(tyk,g,"2026-12-31T13:00:00Z"),true);
 assert.equal(g.sections[0].admission[1].scope,"Vuosijäsenyys ja jäsenkohtaiset liput");
 assert.equal(finnishTicketPages("fi",g,"2027-01-07T10:00:00Z",true).length,0);
});
