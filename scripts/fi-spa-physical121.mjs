import {isDeepStrictEqual} from "node:util";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
const oldTime="2026-12-12T09:45:00.000Z";
const ref=(url,checkedAt)=>({url,checkedAt});
const temp=(name,value,url,checkedAt)=>({name,temperature:[value,value],temperatureSource:ref(url,checkedAt)});
const leisure=(name,extra={})=>({name,kind:"leisure",...extra});
const regattaUrl="https://regattaspahotel.fi/spa-kylpyla/kylpylaosasto/";
const jarviUrl="https://www.jarvisydan.com/jarvikylpyla/";
const naantaliUrl="https://www.naantalispa.fi/kylpylan-altaat/";
const ikaUrl="https://ikaalinenspa.fi/aktiviteetit-elamykset/vesitropiikki";
const ikaOld="https://ikaalinenspa.fi/tapahtumat-keikat/sesongit/talviloma-kylpyla";
function entry(id,type,url,checkedAt,digest,extra={}){
  return {sectionId:id,spaPhysical121:type,url,checkedAt,digest,...extra};
}
function venue(section,name,code,environment,address,website,entries){
  return {section,name,code,environment,address,website,entries};
}
const regattaEntry=entry("fi-regatta-spa","regatta",regattaUrl,"2027-01-01T20:27:09.142Z",
  "1f11f117c340f08b485e0b42d156c9fe23c1459a439b7165db111514303a7dce");
// 143: current proprietor's whole 25 m / therapy basin and gallery
// https://www.regattaresorts.fi/regatta-spa, native 2027-01-02T06:05:48.110Z
// Current full operator basin list (121 receipt below) independently confirms
// the third cold basin. The 2017 completed installed supplier project photo
// https://www.rakennusfakta.fi/14/architectobjectfile/04/63/20/regattaspa_abl2.jpg
// native 06:05:07.825Z SHA22a6e531e5368d56a8043b1954c11d60d68a440d6663ce61d71c3b95c998954b,
// visually reviewed full main basin perimeter and low ceiling, plus current
// operator's therapy and cold-basin views and independently verified
// completed architect 121 receipt. No fixed dedicated diving tower in this
// exact bathing department; no claim about safe diving or the adjacent sea.
// Source project HTML native redirect was not followed or retained.
const regattaTowerEntry=entry("fi-regatta-spa","regattaTower","https://www.regattaresorts.fi/regatta-spa",
  "2027-01-02T06:05:48.110Z","0656dc7d6890a5d9010214ad16c084488887a4c01c8a809643f89287fb48d661",{
    amenities:{divingTower:false},negativeProofThrough:"2027-06-30",
    amenityNotes:{divingTower:"Regatta Span nykyiseen sisäallasosastoon (25 metrin uima-allas, terapia-allas ja kylmäallas) ei kuulu erillistä kiinteää hyppytornia tai hyppytasoa. Tieto koskee vain Merikadun kylpylää, ei ympäröivää merenrantaa; noudata kylpylän uinti- ja turvallisuusohjeita."}});
const jarviEntry=entry("fi-jarvisydamen-jarvikylpyla","jarvi",jarviUrl,"2027-01-01T20:28:11.362Z",
  "cdd49124e52918208f37cf72e102ccd0106c68502a56f2a51adaac3b73d37af1");
const kakolaEntry=entry("fi-kakola-spa","kakola","https://kakolaspa.fi/spa/","2027-01-01T20:35:17.404Z",
  "051e28ed5d26e77acc8d171dff34bf58479cdadce5a4913b5f8df9dc55eb8bdf");
const naantaliEntry=entry("fi-naantalin-kylpyla","naantali",naantaliUrl,"2027-01-01T20:36:13.955Z",
  "fcb1e9d0f1af5b7967919c250be048b097afe666acb2eba47ee24f02251636c1");
const ikaEntry=entry("fi-ikaalisten-kylpyla","ikaalinen",ikaUrl,"2027-01-01T20:36:42.425Z",
  "0d642dfe9d86b1cbe765d08679de673c9a97ccf529e8a209284c0315832fbd19");
