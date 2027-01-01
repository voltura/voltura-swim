import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {documentedAmenity} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
for(const id of ["dk-hadsund-svoemmehal","dk-alhede-hallernes-svoemmehal","dk-humlehoej-svoemmehal","dk-sportspark-blaavandshuk"])test(id+" exact named programme, expiry and unchanged public hours",async()=>{
 const d=structuredClone(data),f=d.facilities.find(f=>f.id===id),s=f.sections[0],preserve=structuredClone(s.hours);
 const rules=swimOrganiserReviews.filter(r=>r.sectionId===id),api=swimOrganiserCollector(rules),candidate={market:"dk",facilities:[f]};
 assert.equal(api.swimOrganiserPages(f,s,"2026-12-31").length,1);
 assert.deepEqual(api.swimOrganiserPages(f,{...s,address:"Different venue"},"2026-12-31"),[]);
 assert.equal(await api.refreshNordicSwimOrganisers({candidate,reviewedSeed:structuredClone(candidate),checkedAt:"2026-12-31T16:34:10Z",sharedDownload:async()=>assert.fail("Unexpected download"),report:assert.fail,canStartSource:()=>false}),true);
 const r=rules.find(rule=>rule.key==="classes"&&rule.checkedAt<="2026-12-31T16:34:10Z");assert.ok(r);const endDate=new Date(r.validTo);endDate.setUTCDate(endDate.getUTCDate()+1);assert.equal(documentedAmenity(s,r.key,r.validTo).available,true);assert.equal(documentedAmenity(s,r.key,endDate.toISOString().slice(0,10)).available,null);
 assert.notEqual(s.amenities.babysim?.available,true);assert.deepEqual(s.hours,preserve);assert.ok(isCatalogue(d));
});
