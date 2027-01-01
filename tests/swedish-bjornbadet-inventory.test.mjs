import test from "node:test";
import assert from "node:assert/strict";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
import {collectBjornbadetInventory,bjornbadetInventoryPages,verifyBjornbadetInventory} from "../scripts/swedish-bjornbadet-inventory.mjs";
import {bjornbadetCafePages} from "../scripts/swedish-bjornbadet-cafe.mjs";
const now="2027-01-01T16:35:00Z",later="2027-01-02T16:35:00Z",id="bjornbadet",name="Björnbadet",site=bjornbadetInventoryPages[0].url,cold="Kallbadtunna utomhus";
const all=[...bjornbadetCafePages,...bjornbadetInventoryPages],byUrl=new Map(all.map(p=>[p.url,p]));
const html=(p,body)=>'<html><head><title>'+p.title+'</title><link rel="canonical" href="'+p.url+'"></head><body><main>'+p.headings.map(h=>'<h1>'+h+'</h1>').join("")+'<p>'+(body??p.evidence.join(" "))+'</p></main></body></html>';
const read=async u=>html(byUrl.get(u)),attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
function facility(){return {id,name,operator:"Björnrike Ski Club",municipalityCode:"2361",sections:[{id,name,address:"Björnrike Björnvägen 100",website:site,environment:"mixed",amenities:{gym:{available:true},hotTub:{available:null}},pools:[{name:"Inomhuspoolen",kind:"leisure",length:12,width:6.5,depth:[0.88,1.8]},{name:"Utomhuspoolen",kind:"leisure"}],visit:{notes:["Annan uppgift"],links:[]},sources:{}}]}}
test("separately described outdoor cold tub; no temperature or hydromassage inference, retain independent prior pools",async()=>{
 const x=facility(),old=x.sections[0],out=await collectBjornbadetInventory(x,undefined,now,read,attempt),s=out.sections[0];
 assert.deepEqual(s.pools.slice(0,2),old.pools);assert.deepEqual(s.pools[2],{name:cold,kind:"leisure"});
 assert.deepEqual(s.amenities,old.amenities);
 assert.match(s.visit.notes.join(" "),/separat kallbadtunna utomhus/);
 assert.equal(s.sources.visit.url,site);
 for(const p of bjornbadetInventoryPages){
  assert.equal(verifyBjornbadetInventory(html(p),p),true);
  assert.equal(verifyBjornbadetInventory(html(p,"Annan anläggning"),p),false);
  assert.deepEqual(await collectBjornbadetInventory(x,undefined,now,async u=>u===p.url?html(p,"Annan anläggning"):read(u),attempt),x);
 }
 const wrong=facility();wrong.sections[0].address="Annan gata";assert.deepEqual(await collectBjornbadetInventory(wrong,undefined,now,read,attempt),wrong);
 const retained=await collectBjornbadetInventory(x,s,later,async()=>assert.fail("no repeat"),attempt);assert.deepEqual(retained,out);
 const other=facility();other.sections[0].pools.push({name:"Annan pool",kind:"leisure"});assert.deepEqual(await collectBjornbadetInventory(other,undefined,now,read,attempt),other);
});
test("pipeline shares exact booking source read with cafe route",async()=>{
 const x=facility(),calls=[],out=await collectVerifiedSwedishFilters(x,undefined,now,async u=>{calls.push(u);if(!byUrl.has(u))throw Error("transport");return read(u);},async(u,fn)=>byUrl.has(u)?attempt(u,fn):undefined,"2027-01-01"),s=out.sections[0];
 assert.equal(calls.filter(u=>u===bjornbadetInventoryPages[1].url).length,1);
 assert.equal(s.amenities.cafe.available,true);
 assert.deepEqual(s.pools[2],{name:cold,kind:"leisure"});
 assert.deepEqual(s.amenities.hotTub,{available:null});
});
