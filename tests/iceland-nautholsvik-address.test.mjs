import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {migrateNautholsvikAddress,correctedNautholsvikDestination} from "../scripts/iceland-nautholsvik-address.mjs";
import {matchesNordicReviewPin} from "../scripts/nordic-review-destination.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const id="is-nautholsvik",now=new Date("2027-01-01T07:17:00Z"),before=new Date("2027-01-01T07:03:59Z");
const copy=()=>structuredClone(catalogue);
const facility=c=>c.facilities.find(f=>f.id===id);
const oldPin=["Ylströndin í Nauthólsvík","","0000","Ylströndin í Nauthólsvík","Nauthólsvegi 106, 102 Reykjavík","outdoor",false];
const newAddress="Nauthólsvegi 102, 102 Reykjavík";
test("corrects the known beach service-house street number only and retains the beach destination point",()=>{
  const c=copy(),original=copy();
  assert.equal(migrateNautholsvikAddress(c,before.toISOString()),false);
  assert.deepEqual(c,original);
  assert.equal(migrateNautholsvikAddress(c,now.toISOString()),true);
  const s=facility(c).sections[0],source=s.sources.location;
  assert.equal(s.address,newAddress);
  assert.equal(source.checkedAt,"2027-01-01T07:04:00.000Z");
  assert.ok(source.url.includes("Afgrei%C3%B0slufundur_byggingarfulltr%C3%BAa_13._%C3%A1g%C3%BAst_2024"));
  const expected=facility(original).sections[0];expected.address=newAddress;expected.sources.location=source;
  assert.deepEqual(c,original);
  assert.equal(migrateNautholsvikAddress(c,now.toISOString()),false);
  validateMarketCatalogue("is",c);
});
test("does not migrate a different place, different point or independently reviewed location",()=>{
  for(const modify of [f=>f.operator="Other",f=>f.sections[0].address="Other",f=>f.sections[0].location=[1,2],f=>f.sections[0].sources.location={url:"https://example.invalid/",checkedAt:now.toISOString()},f=>f.sections[0].reservationOnly=true]){
    const c=copy();modify(facility(c));const prior=structuredClone(c);
    assert.equal(migrateNautholsvikAddress(c,now.toISOString()),false);assert.deepEqual(c,prior);
  }
});
test("reviewed source pins keep their original provenance on the exactly corrected beach only",()=>{
  const c=copy(),f=facility(c),s=f.sections[0];
  const sources=nordicReviewedArticles("is",f,now.toISOString(),true).map(p=>p.url);
  migrateNautholsvikAddress(c,now.toISOString());
  assert.ok(correctedNautholsvikDestination(f,s,oldPin[4]));assert.ok(matchesNordicReviewPin(f,s,oldPin));
  assert.deepEqual(nordicReviewedArticles("is",f,now.toISOString(),true).map(p=>p.url),sources);
  const other=structuredClone(s);other.location[0]+=0.01;assert.equal(matchesNordicReviewPin(f,other,oldPin),false);
  delete s.sources.location;assert.equal(matchesNordicReviewPin(f,s,oldPin),false);
});
test("offline refresh migrates a live legacy catalogue and reviewed seed without mutating callers",async()=>{
  const c=copy(),seed=copy(),original=copy();
  const f=await refreshNordicCatalogue(c,{now,reviewedSeed:seed,canStartSource:()=>false,report:()=>{},download:async()=>{throw Error("unexpected network")},fetchImpl:async()=>{throw Error("unexpected network")}});
  assert.equal(facility(f).sections[0].address,newAddress);
  assert.deepEqual(c,original);assert.deepEqual(seed,original);validateMarketCatalogue("is",f);
});
