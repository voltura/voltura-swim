import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
test("Allas complete three fixed pools, no distinct warm whirlpool, physical seawater geometry only",async()=>{
 const id="fi-allas-pool",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.allasSeaGeometry),at="2027-01-01T13:48:00Z";
 // Actual runtime originally retained the named seawater basin without
 // the older natural-temperature range and without its length.
 delete s.pools[1].length;delete s.pools[1].temperature;delete s.pools[1].temperatureSource;delete s.pools[1].note;
 const old=structuredClone(s);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="hotTub"));
 applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
 assert.deepEqual(s.pools[1],{name:"Merivesiallas",kind:"leisure",length:11,depth:[1.8,1.8]});
 assert.deepEqual(s.pools[0],old.pools[0]);assert.deepEqual(s.pools[2],old.pools[2]);assert.equal(s.pools.length,3);
 assert.deepEqual(s.amenities.sauna,old.amenities.sauna);assert.deepEqual(s.admission,old.admission);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="hotTub"));
 assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.field==="hotTub"));
 s.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
 recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.equal(s.amenities.hotTub.available,true);
 s.amenities.hotTub={available:null};s.pools.push({name:"New basin",kind:"leisure"});
 recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z");assert.equal(s.amenities.hotTub.available,null);
});
