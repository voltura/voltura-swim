import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";

const ids=["no-eid-melhus-svommehall","no-lundamo-svommehall"],now=new Date("2026-12-31T14:00:00Z");
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Eid and Lundamo public school pools are distinct from Gimse and the unrelated Eid in Stad",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&!ids.includes(f.id)&&!["no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"00c2ded80016d4cd1c40b9fe009d491c23654320f5989b01bf99e9699844d610");
  assertNorwegianReplay(old);
  assert.ok(seed.facilities.some(f=>f.id==="no-eid-svommehall"&&f.municipalityCode==="4649"));
  assert.deepEqual(seed.facilities.filter(f=>f.municipalityCode==="5028").map(f=>f.id),["no-gimse-svommehall",...ids]);
  for(const id of ids){
    const f=get(id),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
    assert.ok(r.matches(f,s));
    assert.equal(r.through,"2027-04-30");
    for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
      const changed=get(id);mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
    }
    assert.equal(s.reservationOnly,undefined);
    assert.equal(s.pools[0].temperature,undefined);
    assert.equal(s.amenities.sauna.available,true);
    assert.equal(s.amenities.babysim.available,null);
    assert.equal(s.admission[0].prices[0],"Voksen 50 kr");
    assert.equal(s.admission[0].prices[1],"Barn under 16 år 30 kr");
    assert.match(s.admission[0].prices[2],/Mandag småbarnsparti/);
    const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
    assert.equal(pages.length,1);assert.equal(pages[0].rules.length,3);
  }
  assert.deepEqual(get(ids[0]).sections[0].pools[0].depth,[1.05,1.9]);
  assert.deepEqual(get(ids[1]).sections[0].pools[0].depth,[0.95,3.5]);
});

test("Melhus school holidays override the visitor programmes; separate puljes include documented early water exit",()=>{
  const eid=get(ids[0]).sections[0],l=get(ids[1]).sections[0];
  const windows=(s,day)=>hoursFor(s,s.hours[0],day)?.map(x=>[x.start,x.end,x.restricted??false,x.note??""]);
  for(const d of ["2026-12-31","2027-01-04","2027-02-23","2027-03-23","2027-03-29"]) for(const section of [eid,l])assert.deepEqual(windows(section,d),[]);
  assert.deepEqual(windows(eid,"2027-01-05"),[[1020,1065,false,""],[1080,1125,false,""],[1140,1185,true,"Ikke adgang for barn"]]);
  assert.deepEqual(windows(eid,"2027-01-11"),[[1020,1065,true,"Småbarnsparti"],[1080,1125,true,"Småbarnsparti"],[1140,1185,true,"Helsebad"]]);
  assert.deepEqual(windows(l,"2027-01-05"),[[960,1005,false,""],[1020,1065,false,""],[1080,1125,true,"Damebading, over 16 år"],[1125,1185,true,"Damebading, over 16 år"]]);
  assert.deepEqual(windows(l,"2027-01-06").at(-1),[1125,1185,true,"Over 16 år"]);
  assert.deepEqual(windows(l,"2027-01-11"),[[960,1095,true,"Småbarnsparti"],[1110,1185,true,"Vanntrim, over 16 år"]]);
  assert.equal(eid.hours[0].facilityOnly,true);
  assert.equal(l.hours[0].facilityOnly,true);
  assert.equal(windows(l,"2027-05-01"),undefined);
  assert.equal(hoursFor(l,l.hours[1],"2027-01-06"),null);
});
