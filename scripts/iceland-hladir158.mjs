import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const url="https://hladirsund.is/",website="https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-ad-hlodum";
export const hladir158={
 sectionId:"is-sundlaugin-hlodum",website,directory:"https://laug.is/allar",destination:["Sundlaugin Hlöðum","","3511","Sundlaugin Hlöðum","Hlöðum, 301 Akranesi (dreifbýli)","outdoor",false],url,
 checkedAt:"2027-01-02T12:54:57.172Z",verifiedAt:"2027-01-02T12:55:30Z",digest:"42c215c9e2c53a13adf02436215bb256f90d97cf1446f42642994fa2d720fe08",
 terms:{url:url+"skilmalar",checkedAt:"2027-01-02T12:54:39.243Z",digest:"a4d4ac366cd013c1a2c90ccd94eed907396dac103ffab36caf4558059b62a16d",proof:"On-site sales and pool reception payment"},
 photos:[{url:url+"images/pool-main.jpg",sha256:"997285d1e4959550501b05fe3c9b2f2d80375b62d34fa893a9e6744c288c5ac4",scope:"Lap pool perimeter, hot pots, sauna and far edge from near side"},{url:url+"images/pool-wide.jpg",sha256:"b09c7f60d42186cbf15024b1a328a0e1b79764fd7fca4403019d1d84f6a4f1f5",scope:"Opposite child basin with connected deck and full distant lap pool boundary"},{url:url+"images/obstacle.jpg",sha256:"321616472a2e64ee16f5888f474dded2bd4d9a776ec71ca98090469f6c160fb4",scope:"Different angle of complete fenced lap pool during inflatable obstacle events"}],
 fields:{cafe:{available:true,guidance:"Rekstraraðili sundlaugarinnar að Hlöðum býður ís og drykki við laugina; gestir mega njóta þeirra í heitum pottum og vaðlaug og gera reikninginn upp þegar þeir koma úr sundi. Þetta er árstíðabundin veitingasala við útilaugina, ekki staðfestur veitingastaður eða heit matarsala. Opnun laugarinnar og veitingasölunnar sumarið 2027 er ekki staðfest."},divingTower:{available:false,guidance:"Rekstraraðili lýsir 16,67 m útilaug, vaðlaug, heitum pottum, köldu kari, sánu og búningsaðstöðu. Myndir rekstraraðila frá ólíkum sjónarhornum sýna afgirt laugarsvæðið og laugarkantana án fasts upphækkaðs stökkturns. Uppblásin þrautabraut er ekki stökkturn. Þetta staðfestir ekki leyfi til stökkva eða komandi sumaropnun."}}
};
const pin=s=>same(s.location,[64.4108583,-21.6091169])&&s.poolCount===undefined&&[website,"https://laug.is/laug/sundlaugin-hlodum"].includes(s.sources?.facts?.url)&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Sundlaug","lap",16.67],["Vaðlaug","leisure",null]]);
const unknown=a=>a===undefined||same(a,{available:null});
export function applyHladir158(market,f,s,entry,time){
 const r=hladir158,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 for(const [field,v] of Object.entries(r.fields))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:v.available,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:v.guidance};changed=true;}
 return changed;
}
