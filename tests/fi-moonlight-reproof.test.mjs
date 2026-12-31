import test from "node:test";
import assert from "node:assert/strict";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";
test("Moonlight reproof renews unchanged exact offer only after observed digest date",()=>{
 const review=finnishVisitorReviews.find(r=>r.section==="fi-st-george-care");
 const entry=review.entries.find(e=>e.admission);
 const html="<title>Moonlight</title><main><h1>Moonlight Swim</h1><p>Verified event</p></main>";
 const s={id:review.section,name:review.name,address:review.address,website:review.website,environment:review.environment,reservationOnly:true,sources:{},amenities:{},pools:[],
  admission:[{...structuredClone(entry.admission),url:entry.url,checkedAt:entry.checkedAt},{...entry.priorAdmission,terms:entry.retainTerms}]};
 const f={id:review.section,municipalityCode:review.code,sections:[s]};
 const early="2026-12-31T11:00:00Z",at="2026-12-31T11:20:00Z";
 assert.ok(!finnishVisitorPages("fi",f,early,true).some(p=>p.entry===entry));
 const page=finnishVisitorPages("fi",f,at,true).find(p=>p.entry===entry);
 const proof={...page,entry:{...entry,digest:nordicPageFingerprint(html,entry.url).digest}};
 assert.throws(()=>applyFinnishVisitorPage(proof,s,html,early));
 assert.throws(()=>applyFinnishVisitorPage(proof,s,html.replace("Verified event","Changed"),at));
 const edited=structuredClone(s);edited.admission[0].prices.push("independent");
 applyFinnishVisitorPage(proof,edited,html,at);
 assert.equal(edited.admission[0].checkedAt,entry.checkedAt);
 applyFinnishVisitorPage(proof,s,html,at);
 assert.equal(s.admission[0].checkedAt,at);
 assert.equal(s.admission[1].checkedAt,entry.priorAdmission.checkedAt);
});
