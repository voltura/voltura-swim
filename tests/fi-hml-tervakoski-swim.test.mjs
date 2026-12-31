import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { reviewSlot } from "../scripts/nordic-review-slots.mjs";
const items = [
  ["fi-hameenlinnan-uimahalli","hameenlinna","2027-05-16"],
  ["fi-tervakosken-uimahalli","tervakoski","2027-03-01"],
];
const now="2026-12-31T09:58:00.000Z";
for(const [id,file,expiration] of items) test(id+" exact spring baby swimming proof expires with the reviewed term", async()=>{
  const row=swimOrganiserReviews.find(r=>r.facilityId===id&&r.key==="babysim");
  const fixture=read(new URL("./fixtures/fi-hml-tervakoski-swim-2027/"+file+".projected.html",import.meta.url),"utf8");
  assert.equal(swimOrganiserArticle(fixture,row.url).digest,row.digest);
  const [name,operator,municipalityCode,pool,address,environment,reservationOnly] = row.destination;
  const section={id:row.sectionId,name:pool,website:row.website,address,environment,reservationOnly,amenities:{classes:{available:true}}};
  const f={id,name,operator,municipalityCode,sections:[section]};
  const collector=swimOrganiserCollector([row]);
  assert.equal(collector.swimOrganiserPages(f,{...section,address:"Different pool"},"2026-12-31").length,0);
  const candidate={market:"fi",facilities:[f]},prior=structuredClone(candidate);
  const options={candidate,reviewedSeed:prior,checkedAt:now,canStartSource:()=>true,sharedDownload:async()=>fixture,report:assert.fail};
  assert.equal(await collector.refreshNordicSwimOrganisers(options),true);
  assert.equal(section.amenities.babysim.available,true);
  assert.equal(section.amenities.babysim.validTo,row.validTo);
  assert.deepEqual(section.amenities.classes,{available:true});
  let t=Math.floor(Date.parse(now)/1_800_000)*1_800_000+1_800_000;
  while(reviewSlot(new Date(t).toISOString())!==0)t+=1_800_000;
  const due=new Date(t).toISOString();
  const first=structuredClone(section.amenities);
  const reports=[];
  assert.equal(await collector.refreshNordicSwimOrganisers({...options,checkedAt:due,sharedDownload:async()=>fixture.replace(row.proof,"Cancelled"),report:x=>reports.push(x)}),false);
  assert.deepEqual(section.amenities,first);
  assert.equal(reports.length,1);
  assert.equal(await collector.refreshNordicSwimOrganisers({...options,checkedAt:due}),true);
  assert.equal(section.amenities.babysim.source.checkedAt,due);
  assert.equal(await collector.refreshNordicSwimOrganisers({...options,checkedAt:expiration+"T12:00:00Z"}),true);
  assert.deepEqual(section.amenities.babysim,{available:null});
});
