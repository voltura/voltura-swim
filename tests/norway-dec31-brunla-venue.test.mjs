import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-brunla-svommehall",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Brunla is distinct from Hedrum although municipality publishes a shared programme",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!==id);
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"7a23acb36d792a9b8c4c120a5cf9e0487a2394d151f0284866ac990d06737cb2");assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(r.matches(seed.facilities.find(f=>f.id==="no-hedrum-svommehall"),seed.facilities.find(f=>f.id==="no-hedrum-svommehall").sections[0]),false);
  assert.deepEqual(s.pools,[]);
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.admission,undefined);
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-18T22:59:59Z",true).some(p=>p.keys.includes("admission")));
  const page=nordicReviewedArticles("no",f,"2027-01-18T23:00:00Z",true).find(p=>p.keys.includes("admission"));
  assert.deepEqual(page.rules[0].offer.prices,["Gratis inngang"]);
  assert.ok(!nordicReviewedArticles("no",f,"2027-06-22T22:00:00Z",true).some(p=>p.keys.includes("admission")));
});
test("Brunla spring public Tuesday sessions include only school-term dates and adult hours",()=>{
  const {sections:[s]}=get(),read=d=>hoursFor(s,s.hours[0],d)?.map(x=>[x.start,x.end,x.note??"",x.restricted??false]);
  for(const d of ["2026-12-31","2027-01-12","2027-02-23","2027-03-23"])assert.deepEqual(read(d),[]);
  assert.deepEqual(read("2027-01-19"),[[1080,1200,"Familiebad",false],[1200,1260,"Voksenbad",true]]);
  assert.deepEqual(read("2027-01-21"),[]);
  assert.deepEqual(read("2027-06-22"),[[1080,1200,"Familiebad",false],[1200,1260,"Voksenbad",true]]);
  assert.equal(read("2027-06-29"),undefined);
  assert.equal(s.hours[0].facilityOnly,true);
});
