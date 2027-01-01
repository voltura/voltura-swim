import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandDigitalTickets119 as rules} from "../scripts/iceland-digital-tickets119.mjs";
import {hladirCafeCorrection119 as correction} from "../scripts/iceland-hladir-cafe119.mjs";
import {recordNordicTicket,applyNordicTicketReview,isSupersededNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {applyNordicVisitorReview,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {admissionVisible} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T21:30:00Z";
const site=r=>structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId));
const source=r=>({url:r.url,checkedAt:r.checkedAt});
for(const r of rules){
  test(r.sectionId+" actual current digital ordinary price supersedes only exact expired tariff",async()=>{
    const f=site(r),[s]=f.sections,b=structuredClone(s),cat={...catalogue,facilities:[f]};
    assert.deepEqual(s.admission,[r.previous]);assert.equal(admissionVisible(s.admission[0],new Date(now)),false);
    assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="admission"));
    assert.ok(applyNordicTicketReview("is",f,s,{facility:f,section:s},now));
    assert.deepEqual(s.admission,[{...source(r),...r.offer}]);
    assert.ok(admissionVisible(s.admission[0],new Date(now)));
    assert.ok(!(await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="admission"));
    assert.ok(isSupersededNordicTicket(s,r.previous));
    assert.deepEqual({...s,admission:b.admission},b);assert.ok(isCatalogue(cat));
    const page=nordicReviewedArticles("is",f,now,true).find(p=>p.rules.includes(r));assert.ok(page);assert.ok(page.keys.includes("admission"));
    for(const altered of [
      {...r.previous,terms:["Different proof"]},
      {...r.previous,url:"https://other.example/"},
      {...r.previous,checkedAt:"2027-01-01T20:01:00Z"},
    ]){
      const f=site(r),s=f.sections[0];s.admission=[altered];const old=structuredClone(s);
      assert.ok(!recordNordicTicket(s,r,source(r)));assert.deepEqual(s,old);
    }
    const before=site(r),s0=before.sections[0];
    assert.ok(!applyNordicTicketReview("is",before,s0,{facility:before,section:s0},"2027-01-01T19:00:00Z"));
    s0.address="Other address";assert.ok(!applyNordicTicketReview("is",before,s0,{facility:site(r),section:site(r).sections[0]},now));
  });
}
test("Hlaðir removes exact old pool-deck cafe inference, retaining refreshments and independent cafe",async()=>{
  const f=site(correction),s=f.sections[0];
  const old={available:true,source:{url:correction.url,checkedAt:"2026-12-31T16:13:00.000Z"}};
  s.amenities.cafe=old;const before=structuredClone(s);const cat={...catalogue,facilities:[f]};
  assert.ok(applyNordicVisitorReview("is",f,s,{facility:f,section:s},now));
  assert.deepEqual(s.amenities.cafe,{available:null});assert.ok(s.visit.notes.includes(correction.note));
  assert.ok(s.visit.links.some(l=>l.url===correction.url&&l.title===correction.visitLinkTitle));
  const p=nordicReviewedArticles("is",f,now,true).find(p=>p.rules.includes(correction));assert.ok(p);
  assert.ok(p.rules.every(r=>!r.amenities?.cafe&&r.digest===correction.digest));
  assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="cafe"));
  for(const replacement of [{available:true,source:{url:"https://example.com/new",checkedAt:now}},
    {available:true,source:{url:correction.url,checkedAt:now}},
    {...old,guidance:"Independent cafe proof"}]){
    const f=site(correction),s=f.sections[0];s.amenities.cafe=replacement;
    recordNordicVisitorFacts(s,correction,source(correction));assert.deepEqual(s.amenities.cafe,replacement);
  }
  assert.deepEqual(s.pools,before.pools);
});
