import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {bomloBaby162,applyBomloBaby162} from "../scripts/norwegian-bomlo-baby162.mjs";
import {furumoTower162,applyFurumoTower162} from "../scripts/norwegian-furumo-tower162.mjs";
const at="2027-01-02T14:50:00Z";
const f=id=>structuredClone(catalogue.facilities.find(x=>x.id===id));
for(const [r,apply,key,available] of [[bomloBaby162,applyBomloBaby162,"babysim",true],[furumoTower162,applyFurumoTower162,"divingTower",false]]){
 test(r.sectionId+" exact venue, source scope, no unrelated loss",()=>{
  const a=f(r.sectionId),s=a.sections[0],before=structuredClone(s),b=f(r.sectionId),entry={facility:b,section:b.sections[0]};
  assert.equal(apply("no",a,s,entry,at),true);
  assert.deepEqual(s.amenities[key],{available,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance});
  const restored={...s,amenities:before.amenities,visit:before.visit};assert.deepEqual(restored,before);
  if(key==="babysim"){for(const link of before.visit.links)assert.ok(s.visit.links.some(x=>x.url===link.url));for(const note of before.visit.notes)assert.ok(s.visit.notes.includes(note));}
  assert.equal(apply("no",a,s,entry,at),false);
  for(const k of ["address","location","website"]){const c=f(r.sectionId),d=c.sections[0];d[k]="wrong";assert.equal(apply("no",c,d,entry,at),false);}
  const c=f(r.sectionId),d=c.sections[0];d.amenities[key]={available:!available};assert.equal(apply("no",c,d,entry,at),false);
  assert.equal(apply("no",f(r.sectionId),f(r.sectionId).sections[0],entry,at),false);
 });
}
test("Native Bømlo anonymous current course listing and municipal registration bridge",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const b=bomloBaby162,owner=await fetch(b.witnesses[0].url,{redirect:"error",signal:AbortSignal.timeout(10000)});
 assert.equal(owner.status,200);const $=load(await owner.text());
 assert.equal($("a[href]").toArray().filter(a=>$(a).attr("href")===b.url&&$(a).text().trim()==="Påmeldingsskjema for Baby-og småbarnssymjing").length,1);
 const r=await fetch(b.url+"GetActivities",{method:"POST",headers:{accept:"application/json","content-type":"application/json"},body:JSON.stringify({ticketNumber:null,filter:{event_id:null,event_category_id:null,weekday:null},showCampaign:true}),redirect:"error",signal:AbortSignal.timeout(10000)});
 assert.equal(r.status,200);const d=await r.json();assert.equal(d.loggedin,false);assert.equal(d.moreActivitiesExist,false);
 for(const [id,event,start,end,name,tag] of b.rows){
  const x=d.activities.filter(a=>a.EventDateID===id&&a.EventID===event&&a.AnlaggningNamn==="Bømlo Symjehall"&&a.SectionName==="Opplæringsbasseng"&&a.EventTypeName==="Babysymjing"&&a.EventTypeGroupName==="Symjekurs"&&a.EventName===name&&a.DateStart===start&&a.DateEnd===end&&a.Tag===tag&&a.Duration===30&&a.EventStatus===3);
  assert.equal(x.length,1);
 }
});
test("Native Furumo complete primary inventory and exact original architect",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const [own,arch]=await Promise.all(furumoTower162.witnesses.slice(0,2).map(async w=>{const r=await fetch(w.url,{redirect:"error",signal:AbortSignal.timeout(10000)});assert.equal(r.status,200);const $=load(await r.text());$("script,style").remove();return $("body").text().replace(/\s+/gu," ").trim();}));
 assert.match(own,/Stupebrett, 1 m svikt\. Vannsklie, 39 m lang\./u);
 assert.match(own,/25 m basseng, 6 svømmebaner/u);assert.match(own,/12,5 m basseng/u);
 assert.match(arch,/Svømmehallen ser identisk ut slik den ble fullført/u);assert.match(arch,/Svømmehallen inneholder to svømmebasseng/u);
});
