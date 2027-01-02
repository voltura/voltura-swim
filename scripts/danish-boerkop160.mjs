import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const directory="https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/",website=directory+"boerkop-svoemmehal/",url="https://www.destinationtrekantomraadet.dk/destination-trekantomraadet/planlaeg-din-tur/boerkop-svoemmehal-gdk1077835";
const checkedAt="2027-01-02T13:47:45Z",verifiedAt="2027-01-02T13:48:00Z";
export const boerkop160={sectionId:"dk-boerkop-svoemmehal",website,directory,url,checkedAt,verifiedAt,digest:"42ef6c1391e776bc2904ba142bd23a410b0e1146a92628a8ac1575251c13d55d",destination:["Børkop Svømmehal","Vejle Kommune","630","Børkop Svømmehal","Skolebakken 1, 7080 Børkop","indoor",false],
 operator:{url:website,checkedAt:"2027-01-02T13:47:50.873Z",digest:"9a19f778c09337b09d2eff1ec0686eb68f6c0fe2a799d952b151eb68ff8dff45",updated:"2026-11-06"},
 club:{url:"https://vejlesvommeklub.dk/team/821",checkedAt:"2027-01-02T13:47:50.649Z",digest:"0227a514d21e80313e01ba80b6fd98644df77ef92300c48229db61f531ae631a",period:"03.09.2026–08.04.2027",scope:"BØ Varmtvandsbassin, approx. 32°C and 90 cm depth"},
 photos:[{sha256:"08a43afa3d4f09aa188627c49a4cfbd4bfc3efdf4b62d41406c472e1b4f073e1",scope:"Main deep end with both flexible springboards and slide; no fixed diving platform."},{sha256:"c74003b8f9304f3186caf9df06d4fd1d9cf382b2d4696c25290a768dbc5483b2",scope:"Opposite view from springboard showing entire main pool and both long edges."},{sha256:"22e3d412e7fc55636d12fc84157c0f3aa5964f1203bf7114cdd0b2657cef29ea",scope:"Separate warm-water basin with curved water jets."}],
 guidance:"Kommunen bekræfter vipper, og VisitVejles kommunalt krediterede fotos viser begge fleksible udspringsvipper i den dybe ende, hele banebassinet set fra vippeenden og de modstående bassinkanter. Der ses intet fast udspringstårn. Oplysningen gælder den faste installation, ikke dagens drift eller tilladelse til udspring.",
 note:"VisitVejle beskriver et selvstændigt børnebassin og et varmtvandsbassin ud over 25-meterbassinet. Varmtvandsbassinet angives til 32 °C; Vejle Svømmeklubs særskilt tilmeldte tumlingehold til 8. april 2027 bekræfter ca. 32 °C og 90 cm dybde på holdet. Øvrige mål og børnebassinets temperatur er ikke bekræftet."
};
const main=[["25 m bassin","lap",25]],additions=[{name:"Børnebassin",kind:"leisure"},{name:"Varmtvandsbassin",kind:"teaching",temperature:[32,32],temperatureSource:{url,checkedAt}}],full=[...main,...additions.map(p=>[p.name,p.kind,null])];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s,seed){return same(s.location,[55.6414895,9.6436778])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(seed&&same(shape(s),[])||[main,full].some(p=>same(shape(s),p)));}
const unknown=a=>a===undefined||same(a,{available:null});
export function applyBoerkop160(market,f,s,entry,time){
 const r=boerkop160,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==directory||entry.facility.directory!==directory||!pin(s,false)||!pin(entry.section,true))return false;
 let changed=false;
 if(same(shape(s),main)&&(!s.sources.poolInventory||same(s.sources.poolInventory,{url:r.url,checkedAt:r.checkedAt}))){s.pools.push(...structuredClone(additions));s.sources.poolInventory={url:r.url,checkedAt:r.checkedAt};changed=true;}
 if(unknown(s.amenities.divingTower)&&unknown(entry.section.amenities.divingTower)){s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.url&&x.title==="Børnebassin og varmtvandsbassin")){s.visit.links.push({url:r.url,title:"Børnebassin og varmtvandsbassin"});changed=true;}
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.club.url)){s.visit.links.push({url:r.club.url,title:"Vandtemperatur ved tumlingesvømning"});changed=true;}
 return changed;
}
