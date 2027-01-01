import {isDeepStrictEqual as same} from "node:util";

const id="no-saudahallen",website="https://saudahallen.no/",address="Skulegata 23, 4200 Sauda";
export const saudahallenOutdoorGeometryUrl="https://public.steelpool.se/projects/1/";
const operatorUrl="https://saudahallen.no/utebad-innebad/";
const at="2027-01-01T09:52:00.000Z",operatorProofAt="2027-01-01T09:52:00.000Z";
const digest="292b7afd8e4eb83011eabbc8a06403471481c0135fc95558dfa046f36626c936";
const originalSource={url:operatorUrl,checkedAt:"2026-12-12T12:31:55.712Z"};
const prior=[
  {name:"Innendørs svømmebasseng",kind:"lap",length:25},
  {name:"Plaskebasseng inne",kind:"leisure"},
  {name:"Opplæringsbasseng inne",kind:"teaching"},
  {name:"Helårsbasseng ute",kind:"leisure"},
];
const updated=[
  ...prior.slice(0,3),
  {...prior[3],length:14.5,width:8.5,depth:[1.2,1.2]},
  {name:"Barnebasseng ute (sesong)",kind:"leisure",length:14,width:3,depth:[0.2,0.4]},
  // The supplier gives a circular diameter, not a swimming length.
  {name:"Hoppebasseng ute (sesong)",kind:"diving",depth:[3.6,3.6]},
];
const note="Bassengleverandøren Steelpool dokumenterer de tre utebassengene, levert i 2015 og åpnet i 2016 ifølge Saudahallen: helårsbasseng 14,5 × 8,5 m, dybde 1,2 m; barnebasseng 14 × 3 m, dybde 0,2–0,4 m; rundt hoppebasseng, diameter 10,5 m, dybde 3,6 m. Operatøren oppgir at bare helårsbassenget er åpent ute om vinteren; resten av uteanlegget åpner mellom påsken og høstferien. Sjekk faktiske sesongdatoer og eventuell stenging.";
export const saudahallenOutdoorGeometryReview={
  sectionId:id,website,destination:["Saudahallen","Saudahallen","1135","Saudahallen",address,"indoor",false],
  url:saudahallenOutdoorGeometryUrl,checkedAt:at,digest,saudahallenOutdoorGeometry:true,
  // Current independent operator confirms physical identities and seasonal
  // access, not an instantaneous water measurement or new lap length.
  operator:{url:operatorUrl,checkedAt:operatorProofAt,digest:"3d1771571606c5af093aaf1d15344fc3adef58af77031971f91cf079f78a393d"},
  pools:[
    {name:updated[3].name,kind:"leisure",measuredLength:14.5,width:8.5,depth:[1.2,1.2],
      proof:"Typ av bassäng: Utomhus året-runt-bassäng Mått: 14,5 x 8,5 x 1,2 m"},
    {name:updated[4].name,kind:"leisure",measuredLength:14,width:3,depth:[0.2,0.4],
      proof:"Typ av bassäng: Utomhus barnbassäng Mått: 14 x 3,0 x 0,2 – 0,4 m"},
    {name:updated[5].name,kind:"diving",depth:[3.6,3.6],
      proof:"Typ av bassäng: Utomhus dykbassäng Mått: Ø 10,5 x 3,6 m"},
  ]
};
const geometry=p=>Object.fromEntries(Object.entries(p).filter(([k])=>["name","kind","length","width","depth","depthApproximate","depthMaximum","swimLength","quantity","restricted"].includes(k)));
// Preserve the independent holiday/visitor collector after the supplier's
// exact inventory enrichment; only our six-basin inventory is admitted.
export function isSaudahallenExpandedInventory(section){
  const source=section.sources?.poolMeasurements;
  if(source?.url!==saudahallenOutdoorGeometryUrl||!(Date.parse(source.checkedAt)>=Date.parse(at)))return false;
  const expected=updated.map(p=>structuredClone(p));
  Object.assign(expected[0],{temperature:29.6,temperatureSource:originalSource});
  Object.assign(expected[3],{temperature:[32,33],temperatureSource:originalSource});
  return same(section.pools,expected);
}
export function recordSaudahallenOutdoorGeometry(section,review,source,rechecked=false){
  if(section.id!==id||section.name!=="Saudahallen"||section.website!==website||section.address!==address||
    section.environment!=="indoor"||section.reservationOnly||section.poolCount!==undefined||
    source.url!==saudahallenOutdoorGeometryUrl||!(Date.parse(source.checkedAt)>=Date.parse(at))||
    !same(review,saudahallenOutdoorGeometryReview)||!Array.isArray(section.pools)||
    !Array.isArray(section.visit?.notes)||!Array.isArray(section.visit?.links))return false;
  const before=section.pools.map(geometry),observed=section.sources?.poolMeasurements;
  const incumbent=same(observed,originalSource)&&same(before,prior);
  const own=rechecked&&observed?.url===source.url&&Date.parse(observed.checkedAt)>=Date.parse(at)&&
    Date.parse(observed.checkedAt)<=Date.parse(source.checkedAt)&&same(before,updated);
  if(!incumbent&&!own)return false;
  // No transfer of the independent existing temperature or lane dates,
  // name changes, inventory count, opening hours or whole-facility access.
  if(incumbent){
    Object.assign(section.pools[3],structuredClone(updated[3]));
    section.pools.push(...structuredClone(updated.slice(4)));
  }
  section.sources.poolMeasurements=structuredClone(source);
  if(!section.visit.notes.includes(note))section.visit.notes.push(note);
  if(!section.visit.links.some(x=>x.url===source.url))section.visit.links.push({url:source.url,title:"Steelpool – utebassengenes mål"});
  if(!section.visit.links.some(x=>x.url===operatorUrl))section.visit.links.push({url:operatorUrl,title:"Saudahallen – utebad og sesong"});
  return true;
}
