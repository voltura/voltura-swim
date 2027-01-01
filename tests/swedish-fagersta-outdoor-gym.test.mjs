import assert from "node:assert/strict";
import test from "node:test";
import {collectFagerstaOutdoorGym,fagerstaOutdoorGymPages,verifyFagerstaOutdoorGymPage} from "../scripts/swedish-fagersta-outdoor-gym.mjs";
const now="2027-01-01T16:50:00Z";
const site="https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen",address="Risbrovägen 2";
const main={id:"fagerstahallen",name:"Fagerstahallen",website:site,address,environment:"indoor",amenities:{gym:{available:true}}};
const section={id:"fagerstahallen-utebad",name:"Fagerstahallens utomhusbad",website:site+"/simhall#h-Utomhusbadet",address,environment:"outdoor",pools:[{name:"50-metersbassängen",length:50}],amenities:{gym:{available:null},cafe:{available:true}},visit:{notes:["Annan uppgift"],links:[{title:"Övrigt",url:site}]}};
const one={id:section.id,name:section.name,operator:"Fagersta kommun",municipalityCode:"1982",sections:[section]};
const pair={...one,id:main.id,name:main.name,sections:[main,section]};
const esc=s=>s.replace(/&/gu,"&amp;").replace(/</gu,"&lt;").replace(/>/gu,"&gt;");
const hours=fagerstaOutdoorGymPages[2].url;
const header="Huset / Gymmet Simhallen Omklädningsrum och bastu Måndag 21/12 7.15-20.50 10.00-19.00 9.00-20.50";
const html=(p,lines=p.evidence,table=header)=>"<html><head><title>"+esc(p.title)+"</title><link rel='canonical' href='"+p.url+"'></head><body><main><h1>Fagersta.se</h1><h1>Fagersta.se</h1><h1>"+esc(p.title)+"</h1>"+lines.map(x=>"<p>"+esc(x)+"</p>").join("")+(p.url===hours?"<p>"+esc(table)+"</p>":"")+"</main></body></html>";
const map=new Map(fagerstaOutdoorGymPages.map(p=>[p.url,html(p)]));
const fetch=async u=>map.get(u),attempt=async(u,fn)=>{try{return await fn()}catch{return undefined;}};
test("shared separate gym at exact outdoor Fagersta venue in both native and grouped stage",async()=>{
 const a=await collectFagerstaOutdoorGym(one,section,now,fetch,attempt);
 const b=await collectFagerstaOutdoorGym(pair,section,now,fetch,attempt);
 assert.equal(a.sections[0].amenities.gym.available,true);
 assert.match(a.sections[0].amenities.gym.guidance,/åldersgräns på 15 år.*inte bekräftat.*utebadets entré.*samtidigt/u);
 assert.equal(a.sections[0].amenities.gym.validTo,"2027-06-30");
 assert.deepEqual(b.sections[1],a.sections[0]);
 assert.deepEqual(b.sections[0],main);
 assert.deepEqual(a.sections[0].amenities.cafe,section.amenities.cafe);
 assert.ok(a.sections[0].visit.notes.includes("Annan uppgift"));
 const wrong={...one,sections:[{...section,address:"Risbrovägen 3"}]};
 assert.deepEqual(await collectFagerstaOutdoorGym(wrong,section,now,()=>assert.fail("wrong identity"),attempt),wrong);
});
test("three exact current source scopes, including distinct gym table, required; expiry and independent data",async()=>{
 for(const p of fagerstaOutdoorGymPages){
  assert.equal(verifyFagerstaOutdoorGymPage(html(p),p),true);
  assert.equal(verifyFagerstaOutdoorGymPage(html(p,[]),p),false);
  assert.equal(verifyFagerstaOutdoorGymPage(html({...p,url:site+"/wrong"}),p),false);
 }
 const hp=fagerstaOutdoorGymPages[2];
 assert.equal(verifyFagerstaOutdoorGymPage(html(hp,hp.evidence,"Huset Simhallen Omklädningsrum Måndag 8.00"),hp),false);
 const a=await collectFagerstaOutdoorGym(one,section,now,fetch,attempt);
 const independent={...section,amenities:{...section.amenities,gym:{available:false,source:{url:site,checkedAt:now}}}};
 const prior=await collectFagerstaOutdoorGym(one,independent,now,()=>assert.fail("independent source"),attempt);
 assert.deepEqual(prior.sections[0].amenities.gym,independent.amenities.gym);
 const changed=await collectFagerstaOutdoorGym(a,a.sections[0],"2027-01-02T16:50:00Z",async u=>u===hp.url?html(hp,[]):fetch(u),attempt);
 assert.equal(changed.sections[0].amenities.gym,undefined);
 assert.ok(changed.sections[0].visit.notes.includes("Annan uppgift"));
 const transport=await collectFagerstaOutdoorGym(one,a.sections[0],"2027-01-02T16:50:00Z",async()=>{throw Error("transport")},attempt);
 assert.deepEqual(transport.sections[0].amenities.gym,a.sections[0].amenities.gym);
 const expiry=await collectFagerstaOutdoorGym(a,a.sections[0],"2027-07-01T00:00:00Z",()=>assert.fail("expired"),attempt);
 assert.equal(expiry.sections[0].amenities.gym,undefined);
});
