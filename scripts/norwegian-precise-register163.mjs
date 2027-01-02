import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
export const registryUi163="https://backoffice.anleggsregisteret.no/map-search";
// Published national register measures, Kultur- og likestillingsdepartementet, NLOD 2.0, via Allemannsdata. Direct public registry details independently pin each ID and owner, but format measurements to whole metres. Only exact machine-readable length and width are used; no roof-height/depth inference.
export const preciseRegistry163=[
  {
    "sectionId": "no-hauso-folkebading",
    "website": "https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/",
    "directory": "https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/",
    "destination": [
      "Hauso folkebading",
      "Ullensvang kommune",
      "4618",
      "Hauso folkebading",
      "Årekolvegen 9, 5777 Grimo",
      "indoor",
      false
    ],
    "location": [
      60.37500567499152,
      6.642012235121628
    ],
    "registeredId": 19524,
    "registeredName": "Hauso skule symjebasseng",
    "searchName": "Hauso skule",
    "registeredOwner": "ULLENSVANG KOMMUNE",
    "municipality": "Ullensvang",
    "coordinates": [
      60.384421,
      6.64265
    ],
    "built": 1977,
    "rebuilt": 2010,
    "length": 12.5,
    "width": 8.5,
    "uiRounded": [
      12,
      8
    ],
    "uiCheckedAt": "2027-01-02T15:02:35.786Z",
    "checkedAt": "2027-01-02T15:04:21.320Z",
    "digest": "7130b174821b678de680342b9b781fda4ed0a3e54249c01e20b085c986972dd3",
    "ownerSource": {
      "url": "https://ullensvang.kommune.no/tenester/oppvekst-og-utdanning/skule/vare-skular/hauso-skule/folkebading/",
      "checkedAt": "2027-01-02T15:03:56.339Z",
      "digest": "6eaab6961052e8561fa0678e5d795f298611eec891aa2f0b9ecfcc08eb066c7c",
      "match": "Opningstider Hauso folkebading"
    },
    "seedPools": [],
    "priorPools": [],
    "priorSource": null,
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=19524"
  },
  {
    "sectionId": "no-brunla-svommehall",
    "website": "https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/gratis-svoemmetilbud-paa-brunla-og-hedrum/",
    "directory": "https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/gratis-svoemmetilbud-paa-brunla-og-hedrum/",
    "destination": [
      "Brunla svømmehall",
      "Larvik kommune",
      "3909",
      "Brunla svømmehall",
      "Vardeveien 34, 3292 Stavern",
      "indoor",
      false
    ],
    "location": [
      59.003369506396616,
      10.021929269057495
    ],
    "registeredId": 32979,
    "registeredName": "Brunla ungdomsskole svømmebasseng",
    "searchName": "Brunla ungdomsskole",
    "registeredOwner": "LARVIK KOMMUNE",
    "municipality": "Larvik",
    "coordinates": [
      59.004003,
      10.021411
    ],
    "built": 1967,
    "rebuilt": 2006,
    "length": 12.5,
    "width": 10,
    "uiRounded": [
      12,
      10
    ],
    "uiCheckedAt": "2027-01-02T14:58:00Z",
    "checkedAt": "2027-01-02T15:04:21.826Z",
    "digest": "9a50c2078abcc47ad589ca31e1073d5aa7d266badfa0e67ac6d6e8f27e4e6341",
    "ownerSource": {
      "url": "https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/gratis-svoemmetilbud-paa-brunla-og-hedrum/",
      "checkedAt": "2027-01-02T15:03:55.954Z",
      "digest": "cae5208645b8f68953aa8ead27d0e98e66a79fffaa17098351b5e48ac3a4b93c",
      "match": "svømmehallen på Brunla Ungdomsskole"
    },
    "seedPools": [],
    "priorPools": [],
    "priorSource": null,
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=32979"
  },
  {
    "sectionId": "no-rosendal-svommehall",
    "website": "https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    "directory": "https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    "destination": [
      "Rosendal symjehall",
      "Kvinnherad kommune",
      "4617",
      "Rosendal symjehall",
      "Øyro 20, 5470 Rosendal",
      "indoor",
      false
    ],
    "location": [
      59.98321689756353,
      6.009012382413539
    ],
    "registeredId": 6050,
    "registeredName": "Rosendal ungdomsskule opplæringsbasseng",
    "searchName": "Rosendal ungdomsskule",
    "registeredOwner": "KVINNHERAD KOMMUNE",
    "municipality": "Kvinnherad",
    "coordinates": [
      59.983608,
      6.008247
    ],
    "built": 1972,
    "rebuilt": 2018,
    "length": 12.5,
    "width": 8.5,
    "uiRounded": [
      12,
      8
    ],
    "uiCheckedAt": "2027-01-02T15:02:41.194Z",
    "checkedAt": "2027-01-02T15:04:22.388Z",
    "digest": "cf7a92287bebdafa88bfa1fcbee6d0b76bb88bcfd953dbc86a3e22f6ff33deab",
    "ownerSource": {
      "url": "https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
      "checkedAt": "2027-01-02T15:03:56.715Z",
      "digest": "11f78db90c981fdb361e147deb2be49cbee98936aae53ec7f331a78d8411b8ee",
      "match": "Rosendal ungdomsskule"
    },
    "seedPools": [],
    "priorPools": [
      {
        "name": "Opplæringsbasseng",
        "kind": "teaching"
      }
    ],
    "priorSource": {
      "url": "https://www.kvinnherad.kommune.no/download/18.790e625d194d84c07a2153/1739189700392/Reglar_og_rutinar_i_symjebassenga_2024.pdf",
      "checkedAt": "2027-01-01T17:33:20.837Z"
    },
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=6050"
  },
  {
    "sectionId": "no-hatlestrand-svommehall",
    "website": "https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    "directory": "https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    "destination": [
      "Hatlestrand symjehall",
      "Kvinnherad kommune",
      "4617",
      "Hatlestrand symjehall",
      "Tongavegen 20, 5635 Hatlestrand",
      "indoor",
      true
    ],
    "location": [
      60.05827286866517,
      5.917926325373733
    ],
    "registeredId": 26679,
    "registeredName": "Hatlestrand oppvekstsenter - symjebasseng",
    "searchName": "Hatlestrand oppvekstsenter",
    "registeredOwner": "KVINNHERAD KOMMUNE",
    "municipality": "Kvinnherad",
    "coordinates": [
      60.056966,
      5.918011
    ],
    "built": 1974,
    "rebuilt": 2013,
    "length": 12.5,
    "width": 10.5,
    "uiRounded": [
      12,
      10
    ],
    "uiCheckedAt": "2027-01-02T14:59:30Z",
    "checkedAt": "2027-01-02T15:04:22.935Z",
    "digest": "b1fb91a30024674b32a6cbc6bb503cc68f3caf53ee09e31b87a2f9bd8675723a",
    "ownerSource": {
      "url": "https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
      "checkedAt": "2027-01-02T15:03:56.715Z",
      "digest": "11f78db90c981fdb361e147deb2be49cbee98936aae53ec7f331a78d8411b8ee",
      "match": "Hatlestrand barne- og ungdomsskule"
    },
    "seedPools": [],
    "priorPools": [
      {
        "name": "Opplæringsbasseng",
        "kind": "teaching"
      }
    ],
    "priorSource": {
      "url": "https://www.kvinnherad.kommune.no/download/18.790e625d194d84c07a2153/1739189700392/Reglar_og_rutinar_i_symjebassenga_2024.pdf",
      "checkedAt": "2027-01-01T17:33:20.837Z"
    },
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=26679"
  },
  {
    "sectionId": "no-sykkylven-svommehall",
    "website": "https://www.sykkylven.kommune.no/tenester/kultur-idrett-og-friluftsliv/idrett-og-friluftsliv/idrettsanlegg/sykkylven-symjehall/",
    "directory": "https://svom.no/svommehaller",
    "destination": [
      "Sykkylven Svømmehall",
      "Sykkylven kommune",
      "1528",
      "Sykkylven Svømmehall",
      "Kyrkjevegen 2",
      "indoor",
      false
    ],
    "location": [
      62.3941429,
      6.5883644
    ],
    "registeredId": 24897,
    "registeredName": "Sykkylven symjehall opplæringsbasseng",
    "searchName": "Sykkylven symjehall",
    "registeredOwner": "SYKKYLVEN KOMMUNE",
    "municipality": "Sykkylven",
    "coordinates": [
      62.394388,
      6.58809
    ],
    "built": 1968,
    "rebuilt": 2001,
    "length": 12.5,
    "width": 10,
    "uiRounded": [
      12,
      10
    ],
    "uiCheckedAt": "2027-01-02T14:59:40Z",
    "checkedAt": "2027-01-02T15:04:23.481Z",
    "digest": "955b57baadf66e865f148a2c80b6d5839b7497a475e8565437e7d92eac8e5c16",
    "ownerSource": {
      "url": "https://www.sykkylven.kommune.no/tenester/kultur-idrett-og-friluftsliv/idrett-og-friluftsliv/idrettsanlegg/sykkylven-symjehall/",
      "checkedAt": "2027-01-02T15:03:56.577Z",
      "digest": "af22b50d84fa6c3e29b86636355af0d84b575869985b8a40d554f26594cd58c1",
      "match": "Sykkylven symjehall er lokalisert"
    },
    "seedPools": [],
    "priorPools": [],
    "priorSource": null,
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=24897"
  },
  {
    "sectionId": "no-elnesvagen-svommehall",
    "website": "https://hustadvika.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller/elnesvagen-svommehall/",
    "directory": "https://svom.no/svommehaller",
    "destination": [
      "Elnesvågen svømmehall",
      "Hustadvika kommune",
      "1579",
      "Elnesvågen svømmehall",
      "Bøen 18",
      "indoor",
      false
    ],
    "location": [
      62.854335,
      7.155789
    ],
    "registeredId": 30883,
    "registeredName": "Fræna ungdomsskole opplæringsbasseng",
    "searchName": "Fræna ungdomsskole",
    "registeredOwner": "HUSTADVIKA KOMMUNE",
    "municipality": "Hustadvika",
    "coordinates": [
      62.855396,
      7.158058
    ],
    "built": 1969,
    "rebuilt": 2009,
    "length": 12.5,
    "width": 8,
    "uiRounded": [
      12,
      8
    ],
    "uiCheckedAt": "2027-01-02T15:02:46.600Z",
    "checkedAt": "2027-01-02T15:04:24.031Z",
    "digest": "8def5be90510825588e5506f41a5daae99c4f7d4567e8b711582183e91f1a4a3",
    "ownerSource": {
      "url": "https://hustadvika.kommune.no/tjenester/helse-og-omsorg/friskliv-og-aktivitet/basseng/elnesvagen-svommehall/",
      "checkedAt": "2027-01-02T15:03:56.669Z",
      "digest": "2da107e43978734b739d52cb57de1322611412ac62eea914fb4aa0ffa0ea5ce6",
      "match": "Svømmehallen ligger i første etasje på Fræna ungdomsskole"
    },
    "seedPools": [],
    "priorPools": [],
    "priorSource": null,
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=30883"
  },
  {
    "sectionId": "no-muritunet-svommebasseng",
    "website": "https://www.muritunet.no/offentleg-bading",
    "directory": "https://www.muritunet.no/offentleg-bading",
    "destination": [
      "Muritunet symjebasseng",
      "Muritunet",
      "1578",
      "Muritunet symjebasseng",
      "Muri, 6210 Valldal",
      "indoor",
      false
    ],
    "location": null,
    "registeredId": 41816,
    "registeredName": "Muritunet - bad og svømmeanlegg",
    "searchName": "Muritunet",
    "registeredOwner": "MURITUNET AS",
    "municipality": "Fjord",
    "coordinates": [
      62.297398,
      7.260996
    ],
    "built": 1994,
    "rebuilt": null,
    "length": 12.5,
    "width": 9.5,
    "uiRounded": [
      12,
      10
    ],
    "uiCheckedAt": "2027-01-02T15:02:52.035Z",
    "checkedAt": "2027-01-02T15:04:24.586Z",
    "digest": "8156142d5e5be586bf84e15f0f079c678c028a9f5b066d0307842a13168c8fbe",
    "ownerSource": {
      "url": "https://www.muritunet.no/offentleg-bading",
      "checkedAt": "2027-01-02T15:03:56.505Z",
      "digest": "c452d1362c4bd71d90470f54e5c81285f8baa911b61d8369f303d77a75359d2a",
      "match": "Offentleg bading"
    },
    "seedPools": [
      {
        "name": "Symjebasseng",
        "kind": "leisure",
        "temperature": 30,
        "temperatureSource": {
          "url": "https://www.muritunet.no/offentleg-bading",
          "checkedAt": "2026-12-08T05:18:38.595Z"
        }
      }
    ],
    "priorPools": [
      {
        "name": "Symjebasseng",
        "kind": "leisure",
        "temperature": 30,
        "temperatureSource": {
          "url": "https://www.muritunet.no/offentleg-bading",
          "checkedAt": "2026-12-08T05:18:38.595Z"
        }
      }
    ],
    "priorSource": null,
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=41816"
  }
];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const exactSource=(s,r)=>r.priorSource===null?s.sources?.poolMeasurements===undefined:same(s.sources?.poolMeasurements,r.priorSource);
const exactIdentity=(f,s,r)=>f.directory===r.directory&&f.municipality===r.municipality&&same(s.location??null,r.location);
export function preciseRegistryNote163(r){
 const decimal=v=>String(v).replace(".",",");
 return "Anleggsregisteret nr. "+r.registeredId+" ("+r.registeredName+") oppgir "+decimal(r.length)+" × "+decimal(r.width)+" m i maskinlesbart registerutdrag frå Kultur- og likestillingsdepartementet via Allemannsdata. Den offentlege detaljvisinga formaterer mål i heile meter ("+r.uiRounded[0]+" × "+r.uiRounded[1]+" m). Gjelder registrerte bassengmål, ikkje djupn, temperatur, inngang eller dagens opningstid.";
}
export function applyPreciseRegistry163(market,f,s,entry,time){
 const r=preciseRegistry163.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(at)>"2027-06-30"||f.sections.length!==1||f.sections[0]!==s||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!exactIdentity(f,s,r)||!exactIdentity(entry.facility,entry.section,r)||
 !same(entry.section.pools,r.seedPools)||!same(s.pools,r.priorPools)||!exactSource(s,r)||entry.section.sources?.poolMeasurements!==undefined||
 !Array.isArray(s.visit?.notes)||!Array.isArray(s.visit?.links))return false;
 const pool=s.pools.length?{...s.pools[0]}:{name:"Opplæringsbasseng",kind:"teaching"};
 s.pools=[{...pool,length:r.length,width:r.width}];s.sources.poolMeasurements={url:r.checkedUrl,checkedAt:r.checkedAt};
 const note=preciseRegistryNote163(r);
 if(!s.visit.notes.includes(note))s.visit.notes.push(note);
 for(const l of [{title:"Anleggsregisteret nr. "+r.registeredId+" – offentleg oppslag",url:registryUi163},{title:"Registrerte eksakte bassengmål, nasjonalt register via Allemannsdata",url:r.checkedUrl},{title:"Anleggseigaren – same symjebasseng",url:r.ownerSource.url},...r.priorSource?[{title:"Tidlegare dokumentert bassengtype",url:r.priorSource.url}]:[]])if(!s.visit.links.some(x=>x.url===l.url))s.visit.links.push(l);
 return true;
}
