import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://sandersvig.dk/camping-med-badeland/";
const regional="https://www.visitsonderjylland.dk/turist/planlaeg-din-ferie/tropeland-ved-sandersvig-camping-gdk1117350";
export const sandersvig155={
 sectionId:"dk-tropeland-ved-sandersvig-camping",website,destination:["Tropeland ved Sandersvig Camping","Sandersvig Camping","510","Tropeland ved Sandersvig Camping","Espagervej 15, 6100 Haderslev","indoor",false],
 url:website,checkedAt:"2027-01-02T11:56:56.529Z",digest:"704a9d97804333f28b0e33f075012fc453ca573c4b1f47a8d42381641646001f",
 regional:{url:regional,checkedAt:"2027-01-02T11:56:56.837Z",digest:"8bc1dd951beaa93b2974dc6f1b8c941093514dd31085832671753105fb160200"},
 gallery:[{url:"https://sandersvig.dk/wp-content/uploads/2017/05/badeland-300x300.jpg",sha256:"7de6b2888408a2b6667e91367516380975559e1b55f2fb1613fe7403f69f727d",scope:"Main pool opposite side"},{url:"https://files.guidedanmark.org/files/424/243969_Sandersvig_Tropeland_4_4.jpg",sha256:"461c5aa1847671aaf6bef4d213057b0879b99d6455e4a803b0576401cd3e185c",scope:"Pool shallows plus numerous dedicated poolside loungers and tables"},{url:"https://files.guidedanmark.org/files/424/424_307145.jpg",sha256:"1e0364587e4738ed860756a86ed5924045acb3e53defe0ab4aab55738fc3c50c",scope:"Indoor pool hall from opposite direction"}],
 fields:{divingTower:{available:false,url:website,checkedAt:"2027-01-02T11:56:56.529Z",guidance:"Sandersvig beskriver det samlede 800 m² tropeland med ét stort bassin på 0–1,5 m dybde, vandrutsjebaner, boblebad og sauna. Operatørens og VisitSønderjyllands billeder dokumenterer det lave bassinområde uden særskilt fast udspringstårn. Rutsjebanerne er ikke udspringsplatforme; dette er ikke tilladelse til at hoppe eller dykke i bassinet."},relaxArea:{available:true,url:regional,checkedAt:"2027-01-02T11:56:56.837Z",guidance:"VisitSønderjyllands billeder af det navngivne Tropeland på Sandersvig Camping viser et særskilt opholdsområde ved bassinet med liggestole og borde/stole. Det er indendørs ophold ved badelandet i sæsonen, ikke en separat stillezone eller garanti for ledige pladser. Operatøren oplyser genåbning omkring påske 2027; bekræft datoen."}}
};
const pin=s=>s.location===undefined&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(s.pools?.length===0||same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Stort bassin","leisure",null],["Boblebad","leisure",null]])&&same(s.pools[0].depth,[0,1.5]));
const unknown=a=>a===undefined||same(a,{available:null});
export function applySandersvig155(market,f,s,entry,time){
 const r=sandersvig155,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.regional.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==website||entry.facility.directory!==website||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 for(const [field,v] of Object.entries(r.fields))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:v.available,source:{url:v.url,checkedAt:v.checkedAt},validTo:"2027-06-30",guidance:v.guidance};changed=true;}
 return changed;
}
