import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const directory="https://laug.is/allar";
const leisure=name=>({name,kind:"leisure"}), numbered=(prefix,count)=>Array.from({length:count},(_,i)=>leisure(prefix+" "+(i+1)));
const kop="https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/kopavogslaug",sel="https://www.seltjarnarnes.is/is/ibuar/ithrottir-og-tomstundir/sundlaug";
export const capitalInventory161=[
 {sectionId:"is-sundlaug-kopavogs",website:kop,url:kop,checkedAt:"2027-01-02T14:17:55.713Z",verifiedAt:"2027-01-02T14:18:00Z",digest:"99e2471934dc6d8279b3f4710fd74f93729bb74294c5c2853673fef466f8e6b4",destination:["Kópavogslaug","","1000","Kópavogslaug","Borgarholtsbraut 17, 200 Kópavogi","mixed",false],location:[64.1106312,-21.9170393],fact:"https://laug.is/laug/sundlaug-kopavogs",
 independent:{url:"https://www.alfred.is/starf/sundlaugavordur-i-kopavogslaug-timabundid-starf",checkedAt:"2027-01-02T14:17:55.974Z",digest:"96f58e4f7e0c86391cb74f41a1bd0137106f08189c079a1f0577e8cdc71612f4",published:"2026-12-29"},
 prior:[["50 m útilaug","lap",50],["25 m innilaug","lap",25],["10 m innilaug","leisure",10]],additions:[leisure("Rennibrautarlaug"),leisure("Nuddpottur"),leisure("Buslupottur barna"),...numbered("Heitur pottur",5),leisure("Kaldur pottur")],
 note:"Kópavogsbær staðfestir fjórar sundlaugar, þar af sérstaka rennibrautarlaug, auk sjö heitra potta (einn nuddpottur og einn buslupottur barna) og eins kalds potts. Sömu sundlaugar og pottar koma fram í nýrri starfsauglýsingu sveitarfélagsins frá 29. desember 2026. Hiti einstakra potta og rennibrautarlaugar er ekki staðfestur."},
 {sectionId:"is-seltjarnarneslaug",website:"https://laug.is/laug/seltjarnarneslaug",url:sel,checkedAt:"2027-01-02T14:17:55.530Z",verifiedAt:"2027-01-02T14:18:00Z",digest:"f8dcc0115d1d3b3909e116c36fab69b8d1c4f5d9f2304fd3df512ed653e9c902",destination:["Seltjarnarneslaug","","1100","Seltjarnarneslaug","Suðurströnd 8, 170 Seltjarnarnes","outdoor",false],location:[64.15044,-21.9919346],fact:"https://laug.is/laug/seltjarnarneslaug",
 independent:{url:"https://www.seltjarnarnes.is/is/mannlif-nattura/hreyfing-og-utivist/sundlaugin",checkedAt:"2027-01-02T14:17:55.322Z",digest:"986ba13ff06b6a52ec1c4944fa4a7a44cb6d5fa7053d722a13a41f4da29477d9"},
 prior:[["25 m sundlaug","lap",25],["Barnalaug","leisure",null],["Barnavaðlaug","leisure",null]],additions:[leisure("Nuddpottur"),...numbered("Heitur pottur",3),...numbered("Kaldur pottur",2)],
 note:"Sveitarfélagið tilgreinir fjóra heita potta (einn nuddpott) með hitabili 38–44 °C samanlagt og tvo kalda potta með hitabili 4–8 °C samanlagt. Einstakir pottahitar eru ekki tilgreindir; númer hér greina aðeins á milli potta, ekki staðfesta staðsetningu eða hitastig."}
];
export const seltjarnarnesGym161={sectionId:"is-seltjarnarneslaug",verifiedAt:"2027-01-02T14:19:27Z",prior:{available:false,source:{url:sel,checkedAt:"2026-12-10T21:30:00.000Z"}},
 operator:{url:"https://www.worldclass.is/en/algengar-spurningar",checkedAt:"2027-01-02T14:19:26.295Z",digest:"26b304cfe216861a13ac7e077e4e72a8a1fed34885304e3ad82be0bc8f2f1831"},
 booking:{url:"https://www.lifepass.is/venues/world-class-seltjarnarnes-gym-and-pool",checkedAt:"2027-01-02T14:19:25.941Z",digest:"b11726bd1cab468bd6ea0ef42509f2bd10aa2a5e0bfb39332475922679610169"},
 guidance:"World Class rekur líkamsræktarstöð í beinum tengslum við sundlaugina á Suðurströnd 8. Dagspassi í ræktina með opnum hóptímum fæst hjá World Class, og aðgangur að sundlauginni fylgir World Class áskrift samkvæmt skilmálum. Almennur sundmiði einn veitir ekki sjálfkrafa aðgang að líkamsræktinni; kaup og skilmálar eru aðskilin."};
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s,r){const full=[...r.prior,...r.additions.map(p=>[p.name,p.kind,null])];return same(s.location,r.location)&&s.poolCount===undefined&&[r.fact,r.url,r.independent.url].includes(s.sources?.facts?.url)&&[r.prior,full].some(p=>same(shape(s),p));}
export function applyCapitalInventory161(market,f,s,entry,time){
 const r=capitalInventory161.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="is"||!r||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==directory||entry.facility.directory!==directory||!pin(s,r)||!pin(entry.section,r))return false;
 const source={url:r.url,checkedAt:r.checkedAt};
 if(s.sources.poolInventory&&!same(s.sources.poolInventory,source))return false;
 let changed=false;
 const g=seltjarnarnesGym161;
 if(s.id===g.sectionId&&at>=Date.parse(g.verifiedAt)&&same(s.amenities.gym,g.prior)&&same(entry.section.amenities.gym,g.prior)){
  s.amenities.gym={available:true,source:{url:g.operator.url,checkedAt:g.operator.checkedAt},validTo:"2027-06-30",guidance:g.guidance};changed=true;
 }
 if(s.id===g.sectionId&&at>=Date.parse(g.verifiedAt)&&same(s.amenities.gym,{available:true,source:{url:g.operator.url,checkedAt:g.operator.checkedAt},validTo:"2027-06-30",guidance:g.guidance})&&Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===g.booking.url)){s.visit.links.push({url:g.booking.url,title:"World Class Seltjarnarnes – dagspassi"});changed=true;}
 if(same(shape(s),r.prior)){s.pools.push(...structuredClone(r.additions));s.sources.poolInventory=source;changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 return changed;
}
