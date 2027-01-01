import { withoutUllensvangAdditions, ullensvangAdditionIds, postUllensvangAdditionIds } from "./helpers/norwegian-replay.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {marketInventoryDigest,validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {kvinnheradDocument} from "../scripts/norwegian-kvinnherad-document.mjs";
import {hoursFor} from "../src/availability.ts";

const ids=["no-hatlestrand-svommehall","no-rosendal-svommehall","no-undarheim-svommehall"],at="2026-12-31T14:24:05.554Z";
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Three distinct Kvinnherad public swimming destinations preserve the prior reviewed inventory",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>!ids.includes(f.id)&&!["no-velledalen-symjehall","no-hap-i-havet","no-volla-svommehall"].includes(f.id));
  old.facilities=withoutUllensvangAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"8a12d6530a65ee6b0d2f12eb7ae2628a5d16f265485733277b03a96abec81b8d");
  const original=structuredClone(old.facilities);
  assert.equal(addReviewedVenues(old,seed),true);
  assert.deepEqual(old.facilities.slice(0,original.length),original);
  assert.equal(addReviewedVenues(old,seed),false);
  assert.equal(old.facilities.length,original.length+3+2+1+ullensvangAdditionIds.length+postUllensvangAdditionIds.length);
  const [a,b,c]=ids.map(get).map(f=>f.sections[0]);
  assert.deepEqual([a.address,b.address,c.address],["Tongavegen 20, 5635 Hatlestrand","Øyro 20, 5470 Rosendal","Røsslandsvegen 5, 5460 Husnes"]);
  assert.deepEqual([a.location,b.location,c.location],[[60.05827286866517,5.917926325373733],[59.98321689756353,6.009012382413539],[59.85361828257312,5.7472190016578475]]);
  assert.equal(a.reservationOnly,true);assert.equal(a.nonPublicAccess,"bookingRequired");
  assert.match(a.booking[0].title,/SMS/u);
  for(const s of [b,c])assert.equal(s.reservationOnly,undefined);
  assert.equal(a.amenities.sauna.available,null);assert.equal(b.amenities.sauna.available,null);assert.equal(c.amenities.sauna.available,true);
  for(const s of [a,b,c]){
    assert.equal(s.admission,undefined);assert.deepEqual(s.pools,[]);
    assert.equal(s.hours[0].facilityOnly,true);
    assert.equal(s.amenities.accessible.available,null);
    assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[]);
    assert.equal(hoursFor(s,s.hours[0],"2027-01-02"),null);
    assert.equal(hoursFor(s,s.hours[0],"2027-02-01"),null);
  }
  for(const id of ids){
    const f=get(id),s=f.sections[0],r=nordicRoute("no",f,new Date(at)).norwegian;
    assert.ok(r.matches(f,s));
    const other=get(id);other.sections[0].location=[60,11];assert.equal(r.matches(other,other.sections[0]),false);
    assert.throws(()=>r.parse("<title>Kvinnherad</title><main>Changed</main>",{url:r.url(id),checkedAt:at},id),/needs review|changed/u);
  }
});
test("Kvinnherad age and group restrictions do not cross between named pools",()=>{
  const [a,b,c]=ids.map(get).map(f=>f.sections[0]);
  const read=(s,d)=>hoursFor(s,s.hours[0],d)?.map(i=>[i.start,i.end,i.note??"",i.restricted??false]);
  assert.deepEqual(read(a,"2027-01-05"),[[1020,1080,"Familiebading",true],[1080,1140,"Familiebading",true],[1140,1200,"Over 12 år",true],[1200,1260,"Over 12 år",true]]);
  assert.deepEqual(read(b,"2027-01-07"),[[1080,1140,"Familie med born opp til 12 år",true],[1140,1200,"",false],[1200,1260,"Kvinner over 16 år",true]]);
  assert.deepEqual(read(c,"2027-01-09"),[[630,690,"Familiebad",true],[690,750,"Familiebad",true],[750,810,"",false]]);
  assert.match(c.hours[0].notes[0],/partalsveker.*oddetalsveker/u);
});
test("Only exact five shuffled related links normalize without changing the timetable proof",()=>{
  const paths=["/prisregulativ-2026/kultur-og-fritid/symjehall","/prisregulativ-2026/helse-og-omsorg/varmebasseng","/prisregulativ/kultur-og-fritid/symjehall","/prisregulativ/helse-og-omsorg/varmebasseng","/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/varmebasseng"];
  const doc=(links,body="Ordinary schedule")=>'<title>Symjehallar</title><main><p>'+body+'</p><ul class="normal">'+links.map(x=>'<li><a href="'+x+'">'+x+'</a></li>').join("")+'</ul></main>';
  assert.equal(kvinnheradDocument(doc(paths)).digest,kvinnheradDocument(doc(paths.toReversed())).digest);
  assert.notEqual(kvinnheradDocument(doc(paths)).digest,kvinnheradDocument(doc(paths,"Closed")).digest);
  assert.throws(()=>kvinnheradDocument(doc(paths.slice(1))),/related links changed/u);
});
