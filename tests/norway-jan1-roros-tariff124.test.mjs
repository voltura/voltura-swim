import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {recordNordicTicket,applyNordicTicketReview,nordicTicketReviews} from "../scripts/nordic-reviewed-tickets.mjs";
const id="no-roros-hotell-badeanlegg",rules=nordicTicketReviews.get(id),newRule=rules.find(r=>r.checkedAt==="2027-01-01T22:00:32.230Z"),oldRule=rules.find(r=>r.checkedAt==="2026-12-31T11:31:57.053Z");
const f=()=>structuredClone(seed.facilities.find(f=>f.id===id)),at="2027-01-02T00:00:00Z";
test("Røros current ordinary identical fee restoration, not a new price or altered scope",()=>{
 const venue=f(),s=venue.sections[0],entry={facility:structuredClone(venue),section:structuredClone(s)};
 s.admission=[structuredClone(newRule.previous)];const before=structuredClone(s);
 assert.equal(applyNordicTicketReview("no",venue,s,entry,at),true);
 assert.deepEqual(s,{...before,admission:[{...newRule.previous,checkedAt:newRule.checkedAt}]});
 assert.equal(oldRule.until,newRule.checkedAt);
});
test("Do not renew old article or replace independent new price",()=>{
 const s=f().sections[0],prior=structuredClone(newRule.previous);s.admission=[prior];
 assert.equal(recordNordicTicket(s,oldRule,{url:oldRule.url,checkedAt:at},true),false);
 s.admission=[{...prior,prices:["Uavhengig pris 300 kr"],checkedAt:at}];
 assert.equal(recordNordicTicket(s,newRule,{url:newRule.url,checkedAt:at},true),false);
});
