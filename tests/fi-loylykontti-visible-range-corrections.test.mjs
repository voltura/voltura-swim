import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import {admissionVisible} from "../src/model.ts";
for(const [id,rates] of [
 ["fi-loylykontti-matinkyla-espoo",["Yleisövuoro 8–13 €/henkilö/tunti","Koko sauna 22–99 €/tunti"]],
 ["fi-loylykontti-tahko-kuopio",["Laudepaikka yhteiseltä saunavuorolta 7,00–12,00 €/hlö/tunti","Koko sauna omalle porukalle 25,00–89,00 €/tunti"]]
]){
 const[old,next]=finnishTicketTables.filter(r=>r.section===id),at=next.checkedAt;
 const fixture=()=>{
  const s={id,name:next.name,website:next.website,address:next.address,environment:next.environment,
    reservationOnly:true,hours:[{notes:["unchanged"]}],admission:old.updated.map(p=>({...p,url:old.url,checkedAt:"2026-12-31T14:16:23.961Z"}))};
  const f={id,name:next.owner,operator:next.operator,municipalityCode:next.code,sections:[s]};
  return{s,f,c:{market:"fi",facilities:[f]}};
 };
 test(id+" corrects still-visible old range only at actual new observation and retains independent terms",()=>{
  const{s,c,f}=fixture(),before=new Date(Date.parse(at)-1).toISOString(),hours=structuredClone(s.hours),terms=s.admission[0].terms;
  assert.equal(admissionVisible(s.admission[0],new Date(at)),true);
  assert.equal(applyReviewedFinnishTickets(c,before),false);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.deepEqual(s.admission[0].prices,rates);
  assert.deepEqual(s.admission[0].terms,terms);
  assert.deepEqual(s.hours,hours);
  assert.equal(s.reservationOnly,true);
  assert.deepEqual(finnishTicketPages("fi",f,at,true).filter(p=>p.item.section===id).map(p=>p.item),[next]);
  assert.equal(applyReviewedFinnishTickets(c,at),false);
 });
 test(id+" requires exact revised article, named scope and receipt",()=>{
  const{s}=fixture(),html="<title>Venue</title><main>"+next.evidence.map(p=>"<p>"+p+"</p>").join("")+"</main>";
  const item={...next,digest:finnishTicketArticle(html,next.url).digest},page={item,url:item.url,sectionId:id};
  assert.throws(()=>applyFinnishTicketPage(page,s,html.replace(next.evidence[0],"Different tariff"),at));
  assert.throws(()=>applyFinnishTicketPage(page,{...s,reservationOnly:false},html,at));
  const edited={...s,admission:[{...s.admission[0],prices:["Other independently edited receipt"]}]};
  assert.equal(applyFinnishTicketPage(page,edited,html,at),false);
  assert.equal(applyFinnishTicketPage(page,s,html,at),true);
 });
}
