import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T17:44:00Z";
const expected={
  "fi-furuvikin-rantasauna-helsinki": [
    [
      "gym"
    ],
    "2027-06-30",
    {
      "website": "https://saunat.fi/public-sauna-shifts",
      "address": "Furuvikintie 5, 00870 Helsinki",
      "env": "indoor",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-villa-wuorion-rantasauna-helsinki": [
    [
      "gym"
    ],
    "2027-06-30",
    {
      "website": "https://saunat.fi/public-sauna-shifts",
      "address": "Vuorilahdentie 5, 00870 Helsinki",
      "env": "indoor",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-kylpylanrannan-sauna-heinola": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.rantakylpyla.fi/",
      "address": "Maaherrankatu 1, 18140 Heinola",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": {
        "url": "https://www.rantakylpyla.fi/sauna",
        "checkedAt": "2026-12-30T04:25:45.203Z"
      }
    }
  ],
  "fi-ruokolahden-sataman-rantasauna": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://ruokolahti.fi/fi/ajankohtaista/sataman-rantasauna-on-vuokrattavissa",
      "address": "Rasilan satama, 56100 Ruokolahti",
      "env": "indoor",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-lahdenperan-sauna-eurajoki": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.eurajoki.fi/en/asuminen-ymparisto/tilapalvelut/",
      "address": "Verkkokarintie 606, Eurajoki",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-saaronniemen-saukkojen-sauna-turku": [
    [
      "gym",
      "hotTub"
    ],
    "2027-04-30",
    {
      "website": "https://saaronniemensaukot.fi/",
      "address": "Tammirannantie 39, 20100 Turku",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-kirikeskuksen-avantosauna-posio": [
    [
      "gym"
    ],
    "2027-04-30",
    {
      "website": "https://www.posio.fi/tapahtumat/avantosauna-kirikeskus/",
      "address": "Kirinrinteentie 1, 97900 Posio",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-kaenkosken-sauna": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-vieresniemen-sauna-vimpeli": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-satamakonttorin-sauna-kemi": [
    [
      "gym"
    ],
    "2027-06-30",
    {
      "website": "https://satamakonttori.com/in-english/",
      "address": "Rantabulevardi 1, 94100 Kemi",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-falkinkosken-sauna-nousiainen": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://nousiainen.fi/tiedote/kylmauintikauden-aloitus-falkinkoskella-ma-21-9/",
      "address": "Valpperintie 561, Nousiainen",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-nummilammen-sauna-rusko": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-sauna-vitoren-parainen": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-klipunkarin-sauna-kustavi": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-olosauna": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.olosauna.fi/",
      "address": "Vaakunakyläntie 9, 90510 Oulu",
      "env": "indoor",
      "res": true,
      "poolShape": [],
      "addressSource": {
        "url": "https://www.olosauna.fi/",
        "checkedAt": "2026-12-30T04:23:11.315Z"
      }
    }
  ],
  "fi-forum-sauna-turku": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://forumsauna.fi/",
      "address": "Kurjenmäenkatu 17, 20720 Turku",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-lamminrannan-sauna-forssa": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-veteraanimajan-sauna-iitti": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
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
    [
      "gym",
      "hotTub"
    ],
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
  "fi-sotkamon-talviuintipaikka": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-ruuhijarven-talviuintipaikka": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-soitunlahden-talviuintipaikka": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-teivaan-hehku-lahti": [
    [
      "gym"
    ],
    "2027-06-30",
    {
      "website": "https://teivaanhehku.fi/",
      "address": "Jalkarannantie 19, 15900 Lahti",
      "env": "indoor",
      "res": false,
      "poolShape": [
        [
          "Lämminvesiallas",
          "leisure",
          1
        ]
      ],
      "addressSource": null
    }
  ],
  "fi-lahden-nosturi": [
    [
      "gym"
    ],
    "2027-06-30",
    {
      "website": "https://www.ravintolanosturi.fi/nosturin-saunat-ja-kylmauinti/",
      "address": "Jalkarannantie 23, 15900 Lahti",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-harrin-uimarannan-sauna": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-petajaveden-talviuintipaikka": [
    [
      "gym",
      "hotTub"
    ],
    "2027-04-30",
    {
      "website": "https://www.petajavedenseurayhtyma.fi/",
      "address": "Matkailutie 7, 41900 Petäjävesi",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-rantakylan-talviuintipaikka-liminka": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-tervon-avantouintipaikka": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-kesan-sauna-oulu": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://kesansauna.fi/",
      "address": null,
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-paasauna-ahtari": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.ravintolakiulu.fi/saunat/",
      "address": "Karhunkierros 167, 63920 Ähtäri",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-jatkankampan-savusauna": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.hellokuopio.fi/tapahtuma/perinne-ja-savusaunailta/2026-02-03/",
      "address": "Katiskaniementie 8, 70700 Kuopio",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": {
        "url": "https://www.hellokuopio.fi/tapahtuma/perinne-ja-savusaunailta/2026-11-10/",
        "checkedAt": "2026-12-30T04:33:50.005Z"
      }
    }
  ],
  "fi-myllysaaren-sauna-lappeenranta": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://livelife.fi/sauna-avanto/",
      "address": "Myllysaarenpolku 45, 53100 Lappeenranta",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-tahmelan-huvilan-sauna-tampere": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.tahmelanhuvila.fi/sauna/",
      "address": "Uramonkatu 9, 33240 Tampere",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-aulanko-ulkoilumajan-sauna": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://nature360finland.johku.com/fi_FI/aulangon-ulkoilumajan-sauna/saunavuoro",
      "address": "Linnanen 77, 13900 Hämeenlinna",
      "env": "indoor",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-vesaniemen-avantosauna-kangasala": [
    [
      "gym",
      "hotTub"
    ],
    "2027-05-14",
    {
      "website": "https://www.uintiseura.fi/Vesaniemen-sauna/",
      "address": "Vesaniementie 15, 36200 Kangasala",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-apparan-rantasauna-hameenlinna": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.appara.fi/ahveniston-rantasauna",
      "address": "Olympiakatu 18-20, 13130 Hämeenlinna",
      "env": "mixed",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-veittijarven-sauna-ylojarvi": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.ylojarvenavantouimarit.fi/",
      "address": "Viljakkalantie 140, 33480 Ylöjärvi",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-katismaan-saaren-sauna-sakyla": [
    [
      "gym"
    ],
    "2027-06-30",
    {
      "website": "https://katismaansaari.fi/sauna/",
      "address": "Katismaantie 18, 27800 Säkylä",
      "env": "indoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-alisniemen-sauna-nokia": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.alisniemi.com/sauna/",
      "address": "Porintie 584, 37130 Nokia",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-laguuni-mustikkamaa-talviuintipaikka": [
    [
      "gym",
      "hotTub"
    ],
    "2027-04-30",
    {
      "website": "https://laguuniin.fi/mustikkamaa/",
      "address": "Mustikkamaantie 8, 00570 Helsinki",
      "env": "outdoor",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-laguuni-keilaniemi": [
    [
      "gym"
    ],
    "2027-06-30",
    {
      "website": "https://laguuniin.fi/m-s-laguuni-on-taalla-uusi-sauna-keilaniemen-laiturilla/",
      "address": "Keilalahdentie 8, 02150 Espoo",
      "env": "mixed",
      "res": false,
      "poolShape": [
        [
          "Varattava palju",
          null,
          1
        ]
      ],
      "addressSource": null
    }
  ],
  "fi-lakeuden-avantouimarit-seinajoki": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-joensuun-jaakarhut-joensuu": [
    [
      "gym",
      "hotTub"
    ],
    "2027-03-31",
    {
      "website": "https://www.joensuunjaakarhut.fi/in-english/",
      "address": "Mäntyniementie 1, 80220 Joensuu",
      "env": "mixed",
      "res": false,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-saunakeidas-joensuu": [
    [
      "gym",
      "hotTub"
    ],
    "2027-06-30",
    {
      "website": "https://www.saunakeidas.fi/en/",
      "address": "Siltakatu 1, 80100 Joensuu",
      "env": "mixed",
      "res": true,
      "poolShape": [],
      "addressSource": null
    }
  ],
  "fi-haimion-vapaasauna-uusikaupunki": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-havukkalammen-kylasauna-kontiolahti": [
    [
      "gym",
      "hotTub"
    ],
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
  "fi-simpukka-sauna-tuuri": [
    [
      "gym"
    ],
    "2027-06-30",
    {
      "website": "https://en.tuuriresorts.fi/about-1",
      "address": "Riihontie 200, 63610 Tuuri",
      "env": "mixed",
      "res": false,
      "poolShape": [
        [
          "Ulkopalju",
          "hotTub",
          1
        ]
      ],
      "addressSource": null
    }
  ]
};
for(const [id,[keys,horizon,scope]] of Object.entries(expected))test(`${id} exact current independent visitor scope, finite review, no transfer`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.scoped109Amenity)),f=structuredClone(fi.facilities.find(f=>f.id===(review.facility??id))),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},e=review.entries.find(x=>x.scoped109Amenity);
 assert.deepEqual(Object.keys(e.amenities),keys);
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
  assert.equal(s.amenities[field].available,false);assert.equal(s.amenities[field].validTo,horizon);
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
 const newer={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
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
 recordFinnishVisitorFacts(s,{...e,negativeProofThrough:"2028-01-01"},at);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 recordFinnishVisitorFacts(s,{...e,amenities:{cafe:false}},at);
 assert.deepEqual(s.amenities.cafe,prior.amenities.cafe);
 recordFinnishVisitorFacts(s,e,end.toISOString(),true);
 for(const field of keys)assert.equal(s.amenities[field].available,null);
 applyFinnishVisitorFacts(cat,at);
 for(const field of keys)assert.equal(s.amenities[field].available,false);
});
