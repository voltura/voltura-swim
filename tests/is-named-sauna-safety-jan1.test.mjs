import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandOperatorAmenities} from "../scripts/iceland-operator-reviews.mjs";
import {icelandScopedCorrections116} from "../scripts/iceland-scoped-corrections116.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";

const now=new Date("2026-12-31T23:50:00Z");
const ids=["is-hvanndalir-spa","is-fosshotel-reykholt-spa","is-thingholt-spa","is-skalakot-spa","is-sundlaugin-skagastrond","is-husafell","is-reykjabod","is-sundlaugin-holmavik"];
for(const id of ids){
 const rule=icelandOperatorAmenities.find(r=>r.sectionId===id&&r.checkedAt>="2026-12-31T23:34:00Z"&&Date.parse(r.checkedAt)<=now.getTime());
 test(id+" exact named visitor rule resolves only the intended field",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);
  if(id==="is-sundlaugin-skagastrond"){
   // The former coffee-in-the-hot-pot text is not an ordinary café.
   // That exact legacy field rule no longer exists; retain the distinct
   // historical verified measurement rule and current source correction.
   assert.equal(rule,undefined);
   const pin=icelandScopedCorrections116.find(r=>r.sectionId===id);
   const url="https://www.skagastrond.is/is/thjonusta/sundlaug";
   assert.ok(pin);
   assert.equal(pin.url,url);
   assert.equal(pin.checkedAt,"2027-01-01T19:10:23.666Z");
   assert.equal(pin.priorAt,"2026-12-31T23:47:15.307Z");
   assert.equal(pin.visitProof,"gestum í heita pottinum er færður kaffisopi");
   const pages=nordicReviewedArticles("is",f,now.toISOString(),true);
   assert.ok(!pages.some(p=>p.rules.some(r=>r===pin||r.url===url&&r.amenities?.cafe)));
   assert.ok(pages.some(p=>p.url===url&&p.rules.some(r=>r.checkedAt==="2026-12-31T12:17:10.538Z"&&r.pools?.[0]?.name==="Útilaug")));
   s.amenities.cafe={available:null};
   const old=structuredClone(s);
   applyNordicVisitorReview("is",f,s,{facility:f,section:s},now.toISOString());
   assert.deepEqual(s.amenities.cafe,old.amenities.cafe);
   assert.deepEqual(old.pools,[{name:"Útilaug",kind:"lap",length:12}]);
   assert.deepEqual(s.pools,[{name:"Útilaug",kind:"lap",length:12,width:6}]);
   assert.deepEqual(s.sources.poolMeasurements,{url,checkedAt:"2026-12-31T12:17:10.538Z"});
   old.sources.poolMeasurements=structuredClone(s.sources.poolMeasurements);
   for(const k of ["hours","exceptions","admission","closure","sources"])assert.deepEqual(s[k],old[k]);
   assert.ok((await collectionHealth({...catalogue,facilities:[f]},now)).queue.some(q=>q.section===id&&q.field==="cafe"));
   return;
  }
  if(["is-fosshotel-reykholt-spa","is-skalakot-spa","is-hvanndalir-spa","is-thingholt-spa"].includes(id)){
   // The former restaurant source did not establish an ordinary café.
   // Preserve the exact historical evidence as a restaurant link only.
   const fosshotel=id==="is-fosshotel-reykholt-spa";
   const receipts={
    "is-fosshotel-reykholt-spa":["https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/restaurant/","2026-12-31T23:48:17.927Z","Book a table"],
    "is-skalakot-spa":["https://skalakot.is/restaurant/","2026-12-31T23:48:28.678Z","Lunch Menu Dinner Menu"],
    "is-hvanndalir-spa":["https://hvanndalir.is/","2026-12-31T23:48:18.530Z","Table reservations by phone"],
    "is-thingholt-spa":["https://www.thingholtbar.com/","2026-12-31T23:48:17.758Z","within the luxurious Þingholt by Center Hotels"]
   };
   assert.deepEqual([rule.url,rule.checkedAt,rule.visitProof],receipts[id]);
   assert.equal(rule.amenities,undefined);
   const stamp=now.toISOString(),source={url:rule.url,checkedAt:rule.checkedAt};
   assert.ok(nordicReviewedArticles("is",f,stamp,true).some(p=>p.rules.includes(rule)));
   assert.ok(!nordicReviewedArticles("is",{...f,name:"Different venue"},stamp,true).some(p=>p.rules.includes(rule)));
   const wrong=structuredClone(f);wrong.sections[0].website="https://example.org/unrelated";
   assert.ok(!nordicReviewedArticles("is",wrong,stamp,true).some(p=>p.rules.includes(rule)));
   assert.ok(!nordicReviewedArticles("is",f,"2026-12-31T23:00:00Z",true).some(p=>p.rules.includes(rule)));
   s.amenities.cafe=id==="is-thingholt-spa"?{available:null,source:{url:"https://www.centerhotels.com/is/hotel-thingholt-reykjavik-thingholt-spa",checkedAt:"2026-12-08T00:00:00.000Z"}}:{available:null};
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
   if(id==="is-thingholt-spa"){
    // Independent historical age policy still applies through the full
    // venue review; the retired bar source never owns this field.
    expected.amenities.babysim={available:false,source:{url:"https://www.centerhotels.com/is/algengar-spurningar",checkedAt:"2026-12-30T04:34:39.862Z"}};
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
