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
const arcticUrl="https://invisibleforestlodge.com/invisible-spa";
const arcticPools=[{name:"Blue Lagoon -lämmin ulkoallas",kind:"leisure"},{name:"Ulkoporeammeet",kind:"leisure",quantity:4}];
const arcticSource=ref(arcticUrl,"2027-01-01T12:43:48.574Z");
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
      "Paanun jalkojen kuuma-kylmäkävelyaltaassa kuuma osuus on toimijan mukaan 38 °C ja kylmä osuus 6–8 °C. Kyseessä on jalkakylpy, ei erillinen uintiallas.")]},
  // 146: exact current complete public wet scope, same four independently
  // reviewed hot tubs and singular new roofed outdoor Blue Lagoon. Current
  // https://invisibleforestlodge.com/blue-lagoon native 2027-01-02T07:29:14.344Z
  // SHA9680c9122893126e7cbff81f838a4405a05d07750c2ae1c4839cf2379a9468d7.
  // Current owner gallery shows entire main pool and surrounding low canopy
  // at both ends (ordinary public image reads, no retained image):
  // /img/blue-lagoon-winter-pool.webp, 07:29:14.933Z SHAa9784f101852f677fefa66ec72704bd50ada09f7d77f8486417b875a3a329f8a;
  // /img/blue-lagoon-winter-couple.webp, 07:29:14.979Z SHAd969eb912c478acddca2a519d7afccadf7e635c5d5598a9e812cd7ea449bcbb2.
  // Independent actual original public spa hot tubs, not private cabins:
  // https://capturetheatlas.com/invisible-forest-lodge-review/ (March 2025 firsthand)
  // 07:31:24.256Z SHAbe4a71f90657ca35f79f43a495bdfa64cf2642188d6e0aa1c5a3e3b9a58de1e9;
  // https://scanmagazine.co.uk/invisible-forest-lodge-spa-a-lodge-to-remember-in-arctic-finland/
  // 07:29:14.823Z SHA99880fb70dfc14659df5bf5983e126a229405581aebb0faf9edb2401ea58afb8.
  {section:"fi-arctic-forest-spa-rovaniemi",name:"Arctic Forest Spa",code:"698",environment:"mixed",reservationOnly:true,
    address:"Ketavaarantie 21, 96900 Rovaniemi",website:"https://invisibleforestlodge.com/fi/kylpyla",
    entries:[tower("fi-arctic-forest-spa-rovaniemi",arcticUrl,"2027-01-02T07:29:14.631Z",
      "b8e9be0411115be320d3ed5699de0a20fb9562023e2ca7cf0c2cc1a11814dc67",
      "Arctic Forest Span nykyinen yhteinen kylpyläalue sisältää katetun Blue Lagoon -ulkoaltaan ja neljä ulkoporeammetta. Tälle rajatulle allasalueelle ei kuulu erillistä kiinteää hyppytornia tai hyppytasoa. Tieto ei koske majoitusten yksityisiä altaita tai muita alueita eikä vahvista hyppäämisen sallittavuutta tai turvallisuutta.")]}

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
  const isArctic=r.section==="fi-arctic-forest-spa-rovaniemi";
  const scope=isArctic
    ? isDeepStrictEqual(section.pools,arcticPools)&&isDeepStrictEqual(section.sources.poolMeasurements,arcticSource)
    : isAisti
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
