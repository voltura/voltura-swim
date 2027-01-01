import test from "node:test";
import assert from "node:assert/strict";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
import {collectMaryhillInventory,maryhillInventorySources,verifyMaryhillInventory} from "../scripts/swedish-maryhill-inventory.mjs";
const now="2027-01-01T16:30:00Z",later="2027-01-02T16:30:00Z",id="maryhill-estate-pool-club",name="Maryhill Estate – Pool Club & Spa";
const site=maryhillInventorySources[0].url,english=maryhillInventorySources[1].url,newName="Ytterligare uppvärmd utomhuspool";
const html=(p,content)=>'<html><head><title>'+p.title+'</title><link rel="canonical" href="'+p.url+'"></head><body><main><h1>'+p.h1+'</h1>'+(content??'<h2>A Glass of Sparkling by the Pool</h2><p>'+p.evidence.join(" ")+'</p>')+'</main></body></html>';
const attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
function facility(){return {id,name,operator:"Maryhill Estate",municipalityCode:"1282",sections:[{id,name,address:"Ålabodsvägen 193",website:site,environment:"mixed",reservationOnly:true,pools:[{name:"Inomhuspool",kind:"leisure"},{name:"Uppvärmd utomhuspool",kind:"leisure",temperature:[38,38],temperatureSource:{url:site,checkedAt:now}},{name:"Resort Pool",kind:"leisure"}],amenities:{gym:{available:true}},visit:{notes:["Annan uppgift"],links:[]},sources:{}}]}}
test("four distinct pools, current owner Swedish explicit count and English confirmation; existing 38 scoped only to original pool",async()=>{
 const x=facility(),old=x.sections[0],calls=[];
 const read=async u=>{calls.push(u);const p=maryhillInventorySources.find(x=>x.url===u);if(!p)throw Error("transport");return html(p);};
 const s=await collectMaryhillInventory(x,old,undefined,now,html(maryhillInventorySources[0]),read,attempt);
 assert.deepEqual(calls,[english]);assert.deepEqual(s.pools.slice(0,3),old.pools);
 assert.deepEqual(s.pools[3],{name:newName,kind:"leisure"});
 assert.deepEqual(s.amenities,old.amenities);
 assert.match(s.visit.notes.join(" "),/tre uppvärmda.*två utomhus.*Resort Pool.*maj–september/);
 assert.equal(s.sources.visit.url,site);
 for(const p of maryhillInventorySources){assert.equal(verifyMaryhillInventory(html(p),p),true);assert.equal(verifyMaryhillInventory(html(p,"Annan anläggning"),p),false);}
 assert.deepEqual(await collectMaryhillInventory(x,old,undefined,now,html(maryhillInventorySources[0],"Två uppvärmda pooler"),read,attempt),old);
 assert.deepEqual(await collectMaryhillInventory(x,old,undefined,now,html(maryhillInventorySources[0]),async()=>html(maryhillInventorySources[1],"Annan anläggning"),attempt),old);
 const wrong=facility();wrong.sections[0].address="Annan fastighet";
 assert.deepEqual(await collectMaryhillInventory(wrong,wrong.sections[0],undefined,now,html(maryhillInventorySources[0]),read,attempt),wrong.sections[0]);
 const retained=await collectMaryhillInventory(x,old,s,later,undefined,async()=>assert.fail("no Swedish proof"),attempt);
 assert.deepEqual(retained.pools,s.pools);assert.deepEqual(retained.sources.visit,s.sources.visit);
 const four=facility();four.sections[0].pools.push({name:"Annan pool",kind:"leisure"});
 assert.deepEqual(await collectMaryhillInventory(four,four.sections[0],undefined,now,html(maryhillInventorySources[0]),read,attempt),four.sections[0]);
});
test("pipeline reuses exact existing Swedish water page once",async()=>{
 const x=facility(),calls=[];
 const out=await collectVerifiedSwedishFilters(x,undefined,now,async u=>{calls.push(u);const p=maryhillInventorySources.find(x=>x.url===u);if(!p)throw Error("transport");return html(p);},async(u,fn)=>maryhillInventorySources.some(p=>p.url===u)?attempt(u,fn):undefined,"2027-01-01");
 assert.equal(calls.filter(u=>u===site).length,1);assert.equal(calls.filter(u=>u===english).length,1);
 assert.deepEqual(out.sections[0].pools[3],{name:newName,kind:"leisure"});
 assert.deepEqual(out.sections[0].pools[1].temperature,[38,38]);
});
