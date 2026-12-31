import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {documentedAmenity} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const id="dk-hornsyld-idraetscenter",rules=swimOrganiserReviews.filter(r=>r.sectionId===id);
const at="2026-12-31T16:04:00Z";
test("Hornsyld distinguishes upcoming club term from the operator's parent-child booking offer",async()=>{
 const d=structuredClone(data),f=d.facilities.find(f=>f.id===id),s=f.sections[0];
 const api=swimOrganiserCollector(rules),candidate={market:"dk",facilities:[f]},reviewedSeed=structuredClone(candidate);
 const preserve=structuredClone(s.hours),args={candidate,reviewedSeed,checkedAt:at,sharedDownload:async()=>assert.fail("Unexpected download"),report:assert.fail,canStartSource:()=>false};
 assert.equal(api.swimOrganiserPages(f,s,"2026-12-31").length,2);
 assert.equal(api.swimOrganiserPages(f,{...s,address:"Different venue"},"2026-12-31").length,0);
 assert.equal(await api.refreshNordicSwimOrganisers(args),true);
 assert.equal(documentedAmenity(s,"classes","2027-05-30").available,true);
 assert.equal(documentedAmenity(s,"classes","2027-05-31").available,null);
 assert.equal(documentedAmenity(s,"babysim","2027-01-31").available,true);
 assert.equal(documentedAmenity(s,"babysim","2027-02-01").available,null);
 assert.match(s.amenities.classes.guidance,/foreløbig/);
 assert.match(s.amenities.babysim.guidance,/ikke bekræftet/);
 assert.deepEqual(s.hours,preserve);
 assert.ok(isCatalogue(d));
});
