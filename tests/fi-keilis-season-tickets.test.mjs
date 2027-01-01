import test from "node:test";
import assert from "node:assert/strict";
import { verifyKeilisShop,verifyMustikkamaaShop,mustikkamaaShop,mustikkamaaCurrentTicket } from "../scripts/fi-mustikkamaa-current-programme.mjs";
import { finnishMissingTickets } from "../scripts/fi-missing-tickets.mjs";
import { applyFinnishTicketPage,finnishTicketPages,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
const at="2026-12-31T12:30:00Z";
const item=finnishMissingTickets.find(i=>i.section==="fi-laguuni-keilaniemi");
const proof=()=>({categories:[{products:[
  ["464","Talviuinnin kausikortti 26/27 - Keilis ","talviuinnin-kausikortti-keilis","109","Nauti itsenäisestä pääsystä keilaniemen Laguunin talviuintipaikalle ja kevyesti lämmitettyihin pukuhuoneisiin!"],
  ["465","Talviuinnin kausikortti 26/27 - Mustikkamaa","talviuinnin-kausikortti-mustikkamaa","99","Itsenäinen pääsy Mustikkamaan Laguunin talviuntipaikalle ja kevyesti lämmitettyihin pukuhuoneisiin"],
  ["466","Talviuinnin kausikortti 26/27 - Keilis & Mustikkamaa","talviuinnin-kausikortti-keilis-mustikkamaa","120","sekä Keilaniemen että Mustikkaman Laguunin talviuintipaikoille ja pukuhuoneisiin"],
].map(([id,name,canonical,price,description])=>({deleted:"0",archived:"0",enable_catalog:"fi_FI;en_US",product:{id,name,canonical,price,currency:"EUR",description,hide_pricing:"0",hide_price_in_lists:"0",multiple_prices:"0"}}))}]});
function fixture(){
  const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[{
    id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    admission:item.supplementalAdmission.offers.map(row=>({...structuredClone(row),url:item.supplementalAdmission.url,checkedAt:"2026-12-30T00:00:00Z"})),
  }]};
  return {market:"fi",facilities:[f]};
}
const winter={digest:"b620e9de1dbf55c9a3355bab4a508f228ef9c996ffe9227438ec0dd4445f148d",text:"Keilaniemessä klo 6–22 ja Mustikkamaalla klo 6–21. 4,50 euron alennuksen kaikille yleisille saunavuoroille. Keilaniemen talviuintipaikalle pääset myös kertakäynnillä hintaan 5 €. kertakäynti ei sisällä saunaa."};
test("same scoped public product verifier protects both venues without asserting single ticket",()=>{
  assert.equal(verifyKeilisShop(proof()),true);
  assert.equal(verifyMustikkamaaShop(proof(),at).prices.length,2);
  for(const mutate of [p=>p.price="115",p=>p.hide_price_in_lists="1",p=>p.description="Sauna included"]){
    const data=proof();mutate(data.categories[0].products[0].product);
    assert.throws(()=>verifyKeilisShop(data));
    assert.equal(verifyMustikkamaaShop(data,at).prices.length,2);
  }
});
test("live proof supplements exact sauna offer without re-dating or overwriting it",()=>{
  const c=fixture(),f=c.facilities[0],s=f.sections[0],old=structuredClone(s.admission[0]);
  assert.equal(applyReviewedFinnishTickets(c,at),false);
  const page=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);
  assert.equal(applyFinnishTicketPage(page,s,{winter,data:proof()},at),true);
  assert.deepEqual(s.admission[0],old);
  assert.equal(s.admission[1].url,mustikkamaaShop);
  assert.match(s.admission[1].title,/ei saunalippu/);
  const changed=fixture(),section=changed.facilities[0].sections[0];
  section.admission[0].prices.push("Edited");
  assert.equal(applyFinnishTicketPage(page,section,{winter,data:proof()},at),false);
  assert.throws(()=>applyFinnishTicketPage(page,s,{winter:{...winter,text:"changed"},data:proof()},at));
  assert.equal(s.admission[1].checkedAt,at);
});

test("current Mustikkamaa exact ownership restores seasonal admission and leaves unrelated programme alone",()=>{
  const i=mustikkamaaCurrentTicket,now=i.checkedAt;
  const s={id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,hours:[{notes:["Independent programme"]}],
    admission:i.offers.map(row=>({...structuredClone(row),url:i.url,checkedAt:"2026-12-31T12:01:44.544Z"}))};
  const f={id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,sections:[s]};
  const c={market:"fi",facilities:[f]},before=structuredClone(s);
  assert.equal(applyReviewedFinnishTickets(c,new Date(Date.parse(now)-1).toISOString()),false);
  assert.equal(applyReviewedFinnishTickets(c,now),true);
  assert.deepEqual(s.admission,i.offers.map(row=>({...row,url:i.url,checkedAt:now})));
  assert.deepEqual(s.hours,before.hours);
  assert.equal(finnishTicketPages("fi",f,"2027-04-11T12:00:00Z",true).filter(p=>p.item===i).length,0);
  const page=finnishTicketPages("fi",f,now,true).find(p=>p.item===i);
  const payload={shop:{digest:"97faec833eb117fb832e0f89b19db35b2a7409d4b5cbd50cbc68d64976477cb0"},winter,data:proof()};
  assert.equal(applyFinnishTicketPage(page,s,payload,"2027-01-02T12:00:00Z"),true);
  const changed=proof();changed.categories[0].products[1].product.price="100";
  assert.throws(()=>applyFinnishTicketPage(page,s,{...payload,data:changed},"2027-01-03T12:00:00Z"));
  assert.throws(()=>applyFinnishTicketPage(page,s,{...payload,shop:{digest:"new"}},"2027-01-03T12:00:00Z"));
  assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},now,true).length,0);
  assert.match(s.admission[0].terms[0],/ei ole vahvistettu kertalipun/);
});
