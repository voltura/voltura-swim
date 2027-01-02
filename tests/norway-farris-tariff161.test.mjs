import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {farris161,matchFarrisVenue161,applyFarris161Receipt} from "../scripts/norwegian-farris-tariff161.mjs";
import {norwegianTariffRoute,verifyNorwegianTariff,applyVerifiedNorwegianTariff} from "../scripts/norwegian-reviewed-admission.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const r=farris161,at=new Date("2027-01-02T14:35:00Z");
function catalog(){const f=structuredClone(catalogue.facilities.find(x=>x.id===r.id));f.sections[0].admission=[{url:r.url,checkedAt:"2027-01-01T14:16:51.750Z",...structuredClone(r.previous)}];return {market:"no",facilities:[f]};}
test("Farris current package prices renew only the exact pinned venue and previous tariff",()=>{
 const c=catalog(),f=c.facilities[0],s=f.sections[0],original=structuredClone(s);
 assert.ok(matchFarrisVenue161(f,s));assert.deepEqual(norwegianTariffRoute(f,at),[r.url]);
 assert.equal(applyFarris161Receipt(c,catalog(),at.toISOString()),true);
 assert.deepEqual(s.admission,[{url:r.url,checkedAt:r.checkedAt,...r.offer}]);
 assert.deepEqual({...s,admission:original.admission},original);
 assert.equal(norwegianTariffRoute(f,at),undefined);
 assert.deepEqual(norwegianTariffRoute(f,new Date("2027-01-03T03:00:00Z")),[r.url]);
 assert.equal(applyFarris161Receipt(c,catalog(),at.toISOString()),false);
 for(const wrong of ["address","location","website"]){const x=catalog();x.facilities[0].sections[0][wrong]="other";assert.equal(applyFarris161Receipt(x,catalog(),at.toISOString()),false);}
 assert.equal(applyFarris161Receipt(catalog(),catalog(),"2027-01-03T08:00:00Z"),false);
});
test("Farris current tariff route fails closed against altered article and unverified update",async()=>{
 const c=catalog(),s=c.facilities[0].sections[0],original=structuredClone(s);
 await assert.rejects(verifyNorwegianTariff([r.url],async()=>"<title>changed</title>",assert.fail,()=>true,at.toISOString()),/Tariff or conditions changed/u);
 applyVerifiedNorwegianTariff(s,[r.url],at.toISOString(),false);assert.deepEqual(s,original);
 applyVerifiedNorwegianTariff(s,[r.url],at.toISOString(),true);assert.deepEqual(s.admission,[{url:r.url,checkedAt:at.toISOString(),...r.offer}]);
});
test("Native Farris operator page matches complete reviewed package article", {skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 assert.equal(await verifyNorwegianTariff([r.url],u=>fetchNordicSource(u,{retries:0}),assert.fail,()=>true,at.toISOString()),true);
});
