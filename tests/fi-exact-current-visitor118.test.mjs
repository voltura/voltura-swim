import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T20:42:00Z";
const expected={
  "fi-bodom-bar-sauna": [
    {
      "relaxArea": true
    },
    "2027-06-30",
    {
      "website": "https://www.bodombar.com/",
      "address": "Merituulentie 35, 02200 Espoo",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-veneskosken-avantosauna": [
    {
      "gym": false
    },
    "2027-04-30",
    {
      "website": "https://veneskoski.fi/avantosauna/",
      "address": "Kuortaneentie 905, 60640 Isokoski",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-kavalton-tilan-savusauna-kaarina": [
    {
      "relaxArea": true
    },
    "2027-03-16",
    {
      "website": "https://www.kavaltontila.com/avoimet-savusauna-avantouinti-illat-talvi-2027/",
      "address": "Saapumisreitin piste: Kavaltontie 11, 21500 Piikkiö (savusauna noin 700 m eteenpäin)",
      "env": "mixed",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-lakeuden-avantouimarit-seinajoki": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://lakeudenavantouimarit.net/yhteystiedot-ja-hinnasto.html",
      "address": "Lampitie 8, 60510 Seinäjoki",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-maskun-jaakarhut": [
    {
      "gym": false,
      "hotTub": false
    },
    "2027-04-30",
    {
      "website": "https://www.maskunjaakarhut.fi/",
      "address": "Maskuntie 248, 21250 Masku",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-loiske-ahtari": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://api.lipas.fi/v1/sports-places/613252",
      "address": "Karhunkierros 147, 63920 Inha",
      "env": "indoor",
      "res": false,
      "poolShape": [
        [
          "Pääallas",
          "lap",
          1
        ],
        [
          "Allas 2",
          null,
          1
        ],
        [
          "Allas 3",
          null,
          1
        ],
        [
          "Kylmävesiallas",
          null,
          1
        ]
      ],
      "addressSource": null
    }
  ]
};
for(const [id,[values,horizon,scope]] of Object.entries(expected))test(`${id} exact current independent visitor scope, finite review, no transfer`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.scoped118Amenity||e.scoped118Positive)),f=structuredClone(fi.facilities.find(f=>f.id===(review.facility??id))),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},e=review.entries.find(x=>x.scoped118Amenity||x.scoped118Positive);
 const keys=Object.keys(values);assert.deepEqual(e.amenities,values);
 // The current retained Pielavesi record uses the legacy generic name.
 s.name=review.name;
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
 recordFinnishVisitorFacts(s,{...e,[e.scoped118Positive?"positiveProofThrough":"negativeProofThrough"]:"2028-01-01"},at);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 recordFinnishVisitorFacts(s,{...e,amenities:{babysim:false}},at);
 assert.deepEqual(s.amenities.babysim,prior.amenities.babysim);
 recordFinnishVisitorFacts(s,e,end.toISOString(),true);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 applyFinnishVisitorFacts(cat,at);
 for(const field of keys)assert.equal(s.amenities[field].available,values[field]);
});
