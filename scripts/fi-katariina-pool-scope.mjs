import {isDeepStrictEqual} from "node:util";
import {dateIn} from "./finnish-pool-hours-shared.mjs";

const indoor="fi-kotkan-uimala-katariina",outdoor="fi-katariinan-maauimala";
const website="https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/";
const indoorEntry={sectionId:indoor,url:"https://www.suomi.fi/palvelut/palvelupiste/kotkan-uimala-katariina-kotkan-kaupunki/58c6ced4-76aa-4d78-b8a2-9bd44e2807bb",
  checkedAt:"2027-01-01T16:38:46.084Z",digest:"08e52ee4a6ea5561690c9160d255f3aed9fff25ff228c5915d6b46aaae79818e",katariinaPoolScope:true};
const outdoorEntry={sectionId:outdoor,url:"https://hyvinvointia.kymenhva.fi/palveluhakemisto/uimahallit/",
  checkedAt:"2027-01-01T16:38:46.018Z",digest:"15e3d2ec93c2b9e34d4fce7aa824e6aef07274263ce37934b29fc5bccaca66d0",katariinaPoolScope:true};
// Active LIPAS505859 typed physical pool record, updated 16 Dec 2026:
// main 25 and therapy 12 inside; teaching10 and children5 likewise inside,
// but the municipal names do not map those two dimensions unambiguously.
// Fitness50 and childrens10 both explicitly outdoor-pool?=true.
// Exact review 2027-01-01T16:48:07.771Z, typed public projection
// SHA256 8df0aa26d6bb6a613b78f7697ae104bef5d67dcfed627ac6a16b73efca61db0c.
// Independent exact outdoor LIPAS98186 two pools checked at16:48:07.796Z,
// projection d6292ee7e07c7c7a8a68a4aac810e33bd4c695941e729e8294bbb5ac758ff56a.
// The municipal service record updated Dec16 2026 explicitly assigns
// nominal 27°C to named main/therapy, 29°C to the two named child basins.
const measured={url:"https://api.lipas.fi/v2/sports-sites/505859",checkedAt:"2027-01-01T16:48:07.771Z"};
const legacy={url:"https://api.lipas.fi/v1/sports-places/505859",checkedAt:"2026-12-07T17:43:22.149Z"};
const oldOwner={url:website,checkedAt:"2026-12-12T12:25:00.000Z"};
const oldIndoor=[
  {name:"Pääallas",length:50,kind:"lap"},
  {name:"Allas 2",length:25,kind:"lap",temperature:27,temperatureSource:legacy},
  {name:"Allas 3",length:12,temperature:27,temperatureSource:legacy},
  {name:"Allas 4",length:10,temperature:28,temperatureSource:legacy},
  {name:"Allas 5",length:10,temperature:27,temperatureSource:legacy}
];
const seedIndoor=[
  {name:"Pääallas",length:25,kind:"lap",temperature:27,temperatureSource:oldOwner},
  {name:"Terapia-allas",temperature:27,temperatureSource:oldOwner},
  {name:"Lasten allas",temperature:29,temperatureSource:oldOwner},
  {name:"Pienten lasten allas",temperature:29,temperatureSource:oldOwner}
];
const oldOutdoor=[{name:"Pääallas",length:50,kind:"lap"}];
const printed={url:indoorEntry.url,checkedAt:indoorEntry.checkedAt};
const correctedIndoor=[
  {name:"Pääallas",length:25,kind:"lap",temperature:27,temperatureSource:printed},
  {name:"Terapia-allas",length:12,temperature:27,temperatureSource:printed},
  {name:"Lasten allas",temperature:29,temperatureSource:printed},
  {name:"Pienten lasten allas",temperature:29,temperatureSource:printed}
];

export function withKatariinaPoolScope(review){
  const e=review.section===indoor?indoorEntry:review.section===outdoor?outdoorEntry:null;
  return e?{...review,entries:[...review.entries,e]}:review;
}

export function recordKatariinaPoolScope(section,entry,checkedAt){
  const expected=section.id===indoor?indoorEntry:section.id===outdoor?outdoorEntry:null;
  if(!expected||!isDeepStrictEqual(entry,expected)||section.website!==website||
     section.name!==(section.id===indoor?"Kotkan uimala Katariina":"Katariinan maauimala")||
     section.address!=="Puistotie 9-11, 48100 KOTKA"||
     section.environment!==(section.id===indoor?"indoor":"outdoor")||
     section.reservationOnly||section.poolCount!==undefined||section.sources.poolMeasurements||
     !(Date.parse(checkedAt)>=Date.parse(measured.checkedAt))||dateIn({checkedAt})>"2027-06-30")return false;
  let note;
  if(section.id===indoor){
    if(isDeepStrictEqual(section.pools,oldIndoor)){
      // Exact former merged layout has included the outdoor 50m pool and
      // outdoor child basin in the indoor section. Replace only this pinned
      // layout and preserve exact attributable lengths and temperatures.
      section.pools=structuredClone(correctedIndoor);
    }else if(isDeepStrictEqual(section.pools,seedIndoor)){
      // The correct named static layout already owns independent temperature
      // proofs. Do not redate those; fill just the proven therapy length.
      section.pools[1].length=12;
    }else return false;
    note="Sisäaltaat ovat 25 metrin uima-allas, 12 metrin terapia-allas ja kaksi lastenallasta. LIPASin sisäaltaiden opetus- ja lastenallas on rekisterissä 10 ja 5 metriä, mutta mittoja ei ole yksiselitteisesti kohdistettu kaupungin käyttämiin kahteen lastenaltaan nimeen. Ulkoalueen 50 metrin allas ja ulkolastenallas eivät kuulu sisäaltaisiin.";
  }else{
    if(!isDeepStrictEqual(section.pools,oldOutdoor))return false;
    section.pools=[...section.pools,{name:"Lastenallas",length:10,kind:"leisure"}];
    note="Maauimalan 50 metrin uima-altaan lisäksi ulkoalueella on erillinen 10 metrin lastenallas. Tieto ei vahvista tulevaa kesäaukioloa tai veden lämpötilaa.";
  }
  section.sources.poolMeasurements=structuredClone(measured);
  if(Array.isArray(section.visit?.notes)&&!section.visit.notes.includes(note))section.visit.notes.push(note);
  if(Array.isArray(section.visit?.links)&&!section.visit.links.some(l=>l.url===entry.url))
    section.visit.links.push({title:"Kunnan allastiedot",url:entry.url});
  return true;
}
