import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {marketInventoryDigest,validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {heimIds,heimReviewedSeed,heimVenue,heimDue,heimReviewSources,applyHeimHours} from "../scripts/norwegian-heim-inventory125.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const at="2027-01-02T00:30:00Z";
test("Heim two distinct current venues append only, no historical tariff or infant course copied",async()=>{
 validateMarketCatalogue("no",seed,true);
 const previous=structuredClone(seed);previous.facilities=previous.facilities.filter(f=>![...heimIds,"no-lavik-symjehall","no-askoy-arena","no-askoy-terapibad","no-elvetun-svommebasseng","no-breivikbotn-folkebad","no-skjervoy-svommehall"].includes(f.id));
 assert.equal(previous.facilities.length,291);
 assert.equal(marketInventoryDigest(previous),"37e71f24aafd01952414711bc4f75d898556503f9884d439f61de46a9a766f10");
 const before=structuredClone(previous.facilities);
 assert.equal(addReviewedVenues(previous,seed),true);assert.deepEqual(previous.facilities.slice(0,291),before);
 assert.equal(addReviewedVenues(previous,seed),false);const added=previous.facilities.slice(291,293);
 assert.deepEqual(added,heimReviewedSeed());
 assert.equal(new Set(added.map(f=>f.sections[0].address)).size,2);assert.equal(new Set(added.map(f=>f.sections[0].location.join(","))).size,2);
 for(const f of added){const s=f.sections[0];assert.ok(heimVenue("no",f));assert.equal(s.amenities.babysim.available,null);assert.equal(s.admission,undefined);assert.equal(s.hours[0].validTo,"2027-01-31");assert.ok(s.pools.every(p=>p.temperature===undefined));assert.equal(s.amenities.classes.available,true);}
 const [h,k]=added.map(f=>f.sections[0]);assert.deepEqual(h.pools.map(p=>p.length),[25,12.5]);assert.equal(h.amenities.sauna.available,true);assert.equal(k.amenities.sauna.available,null);assert.deepEqual(k.pools,[{name:"Basseng",kind:"leisure"}]);
 assert.deepEqual(h.hours[0].week[2],[{start:1020,end:1200}]);assert.deepEqual(k.hours[0].week[3].map(p=>[p.start,p.end]),[[1080,1125],[1125,1170]]);
 const health=await collectionHealth(previous,new Date(at));assert.ok(health.queue.some(q=>heimIds.includes(q.sectionId??q.section)));
});
test("Exact route and source guard preserves prior if source changes, expires before unknown future month",async()=>{
 const fs=heimReviewedSeed(),h=fs[0],r=heimVenue("no",h),before=structuredClone(h);
 const wrong=structuredClone(h);wrong.sections[0].address="Glåmsmyrvegen 65";assert.equal(heimVenue("no",wrong),null);
 assert.ok(heimDue(r,at));assert.equal(heimDue(r,"2027-02-01T00:00:00Z"),false);assert.equal(heimDue(r,"2026-12-30T00:00:00Z"),false);
 assert.throws(()=>applyHeimHours(h,at,"<main>Current hours</main>","<main>Onsdager</main>"),/Missing or ambiguous venue article identity/);assert.deepEqual(h,before);
 const snapshot={...structuredClone(seed),cardThumbnails:undefined,facilities:fs},plan=[],calls=[];
 const offline=async()=>{throw Error("offline")};
 await refreshNordicCatalogue(snapshot,{now:new Date("2026-12-30T00:00:00Z"),plan:(...a)=>plan.push(a),download:offline,fetchImpl:offline});assert.equal(plan.length,0);
 await refreshNordicCatalogue(snapshot,{now:new Date(at),plan:(...a)=>plan.push(a),download:offline,fetchImpl:offline});
 assert.deepEqual(plan.filter(x=>x[2]==="heim-exact").map(x=>[x[0],x[3]]),fs.flatMap(f=>heimReviewSources(heimVenue("no",f)).map(u=>[f.id,u])));
 const result=await refreshNordicCatalogue(snapshot,{now:new Date(at),download:async u=>{calls.push(u);throw Error("offline");},fetchImpl:offline,report:()=>{}});
 const expected=structuredClone(snapshot.facilities),reviewed={"no-halsa-svommehall":[{"url":"https://www.heim.kommune.no/images/200.53ba96b0196c4355226cff/1747208065574/Sv%C3%B8mmehall%20Halsa.jpg","source":"https://www.heim.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/halsa-svommehall","publisher":"Heim kommune","caption":"Halsa svømmehall","cover":true}],"no-kyrksaeterora-svommehall":[{"url":"https://www.heim.kommune.no/images/18.53ba96b0196c4355226d53/1747209384302/Basseng+p%C3%A5+Kyrks%C3%A6ter%C3%B8ra.png","source":"https://www.heim.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/svommehall-kyrksaeterora","publisher":"Heim kommune","caption":"Svømmehall på Kyrksæterøra","cover":true}]};
 for(const facility of expected)for(const section of facility.sections)if(reviewed[section.id])section.photos=reviewed[section.id];
 assert.deepEqual(result.facilities,expected);assert.deepEqual(calls,fs.map(f=>f.directory));
});
