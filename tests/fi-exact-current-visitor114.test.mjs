import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T19:00:00Z";
const expected={
  "fi-metsakylpyla-lahde-tahko": [
    {
      "gym": false
    },
    "2027-06-30",
    {
      "website": "https://www.panoramahotel.fi/metsakylpyla/",
      "address": "Tahkomäentie 335, 73310 Nilsiä",
      "env": "outdoor",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-hannukuru-sauna-enontekio": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61",
      "address": "Hannukuru, Pallas-Yllästunturin kansallispuisto, Enontekiö",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-valvatin-sauna-perho": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61",
      "address": "Valvatti, Hirvaan kierros (Peuranpolku), Perho",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-sauna-vitoren-parainen": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://vitoren.com/",
      "address": "Vitören, Nåtö, Parainen",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-hietasaaren-sauna-taipalsaari": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://ekvas.fi/saunat/",
      "address": "Hietasaari, Taipalsaari",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-ruhan-sauna-taipalsaari": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://ekvas.fi/saunat/",
      "address": "Ruha, Taipalsaari",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-arajarven-sauna-akaa": [
    {
      "gym": false,
      "hotTub": false
    },
    "2027-06-30",
    {
      "website": "https://www.vaaramaa.com/",
      "address": null,
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-mansikkakari-taivassalo": [
    {
      "gym": false,
      "hotTub": false,
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.taivassalo.fi/vapaa-aika/liikunta/ulkoliikuntapaikat",
      "address": "Mansikkakarintie, 23310 Taivassalo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ]
};
for(const [id,[values,horizon,scope]] of Object.entries(expected))test(`${id} exact current independent visitor scope, finite review, no transfer`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.scoped114Amenity||e.scoped114Positive)),f=structuredClone(fi.facilities.find(f=>f.id===(review.facility??id))),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},e=review.entries.find(x=>x.scoped114Amenity||x.scoped114Positive);
 const keys=Object.keys(values);assert.deepEqual(e.amenities,values);
 s.website=scope.website;
 if(scope.address===null)delete s.address;else s.address=scope.address;
 s.environment=scope.env;
 s.reservationOnly=scope.res;
 if(scope.addressSource)s.sources.address=scope.addressSource;
 // Keep existing basin fields on matching records, adding only exact shape
 // when the checked-in catalogue predates an independently restored basin.
 s.pools=scope.poolShape.map(([name,kind,quantity])=>s.pools.find(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)??{name,...(kind?{kind}:{}),...(quantity!==1?{quantity}:{})});
 // The exact current public record may resolve some of these through the
 // broader visitor merge; this direct source test uses the same unknown slot.
 for(const field of keys)s.amenities[field]={available:null};
 const prior=structuredClone(s);
 const start=(await collectionHealth(cat,new Date(at))).queue;
 for(const field of keys)assert.ok(start.some(q=>q.section===id&&q.field===field),`${id} ${field} was not unknown`);
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));
 for(const field of keys){
  assert.equal(s.amenities[field].available,values[field]);assert.equal(s.amenities[field].validTo,horizon);
  assert.equal(s.amenities[field].source.url,e.url);assert.equal(s.amenities[field].source.checkedAt,e.checkedAt);
  assert.ok(s.amenities[field].note);
 }
 assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.pools,prior.pools);
 assert.equal(s.reservationOnly,prior.reservationOnly);assert.deepEqual(s.location,prior.location);assert.deepEqual(s.address,prior.address);assert.deepEqual(s.environment,prior.environment);
 assert.deepEqual({...s.amenities,...Object.fromEntries(keys.map(k=>[k,prior.amenities[k]]))},prior.amenities);
 const end=new Date(Date.parse(horizon)+86400000);
 const now=(await collectionHealth(cat,new Date(at))).queue,expired=(await collectionHealth(cat,end)).queue;
 for(const field of keys){assert.ok(!now.some(q=>q.section===id&&q.field===field));assert.ok(expired.some(q=>q.section===id&&q.field===field));}
 // Newer independent evidence wins and exact old proof cannot renew expiry.
 const newer={available:!Object.values(values)[0],source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
 for(const field of keys)s.amenities[field]=structuredClone(newer);
 recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);
 for(const field of keys)assert.deepEqual(s.amenities[field],newer);
 for(const field of keys)s.amenities[field]={available:null};
 for(const [field,value] of [["name","other"],["address","other"],["website","https://example.com/"],["environment",s.environment==="outdoor"?"indoor":"outdoor"],["id","fi-other"],["reservationOnly",!s.reservationOnly],["pools",[{name:"New pool",kind:"leisure"}]]]){
  const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;
  for(const key of keys)assert.equal(s.amenities[key].available,null);
 }
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 recordFinnishVisitorFacts(s,{...e,[e.scoped114Positive?"positiveProofThrough":"negativeProofThrough"]:"2028-01-01"},at);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 recordFinnishVisitorFacts(s,{...e,amenities:{babysim:false}},at);
 assert.deepEqual(s.amenities.babysim,prior.amenities.babysim);
 recordFinnishVisitorFacts(s,e,end.toISOString(),true);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 applyFinnishVisitorFacts(cat,at);
 for(const field of keys)assert.equal(s.amenities[field].available,values[field]);
});
