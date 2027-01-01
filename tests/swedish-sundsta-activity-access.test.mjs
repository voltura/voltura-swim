import assert from "node:assert/strict";
import test from "node:test";
import {collectSundstaActivityAccess,sundstaActivityPages,verifySundstaActivityPage} from "../scripts/swedish-sundsta-activity-access.mjs";
const now="2027-01-01T16:50:00Z";
const site="https://karlstad.se/sundstabadet",address="Drottning Kristinas väg 3";
const main={id:"sundstabadet",name:"Sundstabadet",website:site,address,environment:"indoor",amenities:{accessible:{available:true,source:{url:site,checkedAt:now}}}};
const section={id:"sundstabadet-aktivitetsbassangen",name:"Aktivitetsbassängen",website:site+"/oppettider/aktivitetsbassangen",address,environment:"indoor",amenities:{cafe:{available:true}},visit:{notes:["En annan anmärkning"],links:[{title:"Övrigt",url:site}]}};
const one={id:section.id,name:section.name,operator:"Karlstads kommun",municipalityCode:"1780",sections:[section]};
const pair={...one,id:main.id,name:main.name,sections:[main,section]};
const esc=s=>s.replace(/&/gu,"&amp;").replace(/</gu,"&lt;").replace(/>/gu,"&gt;");
const html=(p,lines=p.evidence)=>"<html><head><title>"+esc(p.title)+"</title><link rel='canonical' href='"+p.url+"'></head><body><main><h1>"+esc(p.h1)+"</h1>"+lines.map(x=>"<p>"+esc(x)+"</p>").join("")+"</main></body></html>";
const map=new Map(sundstaActivityPages.map(p=>[p.url,html(p)]));
const fetch=async u=>map.get(u),attempt=async(u,fn)=>{try{return await fn()}catch{return undefined;}};
test("shared changing and aid rules are scoped to exact activity venue in both native and grouped stage",async()=>{
 const a=await collectSundstaActivityAccess(one,section,now,fetch,attempt);
 const b=await collectSundstaActivityAccess(pair,section,now,fetch,attempt);
 assert.equal(a.sections[0].amenities.accessible.available,true);
 assert.match(a.sections[0].amenities.accessible.guidance,/särskild lift vid Aktivitetsbassängen.*inte verifierade/u);
 assert.equal(a.sections[0].amenities.accessible.validTo,"2027-06-30");
 assert.deepEqual(b.sections[1],a.sections[0]);
 assert.deepEqual(b.sections[0],main);
 assert.deepEqual(a.sections[0].amenities.cafe,section.amenities.cafe);
 assert.ok(a.sections[0].visit.notes.includes("En annan anmärkning"));
 assert.ok(a.sections[0].visit.links.some(x=>x.title==="Övrigt"));
 const wrong={...one,sections:[{...section,address:"Drottning Kristinas väg 5"}]};
 assert.deepEqual(await collectSundstaActivityAccess(wrong,section,now,()=>assert.fail("wrong identity"),attempt),wrong);
 const privateScope={...one,sections:[{...section,reservationOnly:true}]};
 assert.deepEqual(await collectSundstaActivityAccess(privateScope,section,now,()=>assert.fail("wrong scope"),attempt),privateScope);
});
test("four exact visible pages required, independent sources preserved; source change, transport and expiry diverge",async()=>{
 for(const p of sundstaActivityPages){
  assert.equal(verifySundstaActivityPage(html(p),p),true);
  assert.equal(verifySundstaActivityPage(html(p,[]),p),false);
  assert.equal(verifySundstaActivityPage(html({...p,url:site+"/wrong"}),p),false);
 }
 const a=await collectSundstaActivityAccess(one,section,now,fetch,attempt);
 const independent={...section,amenities:{...section.amenities,accessible:{available:false,source:{url:site,checkedAt:now}}}};
 const prior=await collectSundstaActivityAccess(one,independent,now,()=>assert.fail("independent authoritative source"),attempt);
 assert.deepEqual(prior.sections[0].amenities.accessible,independent.amenities.accessible);
 const lost=await collectSundstaActivityAccess(a,a.sections[0],"2027-01-02T16:50:00Z",async u=>u===sundstaActivityPages[1].url?html(sundstaActivityPages[1],[]):fetch(u),attempt);
 assert.equal(lost.sections[0].amenities.accessible,undefined);
 assert.ok(lost.sections[0].visit.notes.includes("En annan anmärkning"));
 const transport=await collectSundstaActivityAccess(one,a.sections[0],"2027-01-02T16:50:00Z",async()=>{throw Error("transport")},attempt);
 assert.deepEqual(transport.sections[0].amenities.accessible,a.sections[0].amenities.accessible);
 const expiry=await collectSundstaActivityAccess(a,a.sections[0],"2027-07-01T00:00:00Z",()=>assert.fail("expired"),attempt);
 assert.equal(expiry.sections[0].amenities.accessible,undefined);
});
