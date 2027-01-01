import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T15:48:00Z";
const expected={
 "fi-toivakan-avantouintipaikka":[["sauna","gym","hotTub"],"2027-04-30"],
 "fi-lamminjarven-talviuintipaikka-kirkkonummi":[["gym"],"2027-04-30"],
 "fi-aurinkolahden-talviuintipaikka-helsinki":[["sauna"],"2027-01-07"],
 "fi-liinalammin-talviuintipaikka-janakkala":[["sauna","gym"],"2027-05-23"],
 "fi-pyhajarven-uimahalli":[["babysim"],"2027-01-31"],
 "fi-paanu-relax-spa":[["gym"],"2027-06-30"],
 "fi-tampereen-maauimala":[["gym"],"2027-06-30"],
 "fi-porin-maauimala":[["gym"],"2027-06-30"],
 "fi-ahveniston-maauimala":[["gym"],"2027-06-30"],
 "fi-koivusaaren-maauimala-kouvola":[["sauna","gym","hotTub","divingTower"],"2027-06-30"],
 "fi-storsvikin-talviuintipaikka":[["sauna","gym"],"2027-03-31"],
 "fi-syvajarven-talviuintipaikka-kirkkonummi":[["sauna","gym"],"2027-04-30"],
 "fi-hietamaan-talviuintipaikka":[["sauna","gym"],"2027-04-30"],
};
for(const [id,[keys,horizon]] of Object.entries(expected))test(`${id} exact current independent visitor scope, finite review, no transfer`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),f=structuredClone(fi.facilities.find(f=>f.id===(review.facility??id))),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},e=review.entries.find(x=>x.scoped105Amenity);
 assert.deepEqual(Object.keys(e.amenities),keys);
 s.website=review.website;s.address=review.address;
 // The exact current public record may resolve some of these through the
 // broader visitor merge; this direct source test uses the same unknown slot.
 for(const field of keys)s.amenities[field]={available:null};
 const prior=structuredClone(s);
 const start=(await collectionHealth(cat,new Date(at))).queue;
 for(const field of keys)assert.ok(start.some(q=>q.section===id&&q.field===field),`${id} ${field} was not unknown`);
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));
 for(const field of keys){
  assert.equal(s.amenities[field].available,false);assert.equal(s.amenities[field].validTo,horizon);
  assert.equal(s.amenities[field].source.url,e.url);assert.equal(s.amenities[field].source.checkedAt,e.checkedAt);
  assert.ok(s.amenities[field].note);
 }
 assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.pools,prior.pools);
 assert.deepEqual(s.location,prior.location);assert.deepEqual(s.address,prior.address);assert.deepEqual(s.environment,prior.environment);
 assert.deepEqual({...s.amenities,...Object.fromEntries(keys.map(k=>[k,prior.amenities[k]]))},prior.amenities);
 const end=new Date(Date.parse(horizon)+86400000);
 const now=(await collectionHealth(cat,new Date(at))).queue,expired=(await collectionHealth(cat,end)).queue;
 for(const field of keys){assert.ok(!now.some(q=>q.section===id&&q.field===field));assert.ok(expired.some(q=>q.section===id&&q.field===field));}
 // Newer independent evidence wins and exact old proof cannot renew expiry.
 const newer={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
 for(const field of keys)s.amenities[field]=structuredClone(newer);
 recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);
 for(const field of keys)assert.deepEqual(s.amenities[field],newer);
 for(const field of keys)s.amenities[field]={available:null};
 for(const [field,value] of [["address","other"],["website","https://example.com/"],["environment",s.environment==="outdoor"?"indoor":"outdoor"],["id","fi-other"]]){
  const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;
  for(const key of keys)assert.equal(s.amenities[key].available,null);
 }
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 recordFinnishVisitorFacts(s,{...e,negativeProofThrough:"2028-01-01"},at);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 recordFinnishVisitorFacts(s,{...e,amenities:{cafe:false}},at);
 assert.deepEqual(s.amenities.cafe,prior.amenities.cafe);
 recordFinnishVisitorFacts(s,e,end.toISOString(),true);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 applyFinnishVisitorFacts(cat,at);
 for(const field of keys)assert.equal(s.amenities[field].available,false);
});
