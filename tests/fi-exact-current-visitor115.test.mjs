import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T19:18:00Z";
const expected={
  "fi-turarannan-rantasauna-eura": [
    {
      "divingTower": false
    },
    "2027-06-30",
    {
      "website": "https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/",
      "address": "Etelärannantie 239, Turajärvi",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-sannan-sauna-helsinki": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://kaupunginosat.fi/vuosaari/sannan-sauna/",
      "address": "Harbonkatu 12, Helsinki",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-neva-lylyn-sauna-karvia": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://karvia.fi/wp-content/uploads/2025/06/Matkailukansio.pdf",
      "address": "Alkkiantie 1454, 39990 Karvia",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-nummilammen-sauna-rusko": [
    {
      "cafe": false
    },
    "2027-03-31",
    {
      "website": "https://rusko.fi/nummilammen-sauna-on-kaytettavissa-talviuinnin-jarjestamista-selvitetaan",
      "address": "Nummilammentie 31, 21290 Rusko",
      "env": "mixed",
      "res": true,
      "poolShape": [],
      "addressSource": {
        "url": "https://rusko.fi/osallistu-ja-vaikuta/tilavaraukset-verkkokauppa",
        "checkedAt": "2026-12-30T04:25:49.397Z"
      }
    }
  ],
  "fi-pihlajasaaren-aalto-sauna-helsinki": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari",
      "address": "Itäinen Pihlajasaari, Helsinki",
      "env": "indoor",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-pihlajasaaren-rantasauna-helsinki": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari",
      "address": "Pihlajasaari, Helsinki",
      "env": "indoor",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-klipunkarin-sauna-kustavi": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://visitkustavi.fi/kohde/klipunkarin-sauna/",
      "address": "Klipunkarintie 38 A, 23360 Kustavi",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-sotainvalidien-sauna-helsinki": [
    {
      "gym": false,
      "hotTub": false,
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.soke.fi/kesasaunat",
      "address": "Länsiulapanpolku 29, Helsinki",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-varkauden-avantouintipaikka": [
    {
      "cafe": false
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
  "fi-vaasan-sisasataman-avantouintipaikka": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.vaasa.fi/en/outdoors-and-nature/sea-and-shores/the-winter-swimming-area-in-vaasas-inner-harbour/",
      "address": "Hietasaarenkatu, 65100 Vaasa",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-toivakan-avantouintipaikka": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.toivakka.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/keskustan-liikuntapaikat/uimaranta/",
      "address": "Toivakantie 62, 41660 Toivakka",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-tervon-avantouintipaikka": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://www.suomi.fi/palvelut/palvelupiste/avantouinti-tervon-kunta/ea4d7116-0a21-4f3b-b5e1-531809c40efc",
      "address": "Lekunniementie 2, 72210 Tervo",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-havukkalammen-kylasauna-kontiolahti": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.selkie.fi/wp-content/uploads/2026/03/Havukkalammen_sauna_ohjeet.pdf",
      "address": "Havukkavaarantie 7b, 81235 Lehtoi",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-haimion-vapaasauna-uusikaupunki": [
    {
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://haimionsaunat.fi/avantouinti",
      "address": "Haimiontie 351, 23500 Uusikaupunki",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-metsalehdon-sauna-uusikaupunki": [
    {
      "cafe": false
    },
    "2027-04-30",
    {
      "website": "https://vakkasuomenlatu.suomenlatu.org/metsalehdon-sauna/",
      "address": "Haimiontie 365, 23500 Uusikaupunki",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-pielaveden-rantasauna-pielavesi": [
    {
      "gym": false,
      "hotTub": false,
      "cafe": false
    },
    "2027-06-30",
    {
      "website": "https://www.suomi.fi/palvelut/verkkoasiointi/sahkoinen-tilavarausjarjestelma-pielaveden-kunta/2ff5fd4b-4885-4a6f-b9f9-3d3bb6a642bd",
      "address": null,
      "env": "mixed",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ]
};
for(const [id,[values,horizon,scope]] of Object.entries(expected))test(`${id} exact current independent visitor scope, finite review, no transfer`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.scoped115Amenity||e.scoped115Positive)),f=structuredClone(fi.facilities.find(f=>f.id===(review.facility??id))),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},e=review.entries.find(x=>x.scoped115Amenity||x.scoped115Positive);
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
 recordFinnishVisitorFacts(s,{...e,[e.scoped115Positive?"positiveProofThrough":"negativeProofThrough"]:"2028-01-01"},at);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 recordFinnishVisitorFacts(s,{...e,amenities:{babysim:false}},at);
 assert.deepEqual(s.amenities.babysim,prior.amenities.babysim);
 recordFinnishVisitorFacts(s,e,end.toISOString(),true);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 applyFinnishVisitorFacts(cat,at);
 for(const field of keys)assert.equal(s.amenities[field].available,values[field]);
});
