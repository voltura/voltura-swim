import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://fordehuset.no/symjehallen";
const poolUrl="https://www.sunnfjord.kommune.no/_f/p1/i6f9a0d13-bb66-42dc-b99f-76cc912e0fb6/okonomiplan-2021-2024-ajourfort-i-samsvar-med-kommunestyrevedtak.pdf";
export const fordehusetCafe150={
 sectionId:"no-fordehuset-svommehall",website,directory:"https://svom.no/svommehaller",
 destination:["Førdehuset svømmehall","Førdehuset svømmehall","4647","Førdehuset svømmehall","Angedalsvegen 5","indoor",false],
 location:[61.453409,5.8668888],
 url:"https://data.brreg.no/enhetsregisteret/api/enheter/933262863",checkedAt:"2027-01-02T09:25:49.714Z",articleCheckedAt:"2027-01-02T09:25:47.613Z",digest:"f70f30afd14cffee44c70acfca9d0b695549d47a91e7e1974dcb32d1bb04973f",
 proof:"FØRDEHUSET MAT AS · Angedalsvegen 5 · Drift av restaurant/kafe.",
 branch:{url:"https://data.brreg.no/enhetsregisteret/api/underenheter/933287637",checkedAt:"2027-01-02T09:25:47.782Z",digest:"32cf5fdc71c4346db516dbfe0bf67604f02b1efb9c8cfb91b3dda1ff0dbb7554"},
 pool:{url:website,checkedAt:"2027-01-02T09:25:48.908Z",digest:"1a7b78cbd41c5e9fafdfc0e3b147b78a77035e31140be3dedaf318ff78b99724"},
 municipal:{url:"https://www.sunnfjord.kommune.no/tenester/kultur-idrett-og-friluftsliv/kulturskulen/kulturskule-for-alle/jul-i-fordehuset/",checkedAt:"2027-01-02T09:25:49.401Z",digest:"c4c2b80fe92f3d799460773d72d5bc5efdf85cc3989a8de4c7bde8116efde9a3"},
 building:{url:"https://www.sunnfjord.kommune.no/_f/p1/i36071465-be1b-436e-b4b6-3f081d11f8be/strategi-for-utvikling-av-fordehuset.pdf",checkedAt:"2027-01-02T09:25:49.713Z",digest:"1cdf9e03f658439943f601daa9be9b08d9dacacee50d8c967c66974d0c8d9dc7",pdfPage:3},
 guidance:"Førdehuset Mat AS er eit aktivt serveringsføretak med registrert driftsstad på same adresse som symjehallen, Angedalsvegen 5. Sunnfjord kommune dokumenterer den eksisterande kaféen i huset og servering der frå denne operatøren. Kaféen er eit separat tilbod i Førdehuset, ikkje inne ved bassengkanten. Opningstider, prisar og tilgjenge ved ei konkret badeøkt må avklarast. Ny kontroll seinast 30. juni 2027."
};
function exact(s){
 const p=s.pools;
 return s.poolCount===undefined&&(p?.length===0&&s.sources?.poolMeasurements===undefined||
  p?.length===3&&p[0].name==="Svømmebasseng"&&p[0].kind==="lap"&&p[0].length===25&&p[0].width===12.5&&p[1].name==="Stupebasseng"&&p[1].kind==="diving"&&p[2].name==="Barnebasseng"&&p[2].kind==="leisure"&&same(s.sources?.poolMeasurements,{url:poolUrl,checkedAt:"2026-12-31T13:15:01.216Z"}));
}
const unknown=value=>value===undefined||same(value,{available:null});
export function applyFordehusetCafe150(market,f,s,entry,time){
 const r=fordehusetCafe150,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
   f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
   !exact(s)||!exact(entry.section)||!unknown(s.amenities.cafe)||!unknown(entry.section.amenities.cafe))return false;
 s.amenities.cafe={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
