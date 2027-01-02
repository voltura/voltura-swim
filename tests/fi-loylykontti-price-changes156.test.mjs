import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const now="2027-01-02T13:00:00Z";
for(const [id,prices] of [
 ["fi-loylykontti-laaksolahti",["Yleisövuoro 7–12 €/henkilö/tunti","Koko sauna 22–99 €/tunti"]],
 ["fi-loylykontti-tuira-oulu",["Yhteissauna 8,00–12,00 € / hlö / h","Yksityissauna 39,00–119,00 € / h"]],
 ["fi-loylykontti-matinkyla-espoo",["Yleisövuoro 8–13 €/henkilö/tunti","Koko sauna 22–89 €/tunti"]]
]){
 const editions=finnishTicketTables.filter(r=>r.section===id),[prior,next]=editions.slice(-2);
 function destination(){
   const s={id,name:next.name,website:next.website,address:next.address,environment:next.environment,
     reservationOnly:true,hours:[{notes:["unchanged"]}],admission:prior.updated.map(row=>({...structuredClone(row),url:prior.url,checkedAt:"2027-01-01T12:40:00Z"}))};
   const f={id,name:next.owner,operator:next.operator,municipalityCode:next.code,sections:[s]};
   return {s,f,c:{market:"fi",facilities:[f]}};
 }
 test(id+" new exact hourly bands preserve older proof, booking conditions and no unrelated edits",()=>{
  const {s,f,c}=destination(),old=structuredClone(s);
  const before=new Date(Date.parse(next.checkedAt)-1).toISOString();
  assert.ok(finnishTicketPages("fi",f,before,true).some(p=>p.item===prior));
  assert.ok(!finnishTicketPages("fi",f,before,true).some(p=>p.item===next));
  assert.deepEqual(finnishTicketPages("fi",f,now,true).map(p=>p.item),[next]);
  assert.equal(applyReviewedFinnishTickets(c,now),true);
  assert.deepEqual(s,{...old,admission:[{...old.admission[0],prices,checkedAt:next.checkedAt}]});
  for(const modify of [s=>{s.address="Other";},s=>{s.reservationOnly=false;},s=>{s.admission[0].prices[0]+=" altered";},s=>{s.admission[0].checkedAt="2027-01-02T12:00:00Z";}]){
   const altered=destination();modify(altered.s);const unchanged=structuredClone(altered.c);
   applyReviewedFinnishTickets(altered.c,now);assert.deepEqual(altered.c,unchanged);
  }
  const html="<title>Venue</title><main>"+next.evidence.map(p=>"<p>"+p+"</p>").join("")+"</main>";
  const item={...next,digest:finnishTicketArticle(html,next.url).digest},page={item,url:item.url,sectionId:id};
  assert.throws(()=>applyFinnishTicketPage(page,destination().s,html.replace(next.evidence[0],"Different tariff"),now));
 });
}
