import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { weeklyReviewSlots, reviewSlot } from "../scripts/nordic-review-slots.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
const rows=swimOrganiserReviews.filter(r=>["no-manglerud-bad","no-okern-bad"].includes(r.facilityId)&&r.key==="classes");
assert.equal(rows.length,2);
import facilities from "./fixtures/oslo-coached-2026-12-31/facilities.json" with {type:"json"};
const fixture=(row)=>read(new URL("./fixtures/oslo-coached-2026-12-31/"+(row.facilityId==="no-okern-bad"?"rye-triathlon":"haabrann-groups")+".html",import.meta.url),"utf8"),
  now="2026-12-31T06:00:00.000Z";
for(const row of rows)test(row.facilityId+" exact organised club evidence; membership and prerequisite guidance",async()=>{
 const f=structuredClone(facilities.find(f=>f.id===row.facilityId)),s=f.sections[0],source=fixture(row);
 const parsed=swimOrganiserArticle(source,row.url);
 assert.equal(parsed.digest,row.digest);assert.ok(parsed.text.includes(row.proof));
 const {swimOrganiserPages:pages,refreshNordicSwimOrganisers:refresh}=swimOrganiserCollector([row]);
 assert.equal(pages(f,s,"2026-12-31").length,1);assert.equal(pages(f,{...s,address:"Different venue"},"2026-12-31").length,0);
 const candidate={version:1,market:"no",generatedAt:now,directories:[],facilities:[f]},reviewedSeed=structuredClone(candidate);
 const args={candidate,reviewedSeed,checkedAt:now,canStartSource:()=>false,report:assert.fail,sharedDownload:async()=>assert.fail()};
 await refresh(args);
 assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.source.checkedAt,row.checkedAt);
 assert.equal(s.amenities.classes.guidance,row.guidance);
 assert.equal(isCatalogue(candidate),true);
 assert.equal(pages(f,s,"2027-02-01").length,0);
 // A current review cannot re-date the previously reviewed fact if the
 // scheduled current article has been replaced or cancelled.
 let due=Date.parse(now);
 const slot=weeklyReviewSlots([row.url]).get(row.url);
 while(reviewSlot(new Date(due).toISOString())!==slot)due+=1_800_000;
 let issues=0;
 const changed={...args,checkedAt:new Date(due).toISOString(),canStartSource:()=>true,report:()=>issues++,sharedDownload:async()=>source.replace(row.proof,"Cancelled")};
 await refresh(changed);
 assert.equal(issues,1);assert.equal(s.amenities.classes.source.checkedAt,row.checkedAt);
 await refresh({...changed,report:assert.fail,sharedDownload:async()=>source});
 assert.equal(s.amenities.classes.source.checkedAt,changed.checkedAt);
 s.amenities.classes={available:false,source:{url:row.website,checkedAt:changed.checkedAt}};
 await refresh({...changed,report:assert.fail,sharedDownload:async()=>source});
 assert.equal(s.amenities.classes.available,false);
});
