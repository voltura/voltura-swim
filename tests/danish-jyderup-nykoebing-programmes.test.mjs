import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {documentedAmenity} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const at="2026-12-31T16:08:00Z";
const ids=["dk-jyderup-svoemmehal","dk-nykoebing-sjaelland-svoemmehal"];
for(const [id,end,next] of [[ids[0],"2027-04-30","2027-05-01"],[ids[1],"2027-06-16","2027-06-17"]])test(id+" named programme is scoped, expires and never claims baby swimming or public opening",async()=>{
 const d=structuredClone(data),f=d.facilities.find(f=>f.id===id),s=f.sections[0],preserve=structuredClone(s.hours);
 const rules=swimOrganiserReviews.filter(r=>r.sectionId===id),api=swimOrganiserCollector(rules);
 const candidate={market:"dk",facilities:[f]},reviewedSeed=structuredClone(candidate);
 assert.deepEqual(api.swimOrganiserPages(f,s,"2026-12-31"),[{url:rules[0].url,keys:["classes"],validTo:end}]);
 assert.deepEqual(api.swimOrganiserPages(f,{...s,address:"Different venue"},"2026-12-31"),[]);
 assert.equal(await api.refreshNordicSwimOrganisers({candidate,reviewedSeed,checkedAt:at,
   sharedDownload:async()=>assert.fail("Unexpected download"),report:assert.fail,canStartSource:()=>false}),true);
 assert.equal(documentedAmenity(s,"classes",end).available,true);
 assert.equal(documentedAmenity(s,"classes",next).available,null);
 assert.notEqual(s.amenities.babysim?.available,true);
 assert.deepEqual(s.hours,preserve);assert.ok(isCatalogue(d));
});
