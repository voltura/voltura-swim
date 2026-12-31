import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {documentedAmenity} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";

test("Forum Faaborg direct booking confirms infant class only through the named date",async()=>{
 const d=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
 const id="dk-forum-faaborg-svoemmehal",f=d.facilities.find(f=>f.id===id),s=f.sections[0],preserve=structuredClone(s.hours);
 const rules=swimOrganiserReviews.filter(r=>r.sectionId===id),api=swimOrganiserCollector(rules),candidate={market:"dk",facilities:[f]};
 assert.deepEqual(api.swimOrganiserPages(f,s,"2026-12-31"),rules.map(r=>({url:r.url,keys:[r.key],validTo:r.validTo})));
 assert.deepEqual(api.swimOrganiserPages(f,{...s,address:"Different venue"},"2026-12-31"),[]);
 assert.equal(await api.refreshNordicSwimOrganisers({candidate,reviewedSeed:structuredClone(candidate),checkedAt:"2026-12-31T16:27:10Z",sharedDownload:async()=>assert.fail("Unexpected download"),report:assert.fail,canStartSource:()=>false}),true);
 assert.equal(documentedAmenity(s,"babysim","2027-01-12").available,true);
 assert.equal(documentedAmenity(s,"babysim","2027-01-13").available,null);
 assert.equal(documentedAmenity(s,"classes","2027-01-31").available,true);
 assert.deepEqual(s.hours,preserve);assert.ok(isCatalogue(d));
});
