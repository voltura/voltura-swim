import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
test("Orivesi pool building separate municipal gym, common products except morning fee, no invented pricing",async()=>{
 const id="fi-oriveden-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=finnishVisitorReviews.find(r=>r.section===id).entries[0],hours=structuredClone(s.hours),admission=structuredClone(s.admission),pools=structuredClone(s.pools),amenities=structuredClone(s.amenities);
 assert.ok((await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.field==="gym"));
 applyFinnishVisitorFacts(cat,"2027-01-01T13:18:00Z");assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-06-30");assert.match(s.amenities.gym.note,/Kääjäntie 4/);assert.match(s.amenities.gym.note,/paitsi aamu-uinnin kertamaksu/);
 assert.deepEqual(s.hours,hours);assert.deepEqual(s.admission,admission);assert.deepEqual(s.pools,pools);assert.deepEqual({...s.amenities,gym:amenities.gym},amenities);
 assert.ok(!(await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.field==="gym"));assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.field==="gym"));
 s.amenities.gym={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.equal(s.amenities.gym.available,true);
 s.amenities.gym={available:null};s.address="Kääjäntie 4";recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.equal(s.amenities.gym.available,null);
});
