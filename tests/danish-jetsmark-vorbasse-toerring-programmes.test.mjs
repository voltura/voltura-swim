import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {documentedAmenity} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
for(const id of ["dk-svoemmehallen-i-gudenaacenteret","dk-jetsmark-svoemmehal","dk-vorbasse-svoemmehal"])test(id+" exact named programme, expiry and unchanged public hours",async()=>{
 const d=structuredClone(data),f=d.facilities.find(f=>f.id===id),s=f.sections[0],preserve=structuredClone(s.hours);
 const rules=swimOrganiserReviews.filter(r=>r.sectionId===id),api=swimOrganiserCollector(rules),candidate={market:"dk",facilities:[f]};
 assert.ok(api.swimOrganiserPages(f,s,"2026-12-31").length);
 if(id.includes("jetsmark")){assert.equal(api.swimOrganiserPages(f,{...s,website:"https://jic.dk/svoemmehal.html"},"2026-12-31").length,2);assert.equal(api.swimOrganiserPages(f,{...s,website:"https://jic.dk/unknown.html"},"2026-12-31").length,0);}
 assert.deepEqual(api.swimOrganiserPages(f,{...s,address:"Different venue"},"2026-12-31"),[]);
 assert.equal(await api.refreshNordicSwimOrganisers({candidate,reviewedSeed:structuredClone(candidate),checkedAt:"2026-12-31T16:32:10Z",sharedDownload:async()=>assert.fail("Unexpected download"),report:assert.fail,canStartSource:()=>false}),true);
 // The later Tørring baby observation was not known at the Dec 31 clock.
 const initial="2026-12-31T16:32:10Z";
 for(const r of rules.filter(r=>Date.parse(r.checkedAt)>Date.parse(initial))){
   assert.equal(documentedAmenity(s,r.key,r.validTo).available,null);
   const before=new Date(Date.parse(r.checkedAt)-1).toISOString();
   await api.refreshNordicSwimOrganisers({candidate,reviewedSeed:structuredClone(candidate),checkedAt:before,sharedDownload:async()=>assert.fail("Unexpected download"),report:assert.fail,canStartSource:()=>false});
   assert.equal(documentedAmenity(s,r.key,r.validTo).available,null);
   assert.equal(await api.refreshNordicSwimOrganisers({candidate,reviewedSeed:structuredClone(candidate),checkedAt:r.checkedAt,sharedDownload:async()=>assert.fail("Unexpected download"),report:assert.fail,canStartSource:()=>false}),true);
   assert.deepEqual(s.amenities[r.key].source,{url:r.url,checkedAt:r.checkedAt});
 }
 for(const r of rules){const endDate=new Date(r.validTo);endDate.setUTCDate(endDate.getUTCDate()+1);assert.equal(documentedAmenity(s,r.key,r.validTo).available,true);assert.equal(documentedAmenity(s,r.key,endDate.toISOString().slice(0,10)).available,null);}
 assert.deepEqual(s.hours,preserve);assert.ok(isCatalogue(d));
});
