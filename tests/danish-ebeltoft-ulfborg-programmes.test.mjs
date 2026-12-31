import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {documentedAmenity} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const at="2026-12-31T16:26:00Z";
for(const [id,keys] of [["dk-ebeltoft-svoemmehal",["classes","babysim"]],["dk-ulfborg-svoemmehal",["classes"]]])test(id+" exact named programme, expiry and unchanged public hours",async()=>{
 const d=structuredClone(data),f=d.facilities.find(f=>f.id===id),s=f.sections[0],preserve=structuredClone(s.hours);
 const rules=swimOrganiserReviews.filter(r=>r.sectionId===id),api=swimOrganiserCollector(rules);
 const candidate={market:"dk",facilities:[f]},reviewedSeed=structuredClone(candidate);
 assert.deepEqual(api.swimOrganiserPages(f,s,"2026-12-31"),rules.map(r=>({url:r.url,keys:[r.key],validTo:"2027-01-31"})));
 assert.deepEqual(api.swimOrganiserPages(f,{...s,address:"Different venue"},"2026-12-31"),[]);
 assert.equal(await api.refreshNordicSwimOrganisers({candidate,reviewedSeed,checkedAt:at,
   sharedDownload:async()=>assert.fail("Unexpected download"),report:assert.fail,canStartSource:()=>false}),true);
 for(const key of keys){assert.equal(documentedAmenity(s,key,"2027-01-31").available,true);assert.equal(documentedAmenity(s,key,"2027-02-01").available,null);}
 if(id.includes("ulfborg"))assert.notEqual(s.amenities.babysim?.available,true);
 assert.deepEqual(s.hours,preserve);assert.ok(isCatalogue(d));
});
