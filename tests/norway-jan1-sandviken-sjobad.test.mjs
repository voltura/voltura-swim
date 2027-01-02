import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {marketInventoryDigest,validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {sandvikenId,skuretId,sandvikenSources,sandvikenReviewedSeed,sandvikenVenue,sandvikenDue,applySandvikenReceipt} from "../scripts/norwegian-sandviken-sjobad124.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";

const at="2027-01-02T00:00:00Z";
const f=()=>sandvikenReviewedSeed();
test("One exact independently reviewed Sandviken site appends to 290 old unchanged venue records, distinct free sea bath and separately booked sauna",async()=>{
 validateMarketCatalogue("no",seed,true);
 const previous=structuredClone(seed);previous.facilities=previous.facilities.filter(x=>![sandvikenId,"no-halsa-svommehall","no-kyrksaeterora-svommehall","no-lavik-symjehall","no-askoy-arena","no-askoy-terapibad","no-elvetun-svommebasseng","no-breivikbotn-folkebad","no-skjervoy-svommehall"].includes(x.id));
 assert.equal(previous.facilities.length,290);
 assert.equal(marketInventoryDigest(previous),"2b8440f900d7e9e6e3b214ff04fc3e6e806acf85b7a54ed5644f7b5833a9d92e");
 const before=structuredClone(previous.facilities);
 assert.equal(addReviewedVenues(previous,seed),true);assert.deepEqual(previous.facilities.slice(0,290),before);assert.equal(addReviewedVenues(previous,seed),false);
 const added=previous.facilities[290];assert.deepEqual(added,f());assert.ok(sandvikenVenue("no",added));
 const [outdoor,indoor]=added.sections;
 assert.deepEqual(outdoor.pools,[]);assert.deepEqual(indoor.pools,[]);
 assert.equal(outdoor.amenities.divingTower.available,true);assert.equal(outdoor.amenities.sauna.available,null);
 assert.equal(outdoor.admission[0].prices[0],"Gratis inngang");assert.equal(outdoor.reservationOnly,undefined);
 assert.equal(indoor.id,skuretId);assert.equal(indoor.reservationOnly,true);assert.equal(indoor.amenities.sauna.available,true);
 assert.equal(indoor.amenities.divingTower.available,null);assert.deepEqual(indoor.hours,[]);assert.deepEqual(outdoor.hours,[]);
 assert.deepEqual(indoor.admission.map(a=>a.prices),[["Felles sauna 149 kr","Felles sauna med Aufguss 249 kr"],["Privat booking 2 000 kr","Tillegg Aufguss 550 kr"]]);
 assert.equal(outdoor.amenities.cafe.available,null);
 const health=await collectionHealth(previous,new Date(at));
 assert.ok(health.queue.some(q=>q.section===skuretId||q.sectionId===skuretId)); // new inventory has real unanswered fields
});
test("Exact current identity, period and failed source verification guard, no previous-fact mutation",()=>{
 const wrong=f();wrong.sections[1].address="Elsesro 58";
 assert.equal(sandvikenVenue("no",wrong),false);
 const wrongPin=f();wrongPin.sections[0].location[0]+=0.1;assert.equal(sandvikenVenue("no",wrongPin),false);
 const wrongScope=f();wrongScope.sections[1].reservationOnly=false;assert.equal(sandvikenVenue("no",wrongScope),false);
 assert.equal(sandvikenDue("shared",at),true);assert.equal(sandvikenDue("shared","2027-02-01T00:00:00Z"),false);assert.equal(sandvikenDue("free","2026-12-31T23:00:00Z"),false);
 const exact=f(),before=structuredClone(exact);
 assert.equal(applySandvikenReceipt(exact,"free",at,"<head><title>Sandviken Sjøbad</title></head><main><h1>Sandviken Sjøbad</h1><p>Gratis inngang</p></main>"),false);
 assert.deepEqual(exact,before);
});
test("Production route is exact and does not infer a weekly hour or transfer sauna pricing to free bathing",async()=>{
 const snapshot={...structuredClone(seed),cardThumbnails:undefined,facilities:[f()]};
 const plan=[],offline=async()=>{throw Error("unexpected network");};
 await refreshNordicCatalogue(snapshot,{now:new Date("2026-12-30T00:00:00Z"),plan:(...a)=>plan.push(a),download:offline,fetchImpl:offline});
 assert.equal(plan.length,0);
 await refreshNordicCatalogue(snapshot,{now:new Date(at),plan:(...a)=>plan.push(a),download:offline,fetchImpl:offline});
 assert.deepEqual(plan.filter(x=>x[2]==="sandviken-exact").map(x=>x.slice(0,4)),[
 [sandvikenId,"filters","sandviken-exact",sandvikenSources.site.url],
 [sandvikenId,"admission","sandviken-exact",sandvikenSources.free.url],
 [skuretId,"filters","sandviken-exact",sandvikenSources.shared.url],
 [skuretId,"admission","sandviken-exact",sandvikenSources.shared.url],
 [skuretId,"admission","sandviken-exact",sandvikenSources.private.url]]);
 const calls=[];
 const result=await refreshNordicCatalogue(snapshot,{now:new Date(at),download:async u=>{calls.push(u);throw Error("offline");},fetchImpl:offline,report:()=>{}});
 const expected=structuredClone(snapshot.facilities),reviewed={"no-sandviken-sjobad":[{"url":"https://www.bergen.kommune.no/api/rest/bilder/V62289940?scaleWidth=1400&cropX1=0&cropY1=280&cropX2=3072&cropY2=2022","source":"https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/badeplasser/bergenhus/sandviken-sjobad","publisher":"Bergen kommune","credit":"Trude Haugen","caption":"Sandviken Sjøbad","cover":true}],"no-skuret-sauna":[{"url":"https://adoarena-no.s3.amazonaws.com/images/Sandviken_sauna_SKURET_1.width-800.jpg","source":"https://adoarena.no/kurs-aktiviteter/sandviken-sjobad/skuret-sauna-felles-booking/","publisher":"AdO arena","caption":"Skuret Sauna ved Sandviken Sjøbad","cover":true}]};
 for(const facility of expected)for(const section of facility.sections)if(reviewed[section.id])section.photos=reviewed[section.id];
 assert.deepEqual(result.facilities,expected);
 assert.deepEqual(calls,["site","free","shared","private"].map(k=>sandvikenSources[k].url));
});
