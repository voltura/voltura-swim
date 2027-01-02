import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const g="https://grelsby.ax/",x="https://www.saunax.ax/";
export const axFloat156=[
 {sectionId:"ax-grelsby-strand",website:g,destination:["Grelsby Strand – bastu och vildmarksbad","Grelsby Strand","060","Grelsby Strand – bastu och vildmarksbad","Stornäsvägen 40, 22410 Finström","mixed",true],location:[60.235505,19.970815],url:g,checkedAt:"2027-01-02T12:13:33.521Z",digest:"f98f7fa406509e2cc6b459834b32e5624f65154ad843dae67fe7724d6a49f5c0",verifiedAt:"2027-01-02T12:14:00Z",image:{url:g+"img/b_b0i0758-74ddee.webp",sha256:"e4f6ffe359579f1e18c882aa80fa665f7fadeaf18b9ea245d6a0b849352e9472",scope:"Whole floating sauna, hot tub and low dock"},guidance:"Grelsby Strand beskriver den flytande bastun och vildmarksbadet vid stranden. Operatörens bild visar hela den avgränsade bastu- och badplattformen med ett lågt däck, utan fast hopptorn. Uppgiften avser bastu och vildmarksbad, inte andra badplatser i sjön eller tillstånd att hoppa eller dyka."},
 {sectionId:"ax-saunax",website:x,destination:["Saunax – M/S Sauna Marin","Saunax","478","Saunax – M/S Sauna Marin","Östra hamnen, 22100 Mariehamn","mixed",true],location:[60.1030998,19.9455572],url:x+"bokningsvillkor",checkedAt:"2027-01-02T12:14:22.835Z",digest:"363f49777622bbcc4df09687eff8cd5f1ae4bfa98f97e93bdd9d8bcd6cd31445",note:"Operatörens bokningsvillkor förbjuder att hoppa från räcket och att dyka under bastuflotten. Följ besättningens säkerhetsanvisningar och kontrollera var bad är tillåtet; takterrassen är inte dokumenterad som ett särskilt hopptorn.",noteTitle:"Saunax bokningsvillkor och säkerhet"}
];
function pin(s,r){return s.poolCount===undefined&&s.sources?.facts?.url===r.website&&same(s.location,r.location)&&same(s.pools,[]);}
const unknown=a=>a===undefined||same(a,{available:null});
export function applyAxFloat156(market,f,s,entry,time){
 const r=axFloat156.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="ax"||!r||!Number.isFinite(at)||at<Date.parse(r.verifiedAt??r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+03:00")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.website||entry.facility.directory!==r.website||!pin(s,r)||!pin(entry.section,r))return false;
 let changed=false;
 if(r.guidance&&unknown(s.amenities.divingTower)&&unknown(entry.section.amenities.divingTower)){s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};changed=true;}
 if(r.note&&Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(r.note&&Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.url)){s.visit.links.push({title:r.noteTitle,url:r.url});changed=true;}
 return changed;
}
