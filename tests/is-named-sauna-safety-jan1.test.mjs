import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandOperatorAmenities} from "../scripts/iceland-operator-reviews.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";

const now=new Date("2026-12-31T23:50:00Z");
const ids=["is-hvanndalir-spa","is-fosshotel-reykholt-spa","is-thingholt-spa","is-skalakot-spa","is-sundlaugin-skagastrond","is-husafell","is-reykjabod","is-sundlaugin-holmavik"];
for(const id of ids){
 const rule=icelandOperatorAmenities.find(r=>r.sectionId===id&&r.checkedAt>="2026-12-31T23:34:00Z"&&Date.parse(r.checkedAt)<=now.getTime());
 test(id+" exact named visitor rule resolves only the intended field",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);
  if(["is-fosshotel-reykholt-spa","is-skalakot-spa"].includes(id)){
   // The former restaurant source did not establish an ordinary café.
   // Preserve the exact historical evidence as a restaurant link only.
   const fosshotel=id==="is-fosshotel-reykholt-spa";
   assert.equal(rule.url,fosshotel?"https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/restaurant/":"https://skalakot.is/restaurant/");
   assert.equal(rule.checkedAt,fosshotel?"2026-12-31T23:48:17.927Z":"2026-12-31T23:48:28.678Z");
   assert.equal(rule.visitProof,fosshotel?"Book a table":"Lunch Menu Dinner Menu");
   assert.equal(rule.amenities,undefined);
   const stamp=now.toISOString(),source={url:rule.url,checkedAt:rule.checkedAt};
   assert.ok(nordicReviewedArticles("is",f,stamp,true).some(p=>p.rules.includes(rule)));
   assert.ok(!nordicReviewedArticles("is",{...f,name:"Different venue"},stamp,true).some(p=>p.rules.includes(rule)));
   const wrong=structuredClone(f);wrong.sections[0].website="https://example.org/unrelated";
   assert.ok(!nordicReviewedArticles("is",wrong,stamp,true).some(p=>p.rules.includes(rule)));
   assert.ok(!nordicReviewedArticles("is",f,"2026-12-31T23:00:00Z",true).some(p=>p.rules.includes(rule)));
   s.amenities.cafe={available:null};
   s.visit.links=s.visit.links.filter(l=>l.url!==rule.url);
   const old=structuredClone(s),expected=structuredClone(s);
   expected.visit.links.push({title:rule.visitLinkTitle,url:rule.url});
   assert.ok(recordNordicVisitorFacts(s,rule,source));
   assert.deepEqual(s,expected);
   assert.ok((await collectionHealth({...catalogue,facilities:[f]},now)).queue.some(q=>q.section===id&&q.field==="cafe"));
   const other=structuredClone(old),independent={available:true,source:{url:"https://example.org/independent",checkedAt:stamp}};
   other.amenities.cafe=independent;
   assert.ok(recordNordicVisitorFacts(other,rule,{url:rule.url,checkedAt:stamp},true));
   assert.deepEqual(other.amenities.cafe,independent);
   const rejected=structuredClone(old);
   assert.equal(recordNordicVisitorFacts(rejected,rule,{url:"https://example.org/unrelated",checkedAt:stamp}),false);
   assert.deepEqual(rejected,old);
   const exact=structuredClone(old);f.sections[0]=exact;
   applyNordicVisitorReview("is",f,exact,{facility:f,section:exact},stamp);
   if(fosshotel){
    // Applying all historical venue reviews also retains the independent
    // prior hotel winter-break guidance, not a café or closure claim.
    expected.visit.notes.push("Fosshotel Reykholt tilkynnti vetrarhlé á hótelinu með enduropnun 20. janúar. Síða heilsulindarinnar birtir enn 10–21 daglega en sérstök opnun heilsulindar í vetrarhléinu er óstaðfest. Staðfestið aðgang beint hjá hótelinu fyrir heimsókn til og með 19. janúar 2027.");
   }
   assert.deepEqual(exact,expected);
   return;
  }
  const field=Object.keys(rule.amenities)[0];
  const prior=rule.unknownPrior?.[field];
  // Production carries an explicit still-unknown sauna owner. A different
  // source may resolve only that precise receipt; other unknowns stay intact.
  if(prior)s.amenities[field]={available:null,source:prior};else delete s.amenities[field];
  const b=structuredClone(s),stamp=now.toISOString(),source={url:rule.url,checkedAt:rule.checkedAt};
  assert.ok(nordicReviewedArticles("is",f,stamp,true).some(p=>p.rules.includes(rule)));
  assert.ok(!nordicReviewedArticles("is",{...f,name:"Different venue"},stamp,true).some(p=>p.rules.includes(rule)));
  const wrong=structuredClone(f);wrong.sections[0].website="https://example.org/unrelated";
  assert.ok(!nordicReviewedArticles("is",wrong,stamp,true).some(p=>p.rules.includes(rule)));
  assert.ok(!nordicReviewedArticles("is",f,"2026-12-31T23:00:00Z",true).some(p=>p.rules.includes(rule)));
  const old=await collectionHealth({...catalogue,facilities:[f]},now);
  assert.ok(old.queue.some(q=>q.section===id&&q.field===field));
  assert.ok(recordNordicVisitorFacts(s,rule,source));
  assert.deepEqual(s.amenities[field],{available:!rule.absent?.includes(field),source,guidance:rule.amenityGuidance[field]});
  for(const k of ["hours","exceptions","pools","admission","closure","sources"])assert.deepEqual(s[k],b[k]);
  assert.deepEqual({...s.amenities,[field]:b.amenities[field]},{...b.amenities,[field]:b.amenities[field]});
  assert.ok(!(await collectionHealth({...catalogue,facilities:[f]},now)).queue.some(q=>q.section===id&&q.field===field));
  const other=structuredClone(b),independent={available:true,source:{url:"https://example.org/independent",checkedAt:stamp}};
  other.amenities[field]=independent;recordNordicVisitorFacts(other,rule,{url:rule.url,checkedAt:stamp},true);
  assert.deepEqual(other.amenities[field],independent);
  if(prior){
   const later=structuredClone(b),unknown={available:null,source:{...prior,checkedAt:stamp}};later.amenities[field]=unknown;
   recordNordicVisitorFacts(later,rule,{url:rule.url,checkedAt:stamp},true);
   assert.deepEqual(later.amenities[field],unknown);
  }
  const exact=structuredClone(b);f.sections[0]=exact;
  applyNordicVisitorReview("is",f,exact,{facility:f,section:exact},stamp);
  assert.deepEqual(exact.amenities[field],s.amenities[field]);
 });
}
