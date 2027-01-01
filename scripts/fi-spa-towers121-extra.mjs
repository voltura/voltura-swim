import {isDeepStrictEqual} from "node:util";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
const validTo="2027-06-30";
const ref=(url,checkedAt)=>({url,checkedAt});
const aistiUrl="https://lehmonkarkiresort.fi/aisti-sauna-spa/";
const aistiBuilder="https://hmpools.fi/referenssi/lehmonkarki-resort/";
const paanuUrl="https://harmankylpyla.fi/paanun-kylvyt/";
const aistiPrior={name:"Lämmitetty ulkoallas",kind:"leisure",temperature:[29,29],
  temperatureSource:ref(aistiUrl,"2026-12-12T09:35:00.000Z")};
const paanuSource=ref(paanuUrl,"2027-01-01T04:11:30.309Z");
const paanuRows=[{name:"Paanun poreet",kind:"leisure",temperature:[34,34],temperatureSource:paanuSource},
  {name:"Kuumavesiallas",kind:"leisure",temperature:[38,38],temperatureSource:paanuSource},
  {name:"Kylmävesirooppi",kind:"leisure",temperature:[6,8],temperatureSource:paanuSource}];
const tower=(id,url,checkedAt,digest,note,scopedNote)=>({
  sectionId:id,spaPhysical121:id,spaPhysical121Extra:true,url,checkedAt,digest,negativeProofThrough:validTo,
  amenities:{divingTower:false},amenityNotes:{divingTower:note},...(scopedNote&&{scopedNote}),
});
// AISTI current owner and exact regional completed visitor scope: one
// heated infinity pool + outdoor hot tubs, natural lake dip is separate.
// https://visitlahti.fi/en/matkailukohteet/aisti-sauna-spa-lehmonkarki-resort-asikkala/
// 2027-01-01T20:45:25.848Z a1e93441989e13fc709ac8b00bb45e0a9cc7937b9208732f9ab6b8dea8f78cfb
// Native completed manufacturer same exact 8 x 4 m installation and existing
// separately owned geometry, not an inferred adjacent-site negative.
// https://hmpools.fi/referenssi/lehmonkarki-resort/
// 2027-01-01T20:46:10.633Z 6a6ec21b0d5a6be55dcd2ad6d9f511116697e3c5efe693d8879cc81fc0dcce4d
// Paanu exact full current owner four bathing elements and independently
// installed entire Paanu wet area (separate from ordinary Härmän hall):
// https://www.laattapiste.fi/referenssit/paanu-relax-spa/
// 2027-01-01T20:45:30.092Z d522e7eedfdd9a6c4778f86705654792550a5b7ff48dc36e903e2a2d3af72ccf
// https://www.ecophon.com/fi/articles/inspiration/paanu-relax-spa/
// 2027-01-01T20:45:33.200Z 6ff8667e4bcda2661b28941c1d89d016554964ae1ce22b61d417bbfbb30fdeda
// https://harmankylpyla.fi/paanu/
// 2027-01-01T20:45:27.544Z e4a26270a5ec6c9656edc5280ff9dd0b425e86d0cb4e87ec70da88c72b2c5a1e
// The existing swimming-pool inventory correctly omits the dedicated
// foot-walking bath, so the exact contrasting temperatures stay guidance.
export const fiSpaTowers121ExtraReviews=[
  {section:"fi-aisti-sauna-spa",name:"AISTI Sauna & Spa",code:"016",environment:"mixed",
    address:"Lehmonkärjentie 180, 17320 Asikkala",website:aistiUrl,reservationOnly:true,
    entries:[tower("fi-aisti-sauna-spa",aistiUrl,"2027-01-01T20:45:22.119Z",
      "ff833786e9f07ae0d9151a3833420c66e211db9f152dcd15ea678fb7941cc0b0",
      "Aistin oma rakennettu spa-alue sisältää lämmitetyn infinity-altaan ja ulkoporealtaat. Siihen ei kuulu erillistä kiinteää hyppytornia tai hyppytasoa. Tämä ei koske Päijänteen luonnonvesiä tai muita lomakeskuksen palveluja eikä vahvista turvallista hyppäämistä tai veteenmenoa.")]},
  {facility:"fi-harman-kylpyla",section:"fi-paanu-relax-spa",name:"Paanu Relax Spa",code:"233",environment:"indoor",
    address:"Vaasantie 22, 62375 Ylihärmä",website:"https://harmankylpyla.fi/paanu/",
    entries:[tower("fi-paanu-relax-spa",paanuUrl,"2027-01-01T20:46:12.492Z",
      "a1561947858be720ef8a2cdee5414904e106953778e8f756d519b3763278d1f3",
      "Paanun erillisessä allastilassa on pore-, kuuma- ja kylmävesialtaat sekä jalkojen kuuma-kylmäkävelyallas. Tähän rajattuun osastoon ei kuulu erillistä kiinteää hyppytornia tai hyppytasoa. Tämä ei koske viereistä Härmän Kylpylän tavallista allasosastoa eikä vahvista turvallista hyppäämistä tai veteenmenoa.",
      "Paanun jalkojen kuuma-kylmäkävelyaltaassa kuuma osuus on toimijan mukaan 38 °C ja kylmä osuus 6–8 °C. Kyseessä on jalkakylpy, ei erillinen uintiallas.")]}
];
const byId=new Map(fiSpaTowers121ExtraReviews.map(r=>[r.section,r]));
export function withFiSpaTowers121Extra(review){
  const r=byId.get(review.section);
  if(!r)return review;
  if(r.facility!==review.facility||r.name!==review.name||r.code!==review.code||r.address!==review.address||
      r.environment!==review.environment||r.website!==review.website||Boolean(r.reservationOnly)!==Boolean(review.reservationOnly))
    throw new Error("Finnish scoped spa tower review identity mismatch: "+r.section);
  return {...review,entries:[...review.entries,...r.entries]};
}
export function recordFiSpaTowers121Extra(section,entry,checkedAt){
  const r=byId.get(section.id),pin=r?.entries[0];
  if(!pin||!isDeepStrictEqual(entry,pin)||section.name!==r.name||section.environment!==r.environment||
      section.address!==r.address||section.website!==r.website||Boolean(section.reservationOnly)!==Boolean(r.reservationOnly)||
      section.poolCount!==undefined||!Array.isArray(section.pools)||!(Date.parse(checkedAt)>=Date.parse(pin.checkedAt))||
      dateIn({checkedAt})>validTo)return false;
  const isAisti=r.section==="fi-aisti-sauna-spa";
  const scope=isAisti
    ? isDeepStrictEqual(section.pools,[aistiPrior])&&isDeepStrictEqual(section.sources.poolMeasurements,ref(aistiUrl,"2026-12-12T09:35:00.000Z"))||
      isDeepStrictEqual(section.pools,[{...aistiPrior,length:8,width:4}])&&isDeepStrictEqual(section.sources.poolMeasurements,ref(aistiBuilder,"2027-01-01T09:26:39.767Z"))
    : isDeepStrictEqual(section.pools,paanuRows)&&isDeepStrictEqual(section.sources.poolMeasurements,paanuSource)||
      section.pools.length===0&&section.sources.poolMeasurements===undefined;
  if(!scope)return false;
  let changed=false;
  if(section.amenities.divingTower===undefined||isDeepStrictEqual(section.amenities.divingTower,{available:null})){
    section.amenities.divingTower={available:false,source:ref(pin.url,pin.checkedAt),validTo,note:pin.amenityNotes.divingTower};changed=true;
  }
  if(pin.scopedNote&&Array.isArray(section.visit?.notes)&&Array.isArray(section.visit?.links)&&!section.visit.notes.includes(pin.scopedNote)){
    section.visit.notes.push(pin.scopedNote);
    if(!section.visit.links.some(l=>l.url===pin.url))section.visit.links.push({url:pin.url,title:"Paanun kuuma-kylmäjalkakylpy"});
    changed=true;
  }
  return changed;
}