const ikaPaddlingEntry=entry("fi-ikaalisten-kylpyla","ikaalinenPaddling","https://ikaalinenspa.fi/uinti-saunat/lapsiperheille",
  "2027-01-01T20:36:43.925Z","a774e2d3a7591e680f1d4e9bf948a742f4da2cf8bba573ec382b4703888aaa8e",{
    scopedNote:"Vesitropiikissa on kaksi erillistä erikokoista lastenallasta. Uusitun kahluualtaan syvyys on ylläpitäjän mukaan 25 cm. Muiden altaiden syvyyksiä ei ole tässä ilmoitettu; tarkista käyttötilanne kylpylästä."});
const xoEntry=entry("fi-xo-center-spa","xoTower","https://xocenter.fi/palvelut/spa/","2027-01-01T20:34:15.955Z",
  "4ad4fdf52071014c73e93fab25f3c04ff3f21b4d881c344c27d6a010f0f98ced",{
    amenities:{divingTower:false},negativeProofThrough:"2027-06-30",
    amenityNotes:{divingTower:"XO Centerin erillinen spa-osasto koostuu pore- ja kylmäaltaista sekä höyry- ja perinteisistä saunoista. Tähän rajattuun allasalueeseen ei kuulu erillistä kiinteää hyppytornia tai hyppytasoa. Tämä ei koske muita kohteita eikä vahvista turvallista hyppäämistä tai veteenmenoa."}});
// 145: current exact spa inventory, former rehabilitation pool has been converted.
// Direct operator current spa listing, and its 25 November 2026 explicit totals:
// https://hotellilahde.fi/missa-voi-yhdistaa-hotelliyon-ja-kylpylakaynnin-lappeenrannassa/
// native 2027-01-02T07:10:46.514Z SHA8f7e8a92627703317eb83086b1c081f6ec5e0b616df5d677f0282f06faeda889.
// Two whirlpools, two warm-water pools and original natural cold spring; no
// old rehabilitation pool geometry, foot baths as swim pools, or temperature claim.
// The direct owner URL already has an established visitor collection slot.
const lahdeEntry=entry("fi-hotelli-lahteen-kylpyla","lahde","https://hotellilahde.fi/kylpyla/",
  "2027-01-02T07:10:46.531Z","09ff5e7505b3007465e7cc28303e5bd14500c59c035256a90c19466b8895d1a8");
const regattaOld=[{name:"Pääallas",length:25,kind:"lap",temperature:27,temperatureSource:ref("https://api.lipas.fi/v1/sports-places/609408","2026-12-07T17:43:22.149Z")}];
const jarviOld=[temp("Kiertovesiallas",31,jarviUrl,oldTime),temp("Lastenallas",31,jarviUrl,oldTime)];
const naantaliOld=[temp("Ulkoallas",30,naantaliUrl,oldTime),temp("Roomalainen allas",35,naantaliUrl,oldTime),
  temp("Liikunta-allas",30,naantaliUrl,oldTime),temp("Terapia-allas",27,naantaliUrl,oldTime)];
const ikaOldRows=[temp("Suuri allas",32,ikaOld,oldTime),{...temp("Lastenallas",35,ikaOld,oldTime),quantity:2}];
const xoOld=[leisure("Poreallas"),leisure("Kylmäallas")];
const regattaNew=[...regattaOld,leisure("Terapia-allas",{
  temperature:[31,31],temperatureSource:ref(regattaUrl,regattaEntry.checkedAt)}),leisure("Kylmäallas",{
  temperature:[6,6],temperatureSource:ref(regattaUrl,regattaEntry.checkedAt)})];
const jarviNew=[{...jarviOld[0],depth:[1.3,1.3]},{...jarviOld[1],depth:[0.3,0.3]},
  leisure("Poreallas",{temperature:[31,31],temperatureSource:ref(jarviUrl,jarviEntry.checkedAt)}),
  leisure("Ulkoaltaat",{quantity:2})];
