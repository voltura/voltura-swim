import {test} from "node:test";
import assert from "node:assert/strict";
import fi from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import is from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {nordicTicketReviews,applyNordicTicketReview} from "../scripts/nordic-reviewed-tickets.mjs";
import {kriaGuidedProgrammeReview as kria} from "../scripts/iceland-kria-guided-programme.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {admissionVisible} from "../src/model.ts";
const now="2027-01-01T18:25:00Z";
const site=(cat,id)=>structuredClone(cat.facilities.find(f=>f.id===id));
for(const [id,url,end] of [
 ["fi-sipoonjoen-perinnesauna-sipoo","https://saunotus.fi/tapahtumat/","2027-03-05"],
 ["fi-saunatemppeli-tampere","https://www.saunatemppeli.fi/sauna-rituals","2027-03-20"],
]){
 const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.url===url);
 test(id+" cultural programme is an independently scoped visitor note, not group exercise",async()=>{
   const f=site(fi,id),s=f.sections[0],before=structuredClone(s),cat={...fi,facilities:[f]};
   assert.ok(recordFinnishVisitorFacts(s,entry,now));
   assert.deepEqual(s.amenities.classes,before.amenities.classes);
   assert.ok(s.visit.notes.includes(entry.scopedNote));
   assert.ok(s.visit.links.some(l=>l.url===url));
   const copy=structuredClone(s);copy.visit=before.visit;assert.deepEqual(copy,before);
   assert.ok(isCatalogue(cat));assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===id&&q.field==="classes"));
   assert.ok(finnishVisitorPages("fi",f,now,true).some(p=>p.url===url&&p.keys.includes("visitor")&&!p.keys.includes("classes")));
   const own=site(fi,id),os=own.sections[0];os.amenities.classes={available:true,source:{url,checkedAt:entry.checkedAt},validTo:end,guidance:entry.retiredClassGuidance};
   assert.ok(recordFinnishVisitorFacts(os,entry,now));assert.deepEqual(os.amenities.classes,{available:null});
   const blocked=site(fi,id),bs=blocked.sections[0];bs.amenities.classes={available:false,source:{url:"https://example.com/other",checkedAt:now}};
   const original=structuredClone(bs.amenities.classes);recordFinnishVisitorFacts(bs,entry,now);assert.deepEqual(bs.amenities.classes,original);
   const other=site(fi,id),otherSection=other.sections[0];otherSection.address="Other address";const prior=structuredClone(otherSection);
   assert.equal(recordFinnishVisitorFacts(otherSection,entry,now),false);assert.deepEqual(otherSection,prior);
 });
}
test("Kría no routine guided sauna is a visitor note, not proof no group exercise",async()=>{
 const f=site(is,kria.sectionId),s=f.sections[0],cat={...is,facilities:[f]},prior=structuredClone(s);
 const source={url:kria.url,checkedAt:kria.checkedAt};
 assert.ok(recordNordicVisitorFacts(s,kria,source));assert.deepEqual(s.amenities.classes,prior.amenities.classes);
 assert.ok(s.visit.notes.includes(kria.note));
 const copy=structuredClone(s);copy.visit=prior.visit;assert.deepEqual(copy,prior);
 assert.ok(isCatalogue(cat));assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="classes"));
 const pages=nordicReviewedArticles("is",f,now,true).filter(p=>p.rules.includes(kria));assert.equal(pages.length,1);
 assert.ok(pages[0].keys.includes("visitor")&&!pages[0].keys.includes("classes"));assert.ok(pages[0].rules.every(r=>r.digest===kria.digest));
 const own=site(is,s.id).sections[0];own.amenities.classes={available:false,source,validTo:"2027-06-30"};
 assert.ok(recordNordicVisitorFacts(own,kria,source));assert.deepEqual(own.amenities.classes,{available:null});
 const wrong=site(is,s.id).sections[0];wrong.address="Other address";assert.ok(!recordNordicVisitorFacts(wrong,kria,source));
 const changed=site(is,s.id).sections[0];changed.amenities.classes={available:true,source};recordNordicVisitorFacts(changed,kria,source);assert.deepEqual(changed.amenities.classes,{available:true,source});
 const expired=site(is,s.id);applyNordicVisitorReview("is",expired,expired.sections[0],{facility:expired,section:expired.sections[0]},kria.until);assert.equal(expired.sections[0].amenities.classes.available,null);
});
test("Grandi exact independently reviewed current receipt restores visible admission, preserves current article route and history",()=>{
 const id="is-grandi-spa",rules=nordicTicketReviews.get(id),rule=rules.find(r=>r.checkedAt==="2027-01-01T18:01:06.605Z"),old=rules.find(r=>r.checkedAt==="2026-12-30T09:22:11.614Z");
 assert.ok(rule&&old);const f=site(is,id),s=f.sections[0];s.admission=[structuredClone(rule.previous)];
 const before=structuredClone(s),cat={...is,facilities:[f]};
 assert.equal(admissionVisible(s.admission[0],new Date(now)),false);
 assert.ok(!applyNordicTicketReview("is",f,s,{facility:f,section:s},"2027-01-01T18:01:06.604Z"));
 assert.ok(applyNordicTicketReview("is",f,s,{facility:f,section:s},now));
 assert.deepEqual(s.admission,[{url:rule.url,checkedAt:rule.checkedAt,...rule.offer}]);
 assert.ok(admissionVisible(s.admission[0],new Date(now)));assert.ok(isCatalogue(cat));
 const copy=structuredClone(s);copy.admission=before.admission;assert.deepEqual(copy,before);
 const currentPage=nordicReviewedArticles("is",f,now,true).find(p=>p.url===rule.url);assert.ok(currentPage.rules.includes(rule));assert.ok(!currentPage.rules.includes(old));
 assert.ok(nordicReviewedArticles("is",f,"2026-12-31T12:00:00Z",true).find(p=>p.url===rule.url).rules.includes(old));
 const changed=site(is,id),cs=changed.sections[0];cs.admission=[{...rule.previous,prices:["Unknown edited price"]}];assert.ok(!applyNordicTicketReview("is",changed,cs,{facility:changed,section:cs},now));
});
test("Kivenlahti exact reservation-only receipt is renewed with no access-mode change",()=>{
 const id="fi-loylykontti-espoo",r=finnishTicketTables.find(x=>x.section===id),f=site(fi,id),s=f.sections[0];
 s.reservationOnly=true;
 s.admission=r.updated.map(x=>({...x,url:r.url,checkedAt:"2026-12-31T11:03:56.430Z"}));
 const before=structuredClone(s),cat={...fi,facilities:[f]};
 assert.ok(!admissionVisible(s.admission[0],new Date(now)));
 assert.ok(applyReviewedFinnishTickets(cat,now));assert.equal(s.admission[0].checkedAt,r.currentProof.checkedAt);
 assert.ok(admissionVisible(s.admission[0],new Date(now)));
 const copy=structuredClone(s);copy.admission=before.admission;assert.deepEqual(copy,before);
 assert.ok(isCatalogue(cat));assert.ok(finnishTicketPages("fi",f,now,true).some(p=>p.item.section===id));
});
