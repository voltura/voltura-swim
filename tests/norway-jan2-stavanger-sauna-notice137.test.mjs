import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyStavangerSaunaNotice137,stavangerSaunaNotice137} from "../scripts/norwegian-stavanger-sauna-notice137.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id=stavangerSaunaNotice137.sectionId,notice=stavangerSaunaNotice137.notice,at="2027-01-02T07:00:00Z";
const origin=seed.facilities.find(f=>f.id===id),entry={facility:origin,section:origin.sections[0]};
test("exact Stavanger male-changing-room sauna disruption leaves all ordinary swimming data and sauna unchanged",()=>{
 const f=structuredClone(origin),s=f.sections[0],before=structuredClone(s);
 assert.equal(applyStavangerSaunaNotice137("no",f,s,entry,at),true);
 assert.deepEqual(s.notices,[...before.notices,notice]);assert.deepEqual({...s,notices:before.notices},before);
 assert.equal(notice.unavailableAmenities,undefined);assert.equal(applyStavangerSaunaNotice137("no",f,s,entry,at),false);
 for(const variant of ["wrong","early","expired","prior"]){
  const f=structuredClone(origin),s=f.sections[0];let t=at;
  if(variant==="wrong")s.location=[0,0];
  if(variant==="early")t="2027-01-02T03:00:00Z";
  if(variant==="expired")t="2027-01-03T23:00:00Z";
  if(variant==="prior")s.notices=[{...notice,text:"Badstu i herregarderoben er defekt, eksisterende uavhengig melding."}];
  const before=structuredClone(s);assert.equal(applyStavangerSaunaNotice137("no",f,s,entry,t),false,variant);assert.deepEqual(s,before);
 }
});
test("whole catalogue static receipt preserves current sauna affirmative",()=>{
 const c=structuredClone(seed);applyReviewedSections(c,seed,at,()=>{});validateMarketCatalogue("no",c,true);
 const s=c.facilities.find(f=>f.id===id).sections[0];assert.equal(s.amenities.sauna.available,true);assert.ok(s.notices.some(n=>JSON.stringify(n)===JSON.stringify(notice)));
});
