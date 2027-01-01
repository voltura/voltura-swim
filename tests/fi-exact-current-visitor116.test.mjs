import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T19:45:00Z";
const expected={
  "fi-ohrasaaren-sauna-sysma": [
    {
      "hotTub": false,
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://sysma.fi/ohrasaari/",
      "address": "Ohrasaarentie 11, Sysmä",
      "env": "mixed",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-vieresniemen-sauna-vimpeli": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.suomi.fi/palvelut/vieresniemen-alueen-tilojen-varaaminen-vimpelin-kunta/99cf5388-3cc8-47c9-ba4b-e152be21ede2",
      "address": "Joensuuntie 41, Vimpeli",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-ruostejarven-sauna-tammela": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.visitforssaregion.fi/travel/see-and-experience/?targetid=740&title=Public+sauna+at+Ruostej%C3%A4rvi+Lake",
      "address": "Kesäsiirtolantie 71, 31380 Tammela",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-veteraanimajan-sauna-iitti": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/",
      "address": "Sitikkalantie 107, 47400 Kausala",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-onkkaalan-rantasauna-palkane": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.palkane.fi/wp-content/uploads/Onkkaalan-rantasauna_vuokrausohjeet_asiakkaalle_2026.pdf",
      "address": "Lomakodintie 13, 36600 Pälkäne",
      "env": "mixed",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-kaenkosken-sauna": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.parkanonurheilijat.fi/",
      "address": "Hiihtokeskuksentie 35, 39700 Parkano",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-hanikan-talviuintipaikka-espoo": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.espoo.fi/fi/toimipisteet/73337",
      "address": "Suvisaarentie 9, 02380 Espoo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-westendin-talviuintipaikka-espoo": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.espoo.fi/fi/toimipisteet/67840",
      "address": "Westendintie 4, 02160 Espoo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-laaksolahden-talviuintipaikka-espoo": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.espoo.fi/fi/toimipisteet/44509",
      "address": "Lähdepurontie 1, 02720 Espoo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-kallvikin-talviuintipaikka-espoo": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.espoo.fi/fi/toimipisteet/44510",
      "address": "Makasiinitie 25, 02780 Espoo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-tyrskyvuoren-talviuintipaikka-espoo": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.espoo.fi/fi/toimipisteet/69116",
      "address": "Espoonlahdenranta 17, 02320 Espoo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-klobbenin-talviuintipaikka-espoo": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.espoo.fi/fi/toimipisteet/44521",
      "address": "Soukanlahdentie 15, 02360 Espoo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-laajalahden-talviuintipaikka-espoo": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.espoo.fi/fi/toimipisteet/39627",
      "address": "Ruukinrannantie 29, 02600 Espoo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-matinkylan-talviuintipaikka-espoo": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.espoo.fi/fi/toimipisteet/44523",
      "address": "Koukkuniementie 1, 02230 Espoo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-kivenlahden-talviuintipaikka-espoo": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.espoo.fi/fi/toimipisteet/44545",
      "address": "Merivalkama 11, 02320 Espoo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-sotkamon-talviuintipaikka": [
    {
      "cafe": false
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
  "fi-soitunlahden-talviuintipaikka": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://suonenjoenlatu.fi/toiminta/avantouinti/",
      "address": "Satamakatu, 77600 Suonenjoki",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-rantakylan-talviuintipaikka-liminka": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.liminka.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/ulkoliikuntapaikat/",
      "address": "Monttutie 4, 91900 Liminka",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-ruuhijarven-talviuintipaikka": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://sallanlatujapolku.fi/avantouinti",
      "address": "Saijantie 8, 98900 Salla",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-haapasaaren-sauna-imatra": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://ekvas.fi/saunat/",
      "address": "Haapasaari, Imatra",
      "env": "indoor",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-muukonsaaren-sauna-lappeenranta": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://ekvas.fi/saunat/",
      "address": "Muukonsaari, Lappeenranta",
      "env": "indoor",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-kakarlammen-talviuintipaikka": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/",
      "address": "Parravahantie 244, 32300 Mellilä",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-kalikan-talviuintipaikka": [
    {
      "cafe": false
    },
    "2027-05-31",
    {
      "website": "https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/",
      "address": "Kalikantie 42, 21900 Yläne",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ]
};
for(const [id,[values,horizon,scope]] of Object.entries(expected))test(`${id} exact current independent visitor scope, finite review, no transfer`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.scoped116Amenity||e.scoped116Positive)),f=structuredClone(fi.facilities.find(f=>f.id===(review.facility??id))),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},e=review.entries.find(x=>x.scoped116Amenity||x.scoped116Positive);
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
 recordFinnishVisitorFacts(s,{...e,[e.scoped116Positive?"positiveProofThrough":"negativeProofThrough"]:"2028-01-01"},at);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 recordFinnishVisitorFacts(s,{...e,amenities:{babysim:false}},at);
 assert.deepEqual(s.amenities.babysim,prior.amenities.babysim);
 recordFinnishVisitorFacts(s,e,end.toISOString(),true);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 applyFinnishVisitorFacts(cat,at);
 for(const field of keys)assert.equal(s.amenities[field].available,values[field]);
});
