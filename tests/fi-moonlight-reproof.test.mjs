import test from "node:test";
import assert from "node:assert/strict";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import { stGeorgeEventFingerprint } from "../scripts/fi-st-george-events.mjs";
test("Moonlight reproof renews unchanged exact offer only after observed digest date",()=>{
 const review=finnishVisitorReviews.find(r=>r.section==="fi-st-george-care");
 const entry=review.entries.find(e=>e.admission);
 const title="Moonlight Swim at St. George Care on 15 Jan, 19 Feb, 19 Mar & 16 Apr";
 const html='<html><head><title>'+title+'</title></head><body><div class="header journal"><div class="time">31 December, 2026</div></div><h1>'+title+'</h1><p>Verified event</p><a href="https://example.com/booking">REGISTER</a></body></html>';
 const s={id:review.section,name:review.name,address:review.address,website:review.website,environment:review.environment,reservationOnly:true,sources:{},amenities:{},pools:[],
  admission:[{...structuredClone(entry.admission),url:entry.url,checkedAt:entry.checkedAt},{...entry.priorAdmission,terms:entry.retainTerms}]};
 const f={id:review.section,municipalityCode:review.code,sections:[s]};
 const observation=Date.parse(entry.digestCheckedAt??entry.checkedAt);
 const early=new Date(observation-1000).toISOString(),at=new Date(observation+1000).toISOString();
 assert.ok(!finnishVisitorPages("fi",f,early,true).some(p=>p.entry===entry));
 const page=finnishVisitorPages("fi",f,at,true).find(p=>p.entry===entry);
 assert.ok(page);
 const proof={...page,entry:{...entry,digest:stGeorgeEventFingerprint(html,entry.url).digest}};
 assert.throws(()=>applyFinnishVisitorPage(proof,s,html,early));
 assert.throws(()=>applyFinnishVisitorPage(proof,s,html.replace("Verified event","Changed"),at));
 const edited=structuredClone(s);edited.admission[0].prices.push("independent");
 applyFinnishVisitorPage(proof,edited,html,at);
 assert.equal(edited.admission[0].checkedAt,entry.checkedAt);
 applyFinnishVisitorPage(proof,s,html,at);
 assert.equal(s.admission[0].checkedAt,at);
 assert.equal(s.admission[1].checkedAt,entry.priorAdmission.checkedAt);
});