const kakolaNew=[leisure("Pääallas"),leisure("Suola-allas"),leisure("Kylmävesiallas"),leisure("Lämminvesiallas")];
const naantaliNew=[...naantaliOld,leisure("Poreallas",{temperature:[35,35],temperatureSource:ref(naantaliUrl,naantaliEntry.checkedAt)})];
const ikaNew=[...ikaOldRows,leisure("Poreallas",{quantity:2}),leisure("Ulkoallas")];
const lahdeNew=[leisure("Porealtaat",{quantity:2}),leisure("Lämminvesialtaat",{quantity:2}),leisure("Lähde – luonnonlähde")];
// Independent completed Regatta architecture and current Hanko destination:
// https://www.helinco.com/fi/yhteison-identiteetti/regatta-spa
// 2027-01-01T20:27:09.006Z ae5eb7469bd7b8cdd920c296c979708ca401da16df0941f54914f0652b54c2c0
// https://visithanko.fi/tuotesivu/regatta-spa/
// 2027-01-01T20:27:09.360Z 7cda1738f15a11ed81d94cf78891587d994d3235596eb5f73ed38bb11d17ecde;
// owner 31 C therapy and 6 C cold supersede old regional 32 C.
// Järvisydän current five basins; independent built project corroborates
// named groups, NOT its historic expanded count or layout.
// https://pa-la.fi/projektit/jarvikylpyla/
// 2027-01-01T20:28:11.517Z 7ce194b0c2c37cfeae79da7190a59c18a7e8ed097d3328c7c2e2067a4486ec59
// Kakola exact completed four basin installed water system and current owner:
// https://talotekniikka-lehti.fi/kakolan-kylpyla-on-lahes-energiaomavarainen/
// 2027-01-01T20:35:18.941Z 9ca71763b5072703c7c0e2235685a9727e01e278dcaff3ca5d57428591ef7918
// https://casambi.com/projects/kakola-spa/
// 2027-01-01T20:35:20.748Z 58b2ac047913c150b93ab47c4345527e04e7d3483d12bca76fddf1a5af45b0b7;
// no maximum temperature or integrated massage-based whirlpool inference.
// Naantali exact current five-basin independent language listing:
// https://www.naantalispa.fi/en/spa-pools/
// 2027-01-01T20:36:15.613Z a30ddd81c5997361bf800a6062786e258618c9a34c6a9f0ab2fe260948f5eac0.
// Ikaalinen physical groups only; earlier nominal temperatures and grouped
// two child basins preserved. Exact owner 25 cm paddling depth is note-only.
// XO whole dedicated spa independently confirmed by completed installed project:
// https://www.genelec.com/en/-/press/genelec-motivates-gym-members-at-finland-s-xo-center
// 2027-01-01T20:34:19.668Z d9c64e8f3e29e43774b6c99d9974523db455dcf6994fefc0fb58b81af8983c2c
// and earlier owner's exact two hot tubs, not a current quantity proof:
// https://xocenter.fi/uusi-seniorijasenyys-hyvinvointia-ja-rentoutumista/
// 2027-01-01T20:34:17.828Z 71d64cec3de090f6fa03dec64a3f9a17d483732a54baf8d188a05e5b007b537c
export const fiSpaPhysical121Reviews=[
  venue("fi-regatta-spa","Regatta Spa","078","indoor","Merikatu 2, 10900 Hanko","https://regattaspahotel.fi/spa-kylpyla/",[regattaEntry]),
  venue("fi-jarvisydamen-jarvikylpyla","Järvisydämen Järvikylpylä","681","mixed","Porosalmentie 313, 58900 Rantasalmi",
    "https://www.jarvisydan.com/jarvikylpyla-day-spa/",[jarviEntry]),
  venue("fi-kakola-spa","Kakola Spa","853","indoor","Graniittilinnankatu 2 F, 20100 Turku","https://kakolaspa.fi/info/",[kakolaEntry]),
  venue("fi-naantalin-kylpyla","Naantalin kylpylä","529","mixed","Matkailijantie 2, 21100 Naantali",naantaliUrl,[naantaliEntry]),
  venue("fi-ikaalisten-kylpyla","Ikaalisten kylpylä","143","mixed","Huvilatie 2, 39500 Ikaalinen","https://ikaalinenspa.fi/",[ikaEntry,ikaPaddlingEntry]),
  venue("fi-hotelli-lahteen-kylpyla","Hotelli Lähteen kylpylä","405","indoor","Ainonkatu 17, 53100 LAPPEENRANTA","https://hotellilahde.fi/kylpyla/",[lahdeEntry]),
  venue("fi-xo-center-spa","XO Center Spa","245","indoor","Keinukalliontie 2, 04220 Kerava","https://xocenter.fi/palvelut/spa/",[xoEntry]),
];
const reviewById=new Map(fiSpaPhysical121Reviews.map(r=>[r.section,r]));
export function withFiSpaPhysical121(review){
  const r=reviewById.get(review.section);
  if(!r)return review;
  if(r.name!==review.name||r.code!==review.code||r.address!==review.address||r.environment!==review.environment||
      r.website!==review.website||Boolean(review.reservationOnly))throw new Error("Finnish spa physical review identity mismatch: "+r.section);
  return {...review,entries:[...review.entries,...r.entries,...(r.section==="fi-regatta-spa"?[regattaTowerEntry]:[])]};
}
export const fiSpaPhysical121AdditionalReviews=fiSpaPhysical121Reviews.filter(r=>r.section==="fi-xo-center-spa");
const rules={
  regatta:{before:regattaOld,after:regattaNew},
  jarvi:{before:jarviOld,after:jarviNew,priorMeasurements:ref(jarviUrl,oldTime),newMeasurements:ref(jarviUrl,jarviEntry.checkedAt)},
  kakola:{before:[],after:kakolaNew},
  lahde:{before:[],after:lahdeNew},
  naantali:{before:naantaliOld,after:naantaliNew,priorMeasurements:ref(naantaliUrl,oldTime)},
  ikaalinen:{before:ikaOldRows,after:ikaNew,priorMeasurements:ref(ikaOld,oldTime)},
};
export function matchesRegattaPhysical121(section){
  return section.id==="fi-regatta-spa"&&isDeepStrictEqual(section.pools,regattaNew);
}
export function recordFiSpaPhysical121(section,e,checkedAt){
  const review=reviewById.get(section.id),pin=section.id==="fi-regatta-spa"&&e.spaPhysical121==="regattaTower"
    ?regattaTowerEntry:review?.entries.find(x=>x.spaPhysical121===e.spaPhysical121);
  if(!pin||!isDeepStrictEqual(e,pin)||section.name!==review.name||section.environment!==review.environment||
      section.address!==review.address||section.website!==review.website||Boolean(section.reservationOnly)||
      section.poolCount!==undefined||!Array.isArray(section.pools)||!(Date.parse(checkedAt)>=Date.parse(pin.checkedAt))||
      dateIn({checkedAt})>"2027-06-30")return false;
  const source=ref(pin.url,pin.checkedAt);
  if(e.spaPhysical121==="xoTower"||e.spaPhysical121==="regattaTower"){
    const expectedPools=e.spaPhysical121==="regattaTower"?regattaNew:xoOld;
    if(!isDeepStrictEqual(section.pools,expectedPools)||section.amenities?.divingTower!==undefined&&
        !isDeepStrictEqual(section.amenities.divingTower,{available:null}))return false;
    section.amenities.divingTower={available:false,source,validTo:pin.negativeProofThrough,note:pin.amenityNotes.divingTower};
    return true;
  }
  if(e.spaPhysical121==="ikaalinenPaddling"){
    if(!isDeepStrictEqual(section.pools,ikaOldRows)&&!isDeepStrictEqual(section.pools,ikaNew))return false;
    if(!isDeepStrictEqual(section.sources.poolMeasurements,ref(ikaOld,oldTime))||!Array.isArray(section.visit?.notes)||
        !Array.isArray(section.visit?.links)||section.visit.notes.includes(pin.scopedNote))return false;
    section.visit.notes.push(pin.scopedNote);
    if(!section.visit.links.some(l=>l.url===pin.url))section.visit.links.push({url:pin.url,title:"Vesitropiikin lastenaltaat"});
    return true;
  }
  const rule=rules[e.spaPhysical121];
  if(!rule||!isDeepStrictEqual(section.pools,rule.before)||!isDeepStrictEqual(section.sources.poolMeasurements,rule.priorMeasurements))return false;
  section.pools=structuredClone(rule.after);
  if(rule.newMeasurements)section.sources.poolMeasurements=structuredClone(rule.newMeasurements);
  return true;
}
