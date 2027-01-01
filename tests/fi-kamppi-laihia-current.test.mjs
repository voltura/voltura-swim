import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
function venue(id){const f=structuredClone(fi.facilities.find(f=>f.id===id));return {cat:{...fi,facilities:[f]},s:f.sections.find(s=>s.id===id)};}
test("Kamppi no independent public gym at existing booked-only city facility, planned closure only, preserve other offers",async()=>{
 const id="fi-kampin-liikuntakeskuksen-uima-allas",{cat,s}=venue(id),e=finnishVisitorReviews.find(r=>r.section===id).entries[0];
 const prior={hours:structuredClone(s.hours),pools:structuredClone(s.pools),admission:structuredClone(s.admission),amenities:structuredClone(s.amenities)};
 assert.ok((await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.field==="gym"));
 applyFinnishVisitorFacts(cat,"2027-01-01T13:18:00Z");assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-05-31");assert.match(s.amenities.gym.note,/vapaaharjoittelua ei ole/);
 assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.pools,prior.pools);
 assert.deepEqual({...s.amenities,gym:prior.amenities.gym},prior.amenities);assert.match(s.notices[0].text,/kesäkuu 2027 – elokuu 2028/);assert.notEqual(s.notices[0].closed,true);
 assert.ok(!(await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.field==="gym"));
 assert.ok((await collectionHealth(cat,new Date("2027-06-01T00:00:00Z"))).queue.some(q=>q.field==="gym"));
 s.amenities.gym={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
 recordFinnishVisitorFacts(s,e,"2027-06-02T00:00:00Z",true);assert.equal(s.amenities.gym.available,true);
 const other=venue("fi-kampin-liikuntakeskuksen-uima-allas").s;other.id="fi-other";recordFinnishVisitorFacts(other,e,"2027-01-01T13:18:00Z");assert.equal(other.amenities.gym.available,null);
});
test("Laihia existing public sauna after HVAC-only repair, no invented tariff/hours",async()=>{
 const id="fi-laihian-uimahalli",{cat,s}=venue(id),e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.amenities?.sauna);
 const hours=structuredClone(s.hours),pools=structuredClone(s.pools),admission=structuredClone(s.admission),amenities=structuredClone(s.amenities);
 assert.ok((await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.field==="sauna"));
 recordFinnishVisitorFacts(s,e,"2027-01-01T13:18:00Z");assert.equal(s.amenities.sauna.available,true);assert.match(s.amenities.sauna.note,/ilmanvaihtokoneita/);
 assert.ok(!(await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.field==="sauna"));
 assert.deepEqual(s.hours,hours);assert.deepEqual(s.admission,admission);assert.deepEqual(s.pools,pools);assert.deepEqual({...s.amenities,sauna:amenities.sauna},amenities);
});
