import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
import {norwegianRegistryPins,norwegianRegistryUrl} from "./norwegian-registered-pools.mjs";
// Previously reviewed public register nominal whole-metre UI measurements. Replace only the exact prior values with better machine-readable publisher decimals, not a new field closure.
export const registryCorrections163=[
  {
    "sectionId": "no-jondal-symjehall",
    "website": "https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/",
    "directory": "https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/",
    "destination": [
      "Jondal symjehall",
      "Ullensvang kommune",
      "4618",
      "Jondal symjehall",
      "Vik 7, 5627 Jondal",
      "indoor",
      false
    ],
    "location": [
      60.27855654983145,
      6.253036315542718
    ],
    "registeredId": 7584,
    "registeredName": "Jondal skule symjebasseng",
    "registeredOwner": "ULLENSVANG KOMMUNE",
    "municipality": "Ullensvang",
    "coordinates": [
      60.278669,
      6.253522
    ],
    "built": 1983,
    "rebuilt": 2023,
    "length": 16.6,
    "width": 10.5,
    "checkedAt": "2027-01-02T15:08:06.159Z",
    "digest": "6fef36efa9fa27f7cf3e072453b41fde8bfa34556edf1c88b303f05332a411b7",
    "seedPools": [],
    "seedSource": null,
    "priorPools": [
      {
        "name": "Opplæringsbasseng",
        "kind": "teaching",
        "length": 17,
        "width": 10
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T00:09:38.803Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 17 × 10 m for skulen sitt opplæringsbasseng (anleggsnr. 7584). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=7584"
  },
  {
    "sectionId": "no-kinsarvik-folkebading",
    "website": "https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/",
    "directory": "https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/",
    "destination": [
      "Kinsarvik folkebading",
      "Ullensvang kommune",
      "4618",
      "Kinsarvik folkebading",
      "Sandvikevegen 16, 5780 Kinsarvik",
      "indoor",
      false
    ],
    "location": [
      60.37370900788144,
      6.719639803430739
    ],
    "registeredId": 7530,
    "registeredName": "Kinsarvik skule symjebasseng",
    "registeredOwner": "ULLENSVANG KOMMUNE",
    "municipality": "Ullensvang",
    "coordinates": [
      60.373648,
      6.718777
    ],
    "built": 1971,
    "rebuilt": 2011,
    "length": 12.5,
    "width": 8.5,
    "checkedAt": "2027-01-02T15:08:06.686Z",
    "digest": "238e30c41931df223ae6f66b84cbbe91234c70a9a95d31adba0b76cd86117d3d",
    "seedPools": [],
    "seedSource": null,
    "priorPools": [
      {
        "name": "Opplæringsbasseng",
        "kind": "teaching",
        "length": 12,
        "width": 8
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T00:09:38.777Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 12 × 8 m for skulen sitt opplæringsbasseng (anleggsnr. 7530). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=7530"
  },
  {
    "sectionId": "no-oyatun-svommehall",
    "website": "https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    "directory": "https://svom.no/svommehaller",
    "destination": [
      "Øyatun svømmehall",
      "Kvinnherad kommune",
      "4617",
      "Øyatun svømmehall",
      "Steinavegen 5",
      "indoor",
      false
    ],
    "location": [
      59.7932564,
      5.7044347
    ],
    "registeredId": 38036,
    "registeredName": "Øyatun skule, symjehall",
    "registeredOwner": "KVINNHERAD KOMMUNE",
    "municipality": "Kvinnherad",
    "coordinates": [
      59.793305,
      5.704491
    ],
    "built": 1990,
    "rebuilt": 1990,
    "length": 16.7,
    "width": 10,
    "checkedAt": "2027-01-02T15:08:07.218Z",
    "digest": "5ba5786f303311a5ef5560e5d05ca70dcace4a46f56b891f153c4596aa72d5fc",
    "seedPools": [],
    "seedSource": null,
    "priorPools": [
      {
        "name": "Opplæringsbasseng",
        "kind": "teaching",
        "length": 17,
        "width": 10
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T00:38:28.953Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 17 × 10 m for skulen sitt opplæringsbasseng (anleggsnr. 38036). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. Dette er ikkje stadfesting av dagens opning.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=38036"
  },
  {
    "sectionId": "no-tingvoll-svommehall",
    "website": "https://www.tingvoll.kommune.no/tjenester/natur-kultur-og-fritid/idrettshaller-og-svommehall/tingvoll-svommehall/",
    "directory": "https://www.tingvoll.kommune.no/tjenester/natur-kultur-og-fritid/idrettshaller-og-svommehall/tingvoll-svommehall/",
    "destination": [
      "Tingvoll svømmehall",
      "Tingvoll Røde Kors",
      "1560",
      "Tingvoll svømmehall",
      "Skolevegen 28, Tingvoll",
      "indoor",
      false
    ],
    "location": null,
    "registeredId": 36290,
    "registeredName": "Tingvoll barne-og ungdomsskole - svømmebasseng",
    "registeredOwner": "TINGVOLL KOMMUNE",
    "municipality": "Tingvoll",
    "coordinates": [
      62.914643,
      8.197605
    ],
    "built": 1971,
    "rebuilt": 2000,
    "length": 16.7,
    "width": 8.5,
    "checkedAt": "2027-01-02T15:08:07.704Z",
    "digest": "b73757f0cd69d9773bfaeccb4dd795b52adf24a9452f8adee6f1f5e21e750006",
    "seedPools": [],
    "seedSource": null,
    "priorPools": [
      {
        "name": "Opplæringsbasseng",
        "kind": "teaching",
        "length": 17,
        "width": 8
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T00:38:29.110Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 17 × 8 m for skulen sitt opplæringsbasseng (anleggsnr. 36290). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. Dette er ikkje stadfesting av dagens opning.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=36290"
  },
  {
    "sectionId": "no-eide-svommehall",
    "website": "https://hustadvika.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller/eide-svommehall/",
    "directory": "https://hustadvika.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller/eide-svommehall/",
    "destination": [
      "Eide svømmehall",
      "Eide Helselag",
      "1579",
      "Eide svømmehall",
      "Myravegen 35, 6490 Eide",
      "indoor",
      false
    ],
    "location": null,
    "registeredId": 8865,
    "registeredName": "Eide ungdomsskole - opplæringsbasseng",
    "registeredOwner": "HUSTADVIKA KOMMUNE",
    "municipality": "Hustadvika",
    "coordinates": [
      62.919022,
      7.44772
    ],
    "built": 1970,
    "rebuilt": 2001,
    "length": 12.5,
    "width": 10.5,
    "checkedAt": "2027-01-02T15:08:08.200Z",
    "digest": "7237e579884dcd354d048df1d83e92bae26bdf362c213cd8a1fbf3c4b9bd7622",
    "seedPools": [],
    "seedSource": null,
    "priorPools": [
      {
        "name": "Opplæringsbasseng",
        "kind": "teaching",
        "length": 12,
        "width": 10
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T00:43:21.346Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 12 × 10 m for skulen sitt opplæringsbasseng (anleggsnr. 8865). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. Dette er ikkje stadfesting av dagens opning.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=8865"
  },
  {
    "sectionId": "no-skiptvet-folkebad",
    "website": "https://www.skiptvet.kommune.no/tjenester/kultur-fritid-og-folkehelse/folkebadet",
    "directory": "https://www.skiptvet.kommune.no/tjenester/kultur-fritid-og-folkehelse/folkebadet",
    "destination": [
      "Skiptvet folkebad",
      "Skiptvet kommune",
      "3116",
      "Skiptvet folkebad",
      "Sundåsveien 9, 1816 Skiptvet",
      "indoor",
      false
    ],
    "location": [
      59.47101696286118,
      11.171176248512097
    ],
    "registeredId": 7751,
    "registeredName": "Kirkelund skole - svømmebasseng",
    "registeredOwner": "SKIPTVET KOMMUNE",
    "municipality": "Skiptvet",
    "coordinates": [
      59.47063,
      11.171058
    ],
    "built": 1975,
    "rebuilt": 2002,
    "length": 12.5,
    "width": 10.5,
    "checkedAt": "2027-01-02T15:08:08.755Z",
    "digest": "0d2523c33e07ae0b742d63a456af23607705262ea7a83522027832ec11910d8b",
    "seedPools": [],
    "seedSource": null,
    "priorPools": [
      {
        "name": "Opplæringsbasseng",
        "kind": "teaching",
        "length": 12,
        "width": 10
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T00:43:21.399Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 12 × 10 m for skulen sitt opplæringsbasseng (anleggsnr. 7751). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. Dette er ikkje stadfesting av dagens opning.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=7751"
  },
  {
    "sectionId": "no-lenangen-svommehall",
    "website": "https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller",
    "directory": "https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller",
    "destination": [
      "Lenangen svømmehall",
      "Lyngen kommune",
      "5536",
      "Lenangen svømmehall",
      null,
      "indoor",
      false
    ],
    "location": null,
    "registeredId": 38506,
    "registeredName": "Lenangen svømmehall",
    "registeredOwner": "LYNGEN KOMMUNE IVGU SUOHKAN YYKEÄN KUNTA",
    "municipality": "Lyngen",
    "coordinates": [
      69.81253,
      20.024025
    ],
    "built": 1977,
    "rebuilt": null,
    "length": 12.5,
    "width": 8.5,
    "checkedAt": "2027-01-02T15:08:09.267Z",
    "digest": "ed04ed5a0a35a1bfc5851906c24cb5a5c01c5828f4e338f5550dfc34038e58",
    "seedPools": [],
    "seedSource": null,
    "priorPools": [
      {
        "name": "Opplæringsbasseng",
        "kind": "teaching",
        "length": 12,
        "width": 8
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T00:43:21.448Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 12 × 8 m for skulen sitt opplæringsbasseng (anleggsnr. 38506). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. Dette er ikkje stadfesting av dagens opning.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=38506"
  },
  {
    "sectionId": "no-oltedal-svommehall",
    "website": "https://www.gjesdal.kommune.no/aktuelt/algard-svommehall-pusses-opp.533783.aspx",
    "directory": "https://www.gjesdal.kommune.no/aktuelt/algard-svommehall-pusses-opp.533783.aspx",
    "destination": [
      "Oltedal svømmehall",
      "Gjesdal kommune",
      "1122",
      "Oltedal svømmehall",
      "Bygdaveien 56, 4333 Oltedal",
      "indoor",
      false
    ],
    "location": [
      58.82645345414391,
      6.034775607867379
    ],
    "registeredId": 15131,
    "registeredName": "Oltedal skole - svømmebassemg",
    "registeredOwner": "GJESDAL KOMMUNE",
    "municipality": "Gjesdal",
    "coordinates": [
      58.826295,
      6.034908
    ],
    "built": 1981,
    "rebuilt": 2012,
    "length": 12.5,
    "width": 10.5,
    "checkedAt": "2027-01-02T15:08:09.781Z",
    "digest": "cc92663a3802910f4b0bd07ed4b482e51507855fa848adb74c2d183700024771",
    "seedPools": [
      {
        "name": "Svømmebasseng",
        "temperature": [
          28,
          28
        ],
        "temperatureSource": {
          "url": "https://gjesdal.friskus.com/events/ca792295-3d3c-4151-a18f-0218811a57bf",
          "checkedAt": "2026-12-10T21:46:19.214Z"
        }
      }
    ],
    "seedSource": {
      "url": "https://gjesdal.friskus.com/events/ca792295-3d3c-4151-a18f-0218811a57bf",
      "checkedAt": "2026-12-10T21:46:19.214Z"
    },
    "priorPools": [
      {
        "name": "Svømmebasseng",
        "temperature": [
          28,
          28
        ],
        "temperatureSource": {
          "url": "https://gjesdal.friskus.com/events/ca792295-3d3c-4151-a18f-0218811a57bf",
          "checkedAt": "2026-12-10T21:46:19.214Z"
        },
        "length": 12,
        "width": 10
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T00:49:17.480Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 12 × 10 m for bassenget (anleggsnr. 15131). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. Tidlegare temperaturkjelde er uendra. Dette er ikkje stadfesting av dagens opning.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=15131"
  },
  {
    "sectionId": "no-stordal-skule-symjebasseng",
    "website": "https://www.fjord.kommune.no/sjolvbetening/betalingssatsar/barnehage-og-skule/stordal-skule-leigeprisar.64991.aspx",
    "directory": "https://www.fjord.kommune.no/sjolvbetening/betalingssatsar/barnehage-og-skule/stordal-skule-leigeprisar.64991.aspx",
    "destination": [
      "Stordal skule symjebasseng",
      "Fjord kommune",
      "1578",
      "Stordal skule symjebasseng",
      "Stordal skule, 6250 Stordal",
      "indoor",
      false
    ],
    "location": null,
    "registeredId": 35483,
    "registeredName": "Stordal skule, opplæringsbasseng",
    "registeredOwner": "FJORD KOMMUNE",
    "municipality": "Fjord",
    "coordinates": [
      62.38220016507614,
      7.008174595629382
    ],
    "built": 1970,
    "rebuilt": 2024,
    "length": 12.5,
    "width": 8.5,
    "checkedAt": "2027-01-02T15:08:10.367Z",
    "digest": "4060d62954601c2abd60751dc81918ce1b1aa182647965228dd3d60238fc83d1",
    "seedPools": [
      {
        "name": "Symjebasseng",
        "kind": "leisure"
      }
    ],
    "seedSource": null,
    "priorPools": [
      {
        "name": "Symjebasseng",
        "kind": "leisure",
        "length": 12,
        "width": 8
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T01:05:29.874Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 12 × 8 m for bassenget (anleggsnr. 35483). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. Dette er ikkje stadfesting av dagens opning.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=35483"
  },
  {
    "sectionId": "no-velledalen-symjehall",
    "website": "https://symjehall.satli.net/index.html",
    "directory": "https://symjehall.satli.net/index.html",
    "destination": [
      "Velledalen Symjehall",
      "Driftsstyret Velledalen Symjehall",
      "1528",
      "Velledalen Symjehall",
      "Vallavegen 243, 6220 Straumgjerde",
      "indoor",
      false
    ],
    "location": [
      62.291492947374394,
      6.646217695234489
    ],
    "registeredId": 31689,
    "registeredName": "Velledalen symjehall opplæringsbasseng",
    "registeredOwner": "SYKKYLVEN KOMMUNE",
    "municipality": "Sykkylven",
    "coordinates": [
      62.291429,
      6.646298
    ],
    "built": 1980,
    "rebuilt": null,
    "length": 12.5,
    "width": 8.5,
    "checkedAt": "2027-01-02T15:08:10.978Z",
    "digest": "e68a378766d187865d1d6817f83bc8ad349e8ebccefa316da8f6e9d2b5c45a04",
    "seedPools": [],
    "seedSource": null,
    "priorPools": [
      {
        "name": "Symjebasseng",
        "temperatureRangeApproximate": [
          28,
          32
        ],
        "temperatureSource": {
          "url": "https://symjehall.satli.net/index.html",
          "checkedAt": "2026-12-31T23:49:40.881Z"
        },
        "length": 12,
        "width": 8
      }
    ],
    "priorSource": {
      "url": "https://backoffice.anleggsregisteret.no/map-search",
      "checkedAt": "2027-01-02T00:49:17.678Z"
    },
    "priorNote": "Anleggsregisteret oppgir registrerte mål på 12 × 8 m for bassenget (anleggsnr. 31689). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. Tidlegare temperaturkjelde er uendra. Dette er ikkje stadfesting av dagens opning.",
    "checkedUrl": "https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=31689"
  }
];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const exactIdentity=(f,s,r)=>f.directory===r.directory&&f.municipality===(r.sectionId==="no-lenangen-svommehall"?"Lyngen - Ivgu - Yykeä":r.municipality)&&same(s.location??null,r.location);
export function registryCorrectedNote163(r){
 const decimal=v=>String(v).replace(".",",");
 const suffix=r.priorNote.slice(r.priorNote.indexOf("Djupn,"));
 return "Anleggsregisteret nr. "+r.registeredId+" ("+r.registeredName+") oppgir "+decimal(r.length)+" × "+decimal(r.width)+" m i maskinlesbart registerutdrag frå Kultur- og likestillingsdepartementet via Allemannsdata. Den tidlegare offentlege detaljvisinga viste måla som heile meter ("+r.priorPools[0].length+" × "+r.priorPools[0].width+" m). Dette er registermål, ikkje ei ny fysisk kontrollmåling. "+suffix;
}
export function applyRegistryCorrection163(market,f,s,entry,time){
 const r=registryCorrections163.find(x=>x.sectionId===s.id),at=Date.parse(time);
 const source=s.sources?.poolMeasurements,priorAt=Date.parse(source?.checkedAt);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(at)>"2027-06-30"||f.sections.length!==1||f.sections[0]!==s||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!exactIdentity(f,s,r)||!exactIdentity(entry.facility,entry.section,r)||
 !same(entry.section.pools,r.seedPools)||!same(entry.section.sources?.poolMeasurements??null,r.seedSource)||
 !same(s.pools,r.priorPools)||source?.url!==norwegianRegistryUrl||!Number.isFinite(priorAt)||priorAt<Date.parse(r.priorSource.checkedAt)||priorAt>at||
 !Array.isArray(s.visit?.notes)||!Array.isArray(s.visit?.links)||s.visit.notes.filter(n=>n===r.priorNote).length!==1)return false;
 const pin=norwegianRegistryPins.find(p=>p[0]===String(r.registeredId));
 if(!pin||pin[1]!==r.registeredName||pin[2]!==r.municipality||pin[3]!==r.registeredOwner||pin[6]?.length!==r.priorPools[0].length||pin[6]?.width!==r.priorPools[0].width)return false;
 s.pools=[{...s.pools[0],length:r.length,width:r.width}];s.sources.poolMeasurements={url:r.checkedUrl,checkedAt:r.checkedAt};
 s.visit.notes=s.visit.notes.map(n=>n===r.priorNote?registryCorrectedNote163(r):n);
 if(!s.visit.links.some(x=>x.url===r.checkedUrl))s.visit.links.push({title:"Registrerte eksakte bassengmål, nasjonalt register via Allemannsdata",url:r.checkedUrl});
 return true;
}
