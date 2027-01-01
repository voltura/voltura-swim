import {isDeepStrictEqual} from "node:util";

// The named physical bodies are not geometry measurements. Existing
// ordinary day products confirm the same spa; only an empty prior inventory
// receives these bodies. Do not assign temperature, dimensions or operation.
const farrisUrl="https://farrisbad.no/bassenger-bad",sonUrl="https://sonspa.no/pakker/spainngang";
const r0={
 sectionId:"no-farris-bad",website:"https://farrisbad.no/en/day-packages",
 destination:["Farris Bad Spa","Farris Bad","3909","Farris Bad Spa","Fritzøe Brygge 2, 3264 Larvik","indoor",true],
 url:farrisUrl,checkedAt:"2027-01-01T22:32:20.057Z",digest:"c56679d9b010882a600aa7bf551f4ae260a0a586d93b6cc2f39b66e3c691e70c",
 note:"Spaet navngir et stort innendørs svømmebasseng, kaldkulp i mineralspa og tre separate boblebad: på spa-øya, utendørs og inne ved det store bassenget. Havsbadet er et naturlig sjøbad og ikke regnet som et konstruert basseng. Mål og vanntemperaturer er ikke oppgitt.",
 list:[
  ["Innendørs svømmebasseng","Midt i spa er vårt store basseng med utsikt mot havet."],
  ["Kaldkulp","Kaldkulpen vår finner du inne i mineralspa."],
  ["Boblebad","Våre tre boblebad finner du på spa-øya, utendørs og inne ved det store bassenget."],
  ["Utendørs boblebad","Våre tre boblebad finner du på spa-øya, utendørs og inne ved det store bassenget."],
  ["Innendørs boblebad","Våre tre boblebad finner du på spa-øya, utendørs og inne ved det store bassenget."]
 ]
};
const r1={
 sectionId:"no-son-spa",website:"https://sonspa.no/en/spa-and-fitness/day-spa",
 destination:["Son Spa","Son Spa","3216","Son Spa","Hollandveien 30, 1555 Son","mixed",true],
 url:sonUrl,checkedAt:"2027-01-01T22:32:43.986Z",from:"2027-01-01T22:32:50.840Z",digest:"d20e481d1aacd86d6d8ba1741dd4618b342e15bae9a8eb287b9ec7fa07e6dc86",
 supplementalOwner:{url:"https://sonspa.no/en/spa-and-fitness",checkedAt:"2027-01-01T22:32:50.840Z",digest:"fd4f5f10c9d2323fc648840749cb52268946baabac69c5520d846152b8091b30"},
 note:"Spaet oppgir ett navngitt svømmebasseng i første etasje og i tillegg boblebad, jacuzzi og hot tub. I spaoversikten beskriver operatøren også utendørs boblebad og vedfyrte hot tubs ved vannkanten. Antall og eventuell overlapping mellom disse er ikke entydig oppgitt; listen er derfor ikke en fullstendig opptelling. Kald bøttedusj, fotbad og naturlig sjøbad er ikke regnet som basseng.",
 list:[["Svømmebasseng","I første etasje finner du boblebad, hot tub, basseng og avslapningssenger"]]
};
export const norwegianSpaInventory126= [r0,r1].map(({list,...r})=>({...r,norwegianSpaInventory126:true,inventory:[],pools:list.map(([name,proof])=>({name,kind:"leisure",add:true,proof}))}));
export function recordNorwegianSpaInventory126(section,review,source,rechecked=false){
 const r=norwegianSpaInventory126.find(r=>r.sectionId===section.id);
 if(!r||!isDeepStrictEqual(review,r)||section.name!==r.destination[3]||section.address!==r.destination[4]||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||section.website!==r.website||
   section.poolCount!==undefined||source.url!==r.url||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt)))return false;
 const layout=r.pools.map(({name,kind})=>({name,kind})),current=section.sources.poolMeasurements;
 const blank=section.pools.length===0&&current===undefined,same=rechecked&&isDeepStrictEqual(section.pools,layout)&&current?.url===r.url&&Date.parse(current.checkedAt)>=Date.parse(r.checkedAt)&&Date.parse(current.checkedAt)<=Date.parse(source.checkedAt);
 if(!blank&&!same)return false;
 if(blank)section.pools=structuredClone(layout);
 // Son's visitor text combines two source observations. A later single
 // article does not renew the combined visitor note or its other receipt.
 section.sources.poolMeasurements=source;
 section.visit??={notes:[],links:[]};if(!section.visit.notes.includes(r.note))section.visit.notes.push(r.note);
 for(const l of [{title:"Spaets navngitte bassenger",url:r.url},...(r.supplementalOwner?[{title:"Spaets separate bad og hot tubs",url:r.supplementalOwner.url}]:[])])if(!section.visit.links.some(x=>x.url===l.url))section.visit.links.push(l);
 return true;
}
