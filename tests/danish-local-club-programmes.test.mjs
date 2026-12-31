import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {documentedAmenity} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
for(const [id,end,next] of [["dk-skagen-kultur-og-fritidscenter","2027-03-30","2027-03-31"],["dk-hjallerup-svoemmehal","2027-01-31","2027-02-01"],["dk-moens-svoemmehal","2027-02-01","2027-02-02"],["dk-fjerritslev-svoemmehal","2027-01-31","2027-02-01"]])test(id+" exact named programme, expiry and unchanged public hours",async()=>{
 const d=structuredClone(data),f=d.facilities.find(f=>f.id===id),s=f.sections[0],preserve=structuredClone(s.hours);
 const rules=swimOrganiserReviews.filter(r=>r.sectionId===id),api=swimOrganiserCollector(rules),candidate={market:"dk",facilities:[f]};
 assert.deepEqual(api.swimOrganiserPages(f,s,"2026-12-31"),[{url:rules[0].url,keys:["classes"],validTo:end}]);
 assert.deepEqual(api.swimOrganiserPages(f,{...s,address:"Different venue"},"2026-12-31"),[]);
 assert.equal(await api.refreshNordicSwimOrganisers({candidate,reviewedSeed:structuredClone(candidate),checkedAt:"2026-12-31T16:30:00Z",sharedDownload:async()=>assert.fail("Unexpected download"),report:assert.fail,canStartSource:()=>false}),true);
 assert.equal(documentedAmenity(s,"classes",end).available,true);assert.equal(documentedAmenity(s,"classes",next).available,null);
 assert.notEqual(s.amenities.babysim?.available,true);assert.deepEqual(s.hours,preserve);assert.ok(isCatalogue(d));
});
