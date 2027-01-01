import { isDeepStrictEqual } from "node:util";

const hitraUrl="https://www.hitrahallen.com/svommehall/";
const romskogUrl="https://romskogspa.no/dagspa/";
// These are the current operator's named physical pools. The existing
// Hitra length 4 m identifies the long side of the same 3 × 4 m shallow
// pool, so 3 m is the other side. Existing temperature and lane sources
// are independent and are never restamped by these geometry observations.
export const hitraNamedGeometry121={
 sectionId:"no-hitrahallen-svommebasseng",website:hitraUrl,
 destination:["Hitrahallen svømmehall","Hitrahallen","5056","Hitrahallen svømmehall","Fv714 1350, 7240 Hitra","indoor",false],
 url:hitraUrl,checkedAt:"2027-01-01T20:39:28.592Z",digest:"76263537628a0d8c02f2c330f2c7ba2d4b7927576d17cde96253b6489583efed",
 geometryPriorSource:{url:hitraUrl,checkedAt:"2026-12-07T19:37:28.047Z"},
 geometryPrior:[
  {name:"16.6 m basseng",kind:"lap",length:16.6},
  {name:"4 m basseng",kind:"teaching",length:4},
  {name:"Terapibadet",kind:"teaching",length:10}
 ],
 pools:[
  {name:"16.6 m basseng",kind:"lap",measuredLength:16.6,width:10,depth:[0.85,3.45],
   proof:"Hovedbassenget – Perfekt for svømmetrening. Størrelse: 16,6 x 10 m | Dybde: 0,85–3,45 m | Temperatur: 28 °C"},
  {name:"4 m basseng",kind:"teaching",measuredLength:4,width:3,depth:[0.45,0.45],
   proof:"Plaskebasseng – For de aller minste. Trygg lek og vannopplæring. Størrelse: 3 x 4 m | Dybde: 45 cm | Temperatur: 32 °C"},
  {name:"Terapibadet",kind:"teaching",measuredLength:10,width:8,depth:[0.85,1.45],
   proof:"Terapibadet – For deg som ønsker varmt vann og bevegelsestrening. Handicaprampe gir enkel tilgang. Størrelse: 10 x 8 m | Dybde: 0,85–1,45 m | Temperatur: 32 °C"}
 ]
};

// Only the three explicitly singular, distinct physical bodies are
// listed. Other indoor warm/cold tubs are described in the plural but
// the operator does not identify their individual number or geometry.
const indoor="Inne har vi svømmebasseng, badstuer, varmekulper og kaldkulper.";
const outdoor="Ute har vi jacuzzi og en varmkulp, og på vintertid er det muligheter for å isbade.";
const partial=[{name:"Innendørs svømmebasseng",kind:"leisure"},{name:"Utendørs jacuzzi",kind:"leisure"},{name:"Utendørs varmkulp",kind:"leisure"}];
const note="Spaet oppgir også varmekulper og kaldkulper inne. Antallet er ikke oppgitt; listen over de særskilt navngitte bassengene ute og inne er derfor ikke en fullstendig opptelling.";
export const romskogNamedPartial121={
 sectionId:"no-romskog-spa",website:romskogUrl,
 destination:["Rømskog Spa","Rømskog Hotell Spa & Resort","3226","Rømskog Spa","Eikestadveien 95, 1950 Rømskog","mixed",true],
 url:romskogUrl,checkedAt:"2027-01-01T20:39:28.706Z",digest:"0706539ea0d528941e776d98b611692e94378ac8dee1d78c681e902774a52fff",
 romskogPartialInventory121:true,inventory:[],note,
 pools:partial.map((p,i)=>({...p,add:true,proof:i===0?indoor:outdoor}))
};
export function recordRomskogNamedPartial121(section,review,source,rechecked=false){
 if(!isDeepStrictEqual(review,romskogNamedPartial121)||section.id!==review.sectionId||section.name!==review.destination[3]||
   section.website!==romskogUrl||section.address!==review.destination[4]||section.environment!=="mixed"||
   section.reservationOnly!==true||section.poolCount!==undefined||source.url!==romskogUrl||
   !(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt)))return false;
 const current=section.sources.poolMeasurements;
 const blank=section.pools.length===0&&current===undefined;
 const same=rechecked&&isDeepStrictEqual(section.pools,partial)&&current?.url===romskogUrl&&
   Date.parse(current.checkedAt)>=Date.parse(review.checkedAt)&&Date.parse(current.checkedAt)<=Date.parse(source.checkedAt);
 if(!blank&&!same)return false;
 if(blank)section.pools=structuredClone(partial);
 section.sources.poolMeasurements=source;
 section.visit??={notes:[],links:[]};
 if(!section.visit.notes.includes(note))section.visit.notes.push(note);
 if(!section.visit.links.some(x=>x.url===romskogUrl))section.visit.links.push({title:"Spaets navngitte bassenger og kulper",url:romskogUrl});
 return true;
}
