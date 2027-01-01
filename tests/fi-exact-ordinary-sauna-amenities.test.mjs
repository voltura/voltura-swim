import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T16:18:00Z";
const expected={
  "fi-harjanvatsan-talviuintipaikka-salo": [
    [
      "gym"
    ],
    "2027-04-30"
  ],
  "fi-marynummen-talviuintipaikka-salo": [
    [
      "gym"
    ],
    "2027-04-30"
  ],
  "fi-naarjarven-talviuintipaikka-salo": [
    [
      "gym"
    ],
    "2027-04-30"
  ],
  "fi-niksaaren-talviuintipaikka-salo": [
    [
      "gym"
    ],
    "2027-04-30"
  ],
  "fi-varvojarven-uimarannan-sauna-ja-kokoustila-salo": [
    [
      "gym"
    ],
    "2027-04-30"
  ],
  "fi-kiperin-talviuintipaikka-eura": [
    [
      "gym",
      "hotTub"
    ],
    "2027-04-30"
  ],
  "fi-hietasaaren-sauna-taipalsaari": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30"
  ],
  "fi-haapasaaren-sauna-imatra": [
    [
      "gym",
      "hotTub"
    ],
    "2027-04-30"
  ],
  "fi-muukonsaaren-sauna-lappeenranta": [
    [
      "gym",
      "hotTub"
    ],
    "2027-04-30"
  ],
  "fi-loylykontti-espoo": [
    [
      "gym"
    ],
    "2027-06-30"
  ],
  "fi-loylykontti-laaksolahti": [
    [
      "gym"
    ],
    "2027-06-30"
  ],
  "fi-loylykontti-matinkyla-espoo": [
    [
      "gym"
    ],
    "2027-06-30"
  ],
  "fi-loylykontti-sornainen-helsinki": [
    [
      "gym"
    ],
    "2027-06-30"
  ],
  "fi-loylykontti-tahko-kuopio": [
    [
      "gym"
    ],
    "2027-06-30"
  ],
  "fi-loylykontti-tuira-oulu": [
    [
      "gym"
    ],
    "2027-04-30"
  ],
  "fi-lillonkarin-rantasauna-rauma": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30"
  ],
  "fi-noitajarven-rantasauna-rauma": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30"
  ],
  "fi-pitkajarven-rantasauna-rauma": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30"
  ],
  "fi-kakarlammen-talviuintipaikka": [
    [
      "gym",
      "hotTub"
    ],
    "2027-05-31"
  ],
  "fi-kalikan-talviuintipaikka": [
    [
      "gym",
      "hotTub"
    ],
    "2027-05-31"
  ],
  "fi-ruhan-sauna-taipalsaari": [
    [
      "gym",
      "hotTub"
    ],
    "2027-04-30"
  ]
};
for(const [id,[keys,horizon]] of Object.entries(expected))test(`${id} exact current independent visitor scope, finite review, no transfer`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.scoped106Amenity)),f=structuredClone(fi.facilities.find(f=>f.id===(review.facility??id))),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},e=review.entries.find(x=>x.scoped106Amenity);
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
 for(const [field,value] of [["address","other"],["website","https://example.com/"],["environment",s.environment==="outdoor"?"indoor":"outdoor"],["id","fi-other"],["reservationOnly",!s.reservationOnly],["pools",[{name:"New pool",kind:"leisure"}]]]){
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
