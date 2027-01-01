import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";

// Anonymous public calendar observations made by selecting the visible
// Saturday 2 January 2027 date only, not a time, ticket, cart or account.
// The normalized observed booking block digests do not retain inventory
// counts or raw page content. These are advertised "from" examples, not
// a verified per-person / whole-group unit or a general tariff.
const day=86_400_000,through="2027-01-02T23:00:00Z";
const notes=[
  "Priseksempel for lørdag 2. januar 2027, observert i den offentlige bestillingskalenderen 1. januar. Ordinære økter i eksemplet er 90 minutter.",
  "Operatøren viser fra-pris; prisberegningsenheten og eventuell endelig pris er ikke verifisert. Sjekk aktuell pris og ledig tid før bestilling; dette er ikke en reservasjon eller en generell prisliste.",
];
export const flakeDatePrice123=[
  {id:"no-sus-sauna-vestnes",website:"https://sussauna.no/asset/vestnes",url:"https://sussauna.no/asset/vestnes",
    destination:["Sus Sauna Vestnes","Sus Sauna","1535","Sus Sauna Vestnes","Livneset bobilparkering, 6390 Vestnes","indoor",true],
    observed:"2027-01-01T21:17:28.057Z",digest:"e6c05557458ec17206a7a440c5ef16c4fc6a35ad4f0a2aaa7381bd4489b7378b",
    scope:"Vestnes · Drop-in · 2. januar 2027",price:"Drop-in – fra 200 kr"},
  {id:"no-bud-sauna",website:"https://budbadstue.no/",url:"https://budbadstue.no/",
    destination:["Bud Sauna","Bud Sauna","1579","Bud Sauna","Bud havn, 6430 Bud","indoor",true],
    observed:"2027-01-01T21:17:30.345Z",digest:"7a62b3fea7a836ac1d7b1314d56fdaa0fa7fb69f336cbb84af3c891d3340c345",
    scope:"Bud · Privat badstue · 2. januar 2027",price:"Privat badstue – fra 200 kr"},
  {id:"no-kvile-devoldfabrikken",website:"https://kvildeg.no/asset/devold",url:"https://kvildeg.no/",
    destination:["Kvile Devoldfabrikken","Kvile Badstu","1531","Kvile Devoldfabrikken","Devoldfabrikken, O.A. Devolds veg, 6030 Langevåg","mixed",true],
    observed:"2027-01-01T21:17:59.661Z",digest:"c525f91aa21399a642aa77f24349fe7ff16649fb2b2c441f1b6fffe461560c69",
    scope:"Devoldfabrikken · Drop-in · 2. januar 2027",price:"Drop-in – fra 290 kr"},
];
export function flakeDatePriceOffer123(r){
  return {url:r.url,checkedAt:r.observed,title:"Datert priseksempel – 2. januar 2027",scope:r.scope,prices:[r.price],terms:[...notes]};
}
const identity=(f,s,r)=>f?.id===r.id&&s?.id===r.id&&f.sections?.length===1&&s.website===r.website&&
  matchesNordicReviewPin(f,s,r.destination)&&!f.upcoming&&!s.nonPublicAccess&&!s.memberSwimming;
export function applyFlakeDatePrice123(f,s,entry,checkedAt){
  const r=flakeDatePrice123.find(r=>r.id===s.id),at=Date.parse(checkedAt);
  if(!r||!Number.isFinite(at)||at<Date.parse(r.observed)||at-Date.parse(r.observed)>=day||at>=Date.parse(through)||
    !identity(f,s,r)||!identity(entry?.facility,entry?.section,r)||s.admission?.length||entry.section.admission?.length)return false;
  // Never restamp a dated observation. The standard 24h display TTL
  // expires by the evening of 2 January (earlier than calendar Jan3).
  s.admission=[flakeDatePriceOffer123(r)];
  return true;
}
