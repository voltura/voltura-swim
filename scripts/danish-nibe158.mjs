import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.aalborg.dk/mit-liv/fritid-og-oplevelser/sport-og-idraet/svoemmehaller-med-offentlig-aabningstid/",news="https://nibeavis.dk/",url=news+"lokalt/nibe/5408-lang-rejse-forud-for-indvielse-af-nibe-svommebad",media=news+"images/Artikel-fotos/2019/";
export const nibe158={
 sectionId:"dk-nibe-svoemmebad",website,directory:website,destination:["Nibe Svømmebad","Aalborg Kommune","851","Nibe Svømmebad","Skovbrynet 33, 9240 Nibe","indoor",false],url,
 checkedAt:"2027-01-02T13:03:39.203Z",verifiedAt:"2027-01-02T13:05:45Z",digest:"93e561963ad02e634dc6af9a6c94686acbd50bc9b4d9904f794418834b3aca4f",
 owner:{url:website,checkedAt:"2027-01-02T13:03:39.146Z",digest:"3068d9bd5fb4fc4320f03367917785e28989fa42e921d984f21cf21e8b14871a"},
 renovation:{url:news+"lokalt/nibe/5389-realitet-nu-abner-nibe-svommebad",checkedAt:"2027-01-02T13:03:39.235Z",digest:"3b349cad6af829ca78a1e8a2647936b3d3c9185d51f18492243c8a0eeb81faad",proof:"On-site operations manager confirms main and new children's pools at completed renovation"},
 clubMirror:{url:"https://www.localgymsandfitness.com/DK/Nibe/494797210661681/Nibe-Sv%C3%B8mmeklub",checkedAt:"2027-01-02T13:05:38.118Z",digest:"43ad39dd5220c0ea534636e2896f320aa3a600a4a7d5c19fa2586157b16784b6",proof:"Historical club notices dated May 5 and May 18, 2026 corroborate springboards and distinct children's pool; old club page discontinued June 30"},
 photos:[{url:media+"15/w.Nibe-Svmmebad_brnebassin_6429.jpg",sha256:"cade752ab6dff66b28abb1d447cfce98a2ddab90a6f60479786278e32d1a0de1",scope:"Completed shallow child basin beside lap pool"},{url:media+"15/w.Nibe-Svmmebad_Panorama_6427.jpg",sha256:"11352b382e395a6ffd1de7405db932bfbba17557634aeb8b1d9d8a6dca9941ad",scope:"Complete main basin footprint, full springboard supports and ordinary pool deck"},{url:media+"16/w_MG_0658_1.jpg",sha256:"21f8aa3eeccf336bea9b1955417524151132b459431c9443e09c5d7d9d3afc5a",scope:"Opening-day close-up clearly shows two flexible boards with wheel/fulcrum mounts"}],
 child:{name:"Børnebassin",kind:"leisure"},
 guidance:"Ved genåbningen i april 2019 beskrev kommunens driftsansvarlige og rådmand ét stort bassin og ét nyt lille børnebassin. Fotos af det færdige anlæg viser to springbrætter med fleksible planker, ikke et fast udspringstårn. Svømmeklubbens opslag fra 5. maj 2026 i et offentligt arkiv af klubbens daværende side omtaler fortsat vipperne. Det er ikke en bekræftelse af aktuelle springregler eller tilgængelighed.",
 note:"Nibe Svømmebads særskilte børnebassin blev indviet ved renoveringen i april 2019, og svømmeklubbens opslag fra maj 2026 omtaler det fortsat. Børnebassinets mål og vandtemperatur er ikke bekræftet. Spørg operatøren om de aktuelle forhold."
};
const poolShape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
const main=[["25 m bassin","lap",25]],full=[...main,["Børnebassin","leisure",null]];
const pin=s=>same(s.location,[56.9864767,9.6551156])&&s.poolCount===undefined&&s.sources?.facts?.url===website;
const unknown=a=>a===undefined||same(a,{available:null});
export function applyNibe158(market,f,s,entry,time){
 const r=nibe158,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||![[],main,full].some(p=>same(poolShape(entry.section),p))||![main,full].some(p=>same(poolShape(s),p)))return false;
 let changed=false;
 if(same(poolShape(s),main)&&(!s.sources.poolInventory||same(s.sources.poolInventory,{url:r.url,checkedAt:r.checkedAt}))){s.pools.push(structuredClone(r.child));s.sources.poolInventory={url:r.url,checkedAt:r.checkedAt};changed=true;}
 if(unknown(s.amenities.divingTower)&&unknown(entry.section.amenities.divingTower)){s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.url&&x.title==="Børnebassin ved genåbningen i 2019")){s.visit.links.push({url:r.url,title:"Børnebassin ved genåbningen i 2019"});changed=true;}
 return changed;
}
