import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
import { applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
import { finnishAdmissionRecoveryGroups } from "../scripts/fi-admission-recovery.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2026-12-31T22:15:05.000Z",before="2026-12-31T21:59:59.999Z";
const cases=[
  ["https://liikunta.hel.fi/fi/pages/hinnasto","fi-itakeskuksen-uimahalli",["fi-kumpulan-maauimala","fi-uimastadion-maauimala"]],
  ["https://www.turku.fi/liikunta/liikuntapalveluiden-hinnasto","fi-petreliuksen-uimahalli",["fi-kupittaan-uimala","fi-samppalinnan-maauimala"]],
  ["https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit","fi-leppavaaran-uimahalli",["fi-leppavaaran-maauimala"]],
];
function rows(url,ids){
  return ids.map(id=>[...finnishTicketTables,...finnishTicketDocumentReviews].find(item=>item.section===id&&item.url===url&&item.from==="2027-01-01"));
}
function sample(url,active,closed){
  const c=structuredClone(seed),items=rows(url,[active,...closed]);
  c.facilities=c.facilities.filter(f=>items.some(item=>(item.facility??item.section)===f.id));
  for (const item of items) {
    const f=c.facilities.find(f=>f.id===(item.facility??item.section)),s=f.sections.find(s=>s.id===item.section);
    if(item.operator!==undefined)f.operator=item.operator;
    Object.assign(s,{website:item.website,address:item.address,environment:item.environment});
    if(item.offers)s.admission=item.offers.map(row=>({...structuredClone(row),url:item.previousUrl??item.url,checkedAt:"2026-12-12T03:57:00.000Z"}));
    else if(item.previousOffer)s.admission=[{...structuredClone(item.previousOffer),url:item.url,checkedAt:"2026-12-31T08:46:03.531Z"}];
    if (closed.includes(item.section)) s.closure={from:"2026-12-31",to:"2027-04-30",text:"Closed for the winter; no confirmed opening date.",url:s.website};
    else delete s.closure;
  }
  delete c.cardThumbnails;
  return {c,items};
}
const groupFor=(c,url,stamp=at)=>finnishAdmissionRecoveryGroups(c,stamp).find(g=>g.url===url&&g.effective);
test("five exactly reviewed annual outdoor prices piggyback only on a selected active shared source",()=>{
  for(const [url,active,closed] of cases){
    const {c}=sample(url,active,closed);
    const group=groupFor(c,url);
    assert.ok(group,url);
    assert.deepEqual(group.entries.map(e=>e.page.sectionId).sort(),[active,...closed].sort());
    assert.equal(finnishAdmissionRecoveryGroups(c,at).length,1);
    assert.equal(groupFor(c,url,before),undefined);
    // Closed rows alone must not trigger even one source request.
    const host=c.facilities.find(f=>f.sections.some(s=>s.id===active));
    host.sections.find(s=>s.id===active).admission=[];
    assert.equal(groupFor(c,url),undefined);
  }
});
test("Helsinki closed outdoor tariffs use the same one fetched article, preserve closure, and do not infer an opening",async()=>{
  const [url,active,closed]=cases[0];
  const {c,items}=sample(url,active,closed);
  const oldClosures=closed.map(id=>structuredClone(c.facilities.find(f=>f.id===id).sections[0].closure));
  const evidence=[...new Set(items.flatMap(item=>item.evidence))];
  const payload={locale:"fi",isFallback:false,gsp:true,query:{slug:["hinnasto"]},page:"/pages/[...slug]",
    props:{pageProps:{locale:"fi",page:{__typename:"Page",id:"cG9zdDoxMjU4Mg==",language:{locale:"fi"},
      title:"Helsingin liikuntapalveluiden hinnasto",uri:"/fi/pages/hinnasto/",modules:[],
      content:"<h2>Liikuntapaikkojen hinnat 1.1.2027 alkaen</h2><p>"+evidence.join(" ")+"</p>"+
        "<table><tr><td>Kertakäynti ***</td><td>6,60 €</td><td>3,30 €</td></tr></table>"}}}};
  const html='<html lang="fi"><body><script id="__NEXT_DATA__" type="application/json">'+JSON.stringify(payload)+"</script>";
  const original=items.map(item=>item.digest),calls=[];
  try {
    for(const item of items)item.digest=finnishTicketArticle(html,url).digest;
    const after=await refreshNordicCatalogue(c,{now:new Date(at),reviewedSeed:structuredClone(c),enableAdmissionRecovery:true,fetchImpl:async(address)=>{
      if(String(address)!==url)return new Response("Unrelated",{status:404});
      calls.push(String(address));
      const response=new Response(html,{headers:{"content-type":"text/html; charset=utf-8"}});
      Object.defineProperty(response,"url",{value:url});
      return response;
    },report:()=>{}});
    assert.deepEqual(calls,[url]);
    for(const [i,id] of closed.entries()){
      const section=after.facilities.find(f=>f.id===id).sections[0];
      assert.deepEqual(section.closure,oldClosures[i]);
      assert.ok(section.admission.some(offer=>offer.url===url&&offer.checkedAt===at&&offer.prices[0]==="Aikuiset 6,60 €"&&
        offer.terms.includes("Maauimalassa lippu on käytettävissä kesäkauden aukioloaikoina.")));
    }
  }finally{items.forEach((item,i)=>{item.digest=original[i];});}
});


test("dated current Turku shared proof restores outdoor rates without an opening or indoor family ticket",()=>{
 const [url,active,closed]=cases[1],{c,items}=sample(url,active,closed);
 const current=items[0].currentProof.checkedAt;
 const precheck=new Date(Date.parse(current)-1).toISOString();
 const prior=structuredClone(c);
 assert.equal(applyReviewedFinnishTickets(c,precheck),false);
 assert.deepEqual(c,prior);
 assert.equal(applyReviewedFinnishTickets(c,current),true);
 for(const id of closed){
   const s=c.facilities.find(f=>f.id===id).sections[0],old=prior.facilities.find(f=>f.id===id).sections[0];
   assert.deepEqual(s.closure,old.closure);
   assert.deepEqual(s.hours,old.hours);
   assert.deepEqual(s.admission,[{title:"Kertamaksut 1.1.2027 alkaen",prices:["Aikuiset 8,60 €","Alennusryhmät 4,30 €"],terms:["Hinnasto koskee maauimalaa sen aukioloaikoina."],url,checkedAt:current}]);
 }
 assert.equal(applyReviewedFinnishTickets(c,current),false);
});
