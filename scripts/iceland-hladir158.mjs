import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const url="https://hladirsund.is/",website="https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-ad-hlodum";
export const hladir158={
 sectionId:"is-sundlaugin-hlodum",website,directory:"https://laug.is/allar",destination:["Sundlaugin Hlöðum","","3511","Sundlaugin Hlöðum","Hlöðum, 301 Akranesi (dreifbýli)","outdoor",false],url,
 checkedAt:"2027-01-02T12:54:57.172Z",verifiedAt:"2027-01-02T12:58:30Z",digest:"42c215c9e2c53a13adf02436215bb256f90d97cf1446f42642994fa2d720fe08",
 councilExpiry:{url:"https://www.hvalfjardarsveit.is/is/stjornsysla/fundargerdir-og-skyrslur/allar-fundargerdir/velferdar-og-fraedslunefnd/1611",checkedAt:"2027-01-02T12:58:02.994Z",digest:"d39d47b4a23a92522268d8d7a3cb2264a50d952d189a2c7449bc0ab69084343a"},
 councilDeferred:{url:"https://www.hvalfjardarsveit.is/is/stjornsysla/fundargerdir-og-skyrslur/allar-fundargerdir/sveitarstjorn/1628",checkedAt:"2027-01-02T12:58:03.094Z",digest:"6bb9c0687e141a02669652e1684e02367178974398044fb6462edd47ad71b972"},
 latest:{url:"https://www.hvalfjardarsveit.is/is/stjornsysla/fundargerdir-og-skyrslur/allar-fundargerdir/menningar-og-markadsnefnd/1629",checkedAt:"2027-01-02T12:58:28.085Z",digest:"e200a45ed6cd500df68060e4bbb2bb8c0626b64874151d64498dd9f6894c05f3"},
 note:"Rekstrarsamningur sundlaugarinnar að Hlöðum rann út 31. ágúst 2026. Í fundargerð sveitarstjórnar 26. nóvember 2026 var afgreiðslu bráðabirgðasamnings frestað; vinna við framtíðarfyrirkomulag stendur yfir samkvæmt fundargerð 1. desember. Fyrri rekstraraðili auglýsti ís og drykki við laugina sumarið 2026, en rekstur og veitingasala sumarið 2027 eru ekki staðfest. Hafið samband við Hvalfjarðarsveit fyrir heimsókn.",noteTitle:"Staða rekstrarsamnings sundlaugarinnar",
 photos:[{url:url+"images/pool-main.jpg",sha256:"997285d1e4959550501b05fe3c9b2f2d80375b62d34fa893a9e6744c288c5ac4",scope:"Lap pool perimeter, hot pots, sauna and far edge from near side"},{url:url+"images/pool-wide.jpg",sha256:"b09c7f60d42186cbf15024b1a328a0e1b79764fd7fca4403019d1d84f6a4f1f5",scope:"Opposite child basin with connected deck and full distant lap pool boundary"},{url:url+"images/obstacle.jpg",sha256:"321616472a2e64ee16f5888f474dded2bd4d9a776ec71ca98090469f6c160fb4",scope:"Different angle of complete fenced lap pool during inflatable obstacle events"}],
 fields:{divingTower:{available:false,guidance:"Fyrri rekstraraðili lýsir 16,67 m útilaug, vaðlaug, heitum pottum, köldu kari, sánu og búningsaðstöðu. Myndir frá sumarstarfseminni 2026 á vef fyrri rekstraraðila frá ólíkum sjónarhornum sýna afgirt laugarsvæðið og laugarkantana án fasts upphækkaðs stökkturns. Uppblásin þrautabraut er ekki stökkturn. Þetta staðfestir ekki leyfi til stökkva eða komandi sumaropnun."}}
};
const pin=s=>same(s.location,[64.4108583,-21.6091169])&&s.poolCount===undefined&&[website,"https://laug.is/laug/sundlaugin-hlodum"].includes(s.sources?.facts?.url)&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Sundlaug","lap",16.67],["Vaðlaug","leisure",null]]);
const unknown=a=>a===undefined||same(a,{available:null});
export function applyHladir158(market,f,s,entry,time){
 const r=hladir158,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 for(const [field,v] of Object.entries(r.fields))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:v.available,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:v.guidance};changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.title===r.noteTitle&&x.url===r.councilDeferred.url)){s.visit.links.push({title:r.noteTitle,url:r.councilDeferred.url});changed=true;}
 return changed;
}
