import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {reykjabodBathhouseNote as rule} from "../scripts/iceland-reykjabod-bathhouse-note.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
const at="2027-01-02T06:30:00Z";
function fixture(){const cat=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url)));const f=cat.facilities.find(f=>f.id===rule.sectionId),s=f.sections[0];return {f,s,entry:{facility:structuredClone(f),section:structuredClone(s)}};}
test("136 Reykjaböð premium bath temperatures supplemental only, no general filter or pool mutation",()=>{
 const {f,s,entry}=fixture();
 // Apply earlier independent reviews first, including existing outdoor
 // cold-pool temperature receipts. This new note has not yet been checked.
 applyNordicVisitorReview("is",f,s,entry,"2027-01-02T03:00:00Z");
 const before=structuredClone(s),oldVisit=structuredClone(s.sources.visit),oldPools=structuredClone(s.pools),oldAmenities=structuredClone(s.amenities);
 assert.ok(s.visit.links.some(l=>l.url===rule.url));assert.ok(applyNordicVisitorReview("is",f,s,entry,at));
 assert.ok(s.visit.notes.includes(rule.supplementalVisit.note));assert.deepEqual(s.sources.visit,oldVisit);assert.deepEqual(s.pools,oldPools);
 // Earlier independent reviewed facts may also apply to this seed; this
 // supplement does not set hotTub or add pool measurements.
 assert.deepEqual(s.amenities.hotTub,oldAmenities.hotTub);
 const page=nordicReviewedArticles("is",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);assert.ok(page.keys.includes("visitor"));
 const early=fixture();applyNordicVisitorReview("is",early.f,early.s,early.entry,"2027-01-02T03:00:00Z");assert.ok(!early.s.visit.notes.includes(rule.supplementalVisit.note));
 const wrong=fixture();wrong.s.address="Other address";applyNordicVisitorReview("is",wrong.f,wrong.s,wrong.entry,at);assert.ok(!wrong.s.visit.notes.includes(rule.supplementalVisit.note));
 const independent=fixture();independent.s.sources.visit={url:"https://example.com/independent",checkedAt:at};applyNordicVisitorReview("is",independent.f,independent.s,independent.entry,at);assert.ok(!independent.s.visit.notes.includes(rule.supplementalVisit.note));
 assert.ok(!before.visit.notes.includes(rule.supplementalVisit.note));
});
