import assert from "node:assert/strict";
import test from "node:test";
import denmark from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {hoursFor} from "../src/availability.ts";
import {danishWinterSaunaProgramme,danishWinterSaunaRoute} from "../scripts/danish-winter-sauna-access.mjs";
import {kastrupHarbourSaunaArticle,kastrupHarbourSaunaUrl} from "../scripts/kastrup-harbour-sauna-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const now=new Date("2026-12-31T11:35:00Z");
for(const id of ["dk-kastrup-lystbadehavns-sauna","dk-la-banchina","dk-laeso"])test(id+" winter scope",()=>{
 const f=structuredClone(denmark.facilities.find(f=>f.id===id)),s=f.sections[0],route=danishWinterSaunaRoute(f,now),source={url:route.url,checkedAt:now.toISOString()};
 const p=danishWinterSaunaProgramme(id,source);
 if(id==="dk-laeso"){
   assert.equal(p.closure.to,"2027-03-17");assert.equal(p.hours.length,0);s.closure=p.closure;s.sources.status=source;
 }else{
   Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,...(p.hoursSupplement&&{hoursSupplement:p.hoursSupplement})}});
   if(id==="dk-la-banchina"){
      assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-31","dk"),[]);
      assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-02","dk"),[]);
      assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-03","dk"),[{start:480,end:960}]);
      assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-03","dk"),[]);
      assert.ok(s.hours[0].week.flat().every(i=>i.restricted));
      assert.match(s.hours[0].notes.join(" "),/800 kr/);
   }else{
      assert.equal(s.hours[0].kind,"entry");
      assert.equal(s.hours[0].validTo,"2027-04-30");
      assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01","dk"),[{start:390,end:660},{start:840,end:1140}]);
   }
 }
 assert.equal(route.matches(f,s),true);
});
test("Tårnby model must select actual public accordion publication state",()=>{
 const text=p=>`&lt;h3&gt;Velkommen til saunaen&lt;/h3&gt;&lt;p&gt;Dagsbillet: ${p} kr.&lt;/p&gt;`;
 const a=(Title,Text,IsPublished=true)=>({Title,Text,IsPublished,PublishTime:"0001-01-01T00:00:00",UnpublishTime:"0001-01-01T00:00:00"});
 const h=(p,published=true)=>{const m={Headline:"Oplevelser på havnen",Id:25818,CurrentPageId:25818,
   Breadcrumb:[{Id:25818,Url:"/kultur-og-fritid/vandet-i-byen/kastrup-lystbadehavn/aktiviteter-20262027/"}],
   MainContent:"<p>Activities</p>",Components:[{Alias:"gridEditorAccordion",Accordions:[a("Kastrup Lystbådehavns Sauna",text(p),published),a("Tidligere afholdte arrangementer","&lt;p&gt;Events&lt;/p&gt;")]}]};
 const data=JSON.stringify(m).replace(/&/gu,"&amp;").replace(/'/gu,"&#39;");return `<html><head><title>Oplevelser på havnen</title></head><body><main><div class="js-gridcontentpage" data-model='${data}'></div></main></body></html>`;};
 const before=kastrupHarbourSaunaArticle(h(75),kastrupHarbourSaunaUrl).digest;
 assert.notEqual(kastrupHarbourSaunaArticle(h(80),kastrupHarbourSaunaUrl).digest,before);
 assert.throws(()=>kastrupHarbourSaunaArticle(h(75,false),kastrupHarbourSaunaUrl));
});
test("winter prices keep daily, seasonal, shared-person and private-unit fee scope",()=>{
 for(const id of ["dk-kastrup-lystbadehavns-sauna","dk-la-banchina","dk-copenhot-lille-sibirien","dk-laeso"]){
   const r=nordicTicketReviews.get(id).at(-1),s={id,admission:r.previous?[structuredClone(r.previous)]:[]};
   assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:r.checkedAt},true),true);
   const p=s.admission[0];if(id==="dk-kastrup-lystbadehavns-sauna")assert.deepEqual(p.prices,["Dagsbillet 75 kr.","Sæsonkort for Tårnby-borgere 650 kr.","Sæsonkort for andre 850 kr."]);
   if(id==="dk-la-banchina")assert.match(p.scope,/Søndags-drop-in/);
   if(id==="dk-copenhot-lille-sibirien")assert.match(p.terms.join(" "),/pris pr. bad eller sauna, ikke pr. gæst/);
   if(id==="dk-laeso")assert.match(p.terms.join(" "),/Priser ved sæsonstart 18. marts skal bekræftes/);
 }
});
