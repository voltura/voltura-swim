import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// Current operator's October opening announcement identifies a single
// modern pool divided into areas. The independent county's completed
// opening report identifies the 25m eight-lane adjustable-floor basin.
// The municipality's full hall photos corroborate the single footprint.
export const valerPhysical143={
 sectionId:"no-valer-ostfold-svommehall",
 website:"https://www.valer.kommune.no/aktuelt/na-apnes-svommehallen-pa-valer-ungdomsskole",
 destination:["Våler svømmehall","Vansjø/Svinndal IL","3114","Våler svømmehall","Skoleveien 1, 1592 Våler i Østfold","indoor",false],
 location:[59.4899637,10.8579052],
 url:"https://www.valer.kommune.no/aktuelt/na-apnes-svommehallen-pa-valer-ungdomsskole",
 checkedAt:"2027-01-02T06:13:44.342Z",digest:"8aee16b01c51fed32f3e1fcff6ff4cfb4ebeeb042d940f2abc82766af083af6b",
 proof:"Svømmehallen har et moderne basseng som er delt inn i ulike områder",
 county:{url:"https://ofk.no/aktuelt/spillemidler-sikret-ny-svommehall-i-valer-kommune.224006.aspx",checkedAt:"2027-01-02T06:13:44.647Z",digest:"b51d362c58092b6714d1b9bb7847186ca7ca87b1cd3483fe836cd5b3810c9489",proof:"fullverdig trenings og konkurransebasseng på 25m med 8 baner"},
 pictures:{url:"https://www.valer.kommune.no/aktuelt/apning-av-svommehallen-pa-valer-ungdomsskole",checkedAt:"2027-01-02T06:13:44.325Z",digest:"f0eac9dae4a316eb45c55b33651f2aa14ba9d9b1d361ec27b5817918b8c1dec3"},
 guidance:"Kommunen beskriver ett moderne 25-meters svømmebasseng delt i ulike områder, med hev- og senkbar bunn og mulighet for varmere vann for familier. Fylkeskommunens omtale av ferdigstilt anlegg og kommunens bassengbilder bekrefter dette ene bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte ordinære bassenganlegget. Dette sier ikke om integrerte dyser eller faktisk dagens drift."
};
const r=valerPhysical143;
const oldSource={url:r.county.url,checkedAt:"2026-12-31T10:03:00.000Z"};
export function applyValerPhysical143(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.county.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.website||entry.facility.directory!==r.website||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    !same(s.sources.poolMeasurements,oldSource)||!Array.isArray(s.pools)||s.pools.length!==1||s.pools[0].name!=="Svømmebasseng"||
    s.pools[0].kind!=="lap"||s.pools[0].length!==25||s.pools[0].lanes!==8||!Array.isArray(s.visit?.links)||
    !(s.amenities.hotTub===undefined||s.amenities.hotTub.available===null&&s.amenities.hotTub.source===undefined))return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 for(const [title,url] of [["Fylkeskommunen – ferdigstilt Våler svømmehall",r.county.url],["Våler kommune – svømmehallen med hev- og senkbar bunn",r.pictures.url]])
  if(!s.visit.links.some(x=>x.url===url))s.visit.links.push({title,url});
 return true;
}
