import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://saxsport.dk/svoemmehallens-aabningstider/",url="https://saxsport.dk/svoemmehal/";
export const saks157={
 sectionId:"dk-sakskoebing-svoemmehal",website,directory:website,destination:["Sakskøbing Svømmehal","Sakskøbing Sportcenter","376","Sakskøbing Svømmehal","P Hansens Vej 15, 4990 Sakskøbing","indoor",false],url,
 checkedAt:"2027-01-02T12:47:01.164Z",verifiedAt:"2027-01-02T12:48:15Z",digest:"d97c2e61571f625decc9d0d24c3a704be9a6107c2ae773b4ba5ed0d6cb31cfef",
 scope:"One L-shaped 25m × 25m pool, 1m and 3m springboards, two small slides",
 photos:[
 {url:"https://saxsport.dk/wp-content/uploads/2014/11/5-svoemme.gif",sha256:"ffd48875119512f4464bf577f1f1c5b8f97c93bd4294bb3f1e88a07ed5ba3c12",scope:"L-shaped pool and deep corner"},
 {url:"https://saxsport.dk/wp-content/uploads/2014/12/IMG_6093b-300x200.jpg",sha256:"777c4c16e7871db4490833f551f17a38ef5565ea1015dd40b217a8bc6e5c7457",scope:"Opposite view toward diving end and waterslide"}
 ],
 guidance:"Sakskøbing Sportscenters aktuelle beskrivelse angiver det ene 25 × 25 m vinkelbassin med 1 og 3 meter vipper og to små rutsjebaner. Centerets egne billeder viser bassinet fra to sider, de to vipper og rutsjebanen, uden særskilt fast springtårn. Vipperne er ikke et fast springtårn. Kontroller springtider og livredderens anvisninger."
};
const pin=s=>same(s.location,[54.7960896,11.6430509])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(same(s.pools,[])||same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Vinkelbassin",null,25]]));
const unknown=a=>a===undefined||same(a,{available:null});
export function applySaks157(market,f,s,entry,time){
 const r=saks157,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}