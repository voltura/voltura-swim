import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
for(const [id,privateRate] of [
 ["fi-loylykontti-laaksolahti","Koko sauna 22–109 €/tunti"],
 ["fi-loylykontti-tuira-oulu","Yksityissauna 39,00–119,00 € / h"]
]){
 const [old,next]=finnishTicketTables.filter(r=>r.section===id),at=next.checkedAt;
 const fixture=()=>{
  const s={id,name:next.name,website:next.website,address:next.address,environment:next.environment,
    reservationOnly:true,hours:[{notes:["unchanged"]}],admission:old.updated.map(p=>({...p,url:old.url,checkedAt:"2026-12-31T09:46:32.015Z"}))};
  const f={id,name:next.owner,operator:next.operator,municipalityCode:next.code,sections:[s]};
  return{s,f,c:{market:"fi",facilities:[f]}};
 };
 test(id+" actual changed private hourly range supersedes exact old offer without changing programme",()=>{
  const {s,c,f}=fixture(),hours=structuredClone(s.hours),before=new Date(Date.parse(at)-1).toISOString();
  assert.equal(applyReviewedFinnishTickets(c,before),false);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.deepEqual(s.admission,next.updated.map(p=>({...p,url:next.url,checkedAt:at})));
  assert.ok(s.admission[0].prices.includes(privateRate));
  assert.deepEqual(s.hours,hours);
  assert.equal(s.reservationOnly,true);
  assert.deepEqual(finnishTicketPages("fi",f,at,true).filter(p=>p.item.section===id).map(p=>p.item),[next]);
  assert.equal(applyReviewedFinnishTickets(c,at),false);
 });
 test(id+" requires exact reviewed current article and current booking classification",()=>{
  const {s,f}=fixture(),html="<title>Venue</title><main>"+next.evidence.map(p=>"<p>"+p+"</p>").join("")+"</main>";
  const item={...next,digest:finnishTicketArticle(html,next.url).digest},page={item,url:item.url,sectionId:id};
  assert.throws(()=>applyFinnishTicketPage(page,s,html,new Date(Date.parse(at)-1).toISOString()));
  assert.throws(()=>applyFinnishTicketPage(page,s,html.replace("A swimsuit is required.","Something changed."),at));
  assert.throws(()=>applyFinnishTicketPage(page,{...s,reservationOnly:false},html,at));
  assert.equal(applyFinnishTicketPage(page,s,html,at),true);
  const oldAppearance={...f,sections:[{...s,reservationOnly:Boolean(old.reservationOnly)}]};
  assert.deepEqual(finnishTicketPages("fi",oldAppearance,"2026-12-31T12:00:00Z",true).filter(p=>p.item.section===id).map(p=>p.item),[old]);
 });
}
