import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {federationCourseFingerprint} from "../scripts/norwegian-federation-courses.mjs";
const at="2026-12-31T16:46:00Z",ids=["no-sofiemyrhallen","no-tastahallen"];
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
const page=f=>nordicReviewedArticles("no",f,at,true).find(p=>p.url.startsWith("https://tryggivann.no/")&&p.keys.includes("babysim"));
test("Named Federation courses add baby swimming only, preserving public timetable and prices",()=>{
  for(const id of ids){
    const f=get(id),s=f.sections[0],p=page(f),r=p.rules[0];assert.ok(p);
    const before=structuredClone(s),source={url:p.url,checkedAt:at};
    assert.equal(recordNordicVisitorFacts(s,r,source,false),true);assert.equal(s.amenities.babysim.available,true);
    assert.deepEqual(s.sources,before.sources);assert.deepEqual(s.hours,before.hours);
    assert.deepEqual(s.admission,before.admission);assert.ok(s.visit.links.some(x=>x.url===p.url));
    assert.equal(recordNordicVisitorFacts(s,r,source,false),false);
    const wrong=get(id);wrong.sections[0].address="Another place";
    assert.ok(!page(wrong));assert.ok(!nordicReviewedArticles("no",f,"2027-07-01T00:00:00Z",true).some(x=>x.url===p.url));
  }
});
test("Federation current public pages contain exact 2027 course IDs and pool, not enrolment counts",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  for(const id of ids){const f=get(id),p=page(f),r=p.rules[0],html=await fetchNordicSource(p.url),proof=federationCourseFingerprint(html,p.url);
    assert.equal(proof.digest,r.digest);assert.ok(proof.text.includes(r.amenities.babysim));
    applyNordicReviewedArticle(p,f.sections[0],html,at);assert.equal(f.sections[0].amenities.babysim.available,true);
    assert.throws(()=>federationCourseFingerprint(html.replaceAll(id===ids[0]?"Sofiemyrhallen":"Tasta varmtvann","Another pool"),p.url),/changed/u);
  }
});
