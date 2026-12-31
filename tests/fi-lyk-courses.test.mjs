import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {swimOrganiserArticle} from "../scripts/swim-organisers-source.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {reviewSlot} from "../scripts/nordic-review-slots.mjs";
const row=swimOrganiserReviews.find(r=>r.facilityId==="fi-lauttasaaren-uimahalli-lauttasaaren-yhteiskoulu");
const fixture=readFileSync(new URL("./fixtures/fi-lyk-courses-2026-12-31/notice.projected.html",import.meta.url),"utf8");

test("Exact public LYK bulletin fingerprint ignores only content outside the validated notice",()=>{
 assert.equal(swimOrganiserArticle(fixture,row.url).digest,row.digest);
 assert.equal(swimOrganiserArticle(fixture+"<p>Site sign-in message changed.</p>",row.url).digest,row.digest);
 for(const changed of [fixture.replace("Helsingfors Simsällskap r.f. myClub","Another club"),
    fixture.replace('class="richtext"','class="richtext" hidden'),fixture.replace('id="notification"','id="other"')]) {
   assert.throws(()=>swimOrganiserArticle(changed,row.url));
 }
 assert.notEqual(swimOrganiserArticle(fixture.replace("23.5. 2027","1.5. 2027"),row.url).digest,row.digest);
});
test("LYK classes apply to the exact pool and expire after the published term",async()=>{
 const [name,operator,municipalityCode,pool,address,environment,reservationOnly]=row.destination;
 const section={id:row.sectionId,name:pool,website:row.website,address,environment,reservationOnly,amenities:{classes:{available:null}}};
 const f={id:row.facilityId,name,operator,municipalityCode,sections:[section]};
 const candidate={market:"fi",facilities:[f]},reviewedSeed=structuredClone(candidate);
 const collector=swimOrganiserCollector([row]);const args={candidate,reviewedSeed,checkedAt:row.checkedAt,canStartSource:()=>true,sharedDownload:async()=>fixture,report:assert.fail};
 assert.equal(collector.swimOrganiserPages(f,{...section,address:"Other pool"},"2026-12-31").length,0);
 assert.equal(await collector.refreshNordicSwimOrganisers(args),true);
 assert.equal(section.amenities.classes.available,true);
 assert.equal(section.amenities.classes.validTo,"2027-05-23");
 let time=Math.floor(Date.parse(args.checkedAt)/1_800_000)*1_800_000+1_800_000;
 while(reviewSlot(new Date(time).toISOString())!==0) time+=1_800_000;
 const due=new Date(time).toISOString(), before=structuredClone(section.amenities.classes);
 assert.equal(await collector.refreshNordicSwimOrganisers({...args,checkedAt:due,sharedDownload:async()=>fixture.replace("23.5. 2027","1.5. 2027"),report:()=>{}}),false);
 assert.deepEqual(section.amenities.classes,before);
 assert.equal(await collector.refreshNordicSwimOrganisers({...args,checkedAt:"2027-05-24T12:00:00Z"}),true);
 assert.deepEqual(section.amenities.classes,{available:null});
});
