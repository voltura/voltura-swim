import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T20:12:00Z";
const expected={
  "fi-liinalammin-talviuintipaikka-janakkala": [
    {
      "cafe": false
    },
    "2027-05-23",
    {
      "website": "https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/talviuinti/",
      "address": "Liinalammintie 3, 14200 Turenki",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-storsvikin-talviuintipaikka": [
    {
      "cafe": false
    },
    "2027-03-31",
    {
      "website": "https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/",
      "address": "Kotilahden satama, 02580 Siuntio",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-syvajarven-talviuintipaikka-kirkkonummi": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.suomi.fi/palvelut/palvelupiste/syvajarven-uimaranta-ja-talviuintipaikka-kirkkonummen-kunta/d29f28cc-6a38-407a-a0c1-bec729a87091",
      "address": "Upinniementie 238, 02400 Kirkkonummi",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-lamminjarven-talviuintipaikka-kirkkonummi": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.suomi.fi/palvelut/avantouintipaikat-kirkkonummen-kunta/98bf6bd8-3ef4-4334-9789-4e35d36ca1c7",
      "address": "Hyvänmielentie 9, 02880 Veikkola",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-hietamaan-talviuintipaikka": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.siikajoki.fi/talviuinti",
      "address": "Hietamaantie 96, 92400 Ruukki",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-sahanlammen-talviuintipaikka": [
    {
      "gym": false,
      "hotTub": false,
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.seinajoki.fi/avantouintikausi-on-alkanut-sahanlammella/",
      "address": "Vapaudentie 4, 60100 Seinäjoki",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-sotkun-talviuintipaikka": [
    {
      "hotTub": false,
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://vierema.fi/vapaa-aika-ja-hyvinvointi/liikunta/liikuntapaikat/",
      "address": "Härköniementie 16, 74200 Vieremä",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-lamminrannan-sauna-forssa": [
    {
      "cafe": false
    },
    "2027-04-17",
    {
      "website": "https://www.forssa.fi/en/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/lamminrannan-sauna/",
      "address": "Nummilähteenkatu 8, Forssa",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-harrin-uimarannan-sauna": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.alavus.fi/fi/vapaa-aika/liikunta/talviliikunta/avantouinti.html",
      "address": "Saarankuja 3, 63300 Alavus",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-sotkamon-talviuintipaikka": [
    {
      "relaxArea": false
    },
    "2027-05-31",
    {
      "website": "https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/",
      "address": "Niemeläntie 1 A, 88600 Sotkamo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-varkauden-avantouintipaikka": [
    {
      "relaxArea": false
    },
    "2027-04-30",
    {
      "website": "https://varkaus.fi/fi/sivu/lajiliikunta",
      "address": "Wredenkatu, 78250 Varkaus",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-halkoniemen-sauna-nokia": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://nokiantalviuimarit.net/",
      "address": "Ojanteentie 16, Nokia",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-virkistysuimala-virkku": [
    {
      "divingTower": false
    },
    "2027-06-30",
    {
      "website": "https://api.lipas.fi/v1/sports-places/505782",
      "address": "Urheilutie 3, 61800 KAUHAJOKI",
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
          "Allas 4",
          null,
          1
        ]
      ],
      "addressSource": null
    }
  ],
  "fi-tarvolan-talviuintipaikka": [
    {
      "relaxArea": true
    },
    "2027-04-30",
    {
      "website": "https://lappajarvi.fi/avantouintikausi-on-tulossa/",
      "address": "Länsirannantie 289, 62620 Ala-Seppä",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-stallorenin-avantouintipaikka-raasepori": [
    {
      "gym": false,
      "hotTub": false,
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/talviuinti/",
      "address": "Rantapuistikko, 10600 Tammisaari",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-saunakeidas-joensuu": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.saunakeidas.fi/en/",
      "address": "Siltakatu 1, 80100 Joensuu",
      "env": "mixed",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ]
};
for(const [id,[values,horizon,scope]] of Object.entries(expected))test(`${id} exact current independent visitor scope, finite review, no transfer`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.scoped117Amenity||e.scoped117Positive)),f=structuredClone(fi.facilities.find(f=>f.id===(review.facility??id))),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},e=review.entries.find(x=>x.scoped117Amenity||x.scoped117Positive);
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
 recordFinnishVisitorFacts(s,{...e,[e.scoped117Positive?"positiveProofThrough":"negativeProofThrough"]:"2028-01-01"},at);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 recordFinnishVisitorFacts(s,{...e,amenities:{babysim:false}},at);
 assert.deepEqual(s.amenities.babysim,prior.amenities.babysim);
 recordFinnishVisitorFacts(s,e,end.toISOString(),true);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 applyFinnishVisitorFacts(cat,at);
 for(const field of keys)assert.equal(s.amenities[field].available,values[field]);
});
