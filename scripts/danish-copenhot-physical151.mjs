import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://copenhot.com/da/lille-sibirien";
export const copenhotPhysical151={
 sectionId:"dk-copenhot-lille-sibirien",website,directory:website,destination:["CopenHot Lille Sibirien","CopenHot","101","CopenHot Lille Sibirien","Refshalevej 195, 1432 København K","mixed",true],location:[55.6907941,12.6236846],url:website,checkedAt:"2027-01-02T09:52:43.517Z",digest:"6fb1a7a0a1f73b94ce044553b12894b0748a60737ea2fdfbe3373dcfc8a90326",
 scope:"Operator ordinary Lille Sibirien inventory: ten private stationary wood-fired hot tubs, named saunas, cold tubs; staffed bar, no food permitted.",
 faq:{url:"https://copenhot.com/en/faq",checkedAt:"2027-01-02T09:52:43.610Z",digest:"4c354404ffb4bb753f358cc66639b35abd673474bca7db12d0750656d4b2c00b"},
 landowner:{url:"https://refshaleoen.dk/locations/copenhot/",checkedAt:"2027-01-02T09:52:43.780Z",digest:"9121cc2b351da7cd1613a0a80e0eeca5e668ae3fbbcf64cd3748897c1f50f20"},
 gallery:[
 {url:"https://images.squarespace-cdn.com/content/v1/583746652e69cfabd97cb5f4/1784809636780-WOYEUDUGLOTANQGS8WOE/DSC_1709.jpg",bytes:180500,sha256:"2205dbc82ba4ee1422d7eb2f419afc8e81f9cb542cc471cf737c36f4ea31e603",caption:"Stationary private hot tub"},
 {url:"https://images.squarespace-cdn.com/content/v1/583746652e69cfabd97cb5f4/1784809635546-JMMF9PDQBETIWZ2AOL97/Copenhot2025-20250427-106.jpg",bytes:161244,sha256:"ad9cf7dd451c950f1214acc1cf05dc0d02871b63e0f508f39a03344b3d4322de",caption:"Shared hot tubs"},
 {url:"https://images.squarespace-cdn.com/content/v1/583746652e69cfabd97cb5f4/5eb6df87-e05a-4346-959e-87b6c411652f/koldtvandskar-copenhot.jpg",bytes:278702,sha256:"6874f7d057e19672c703c480160c4c51389d0ad6e1d675cf916ab0a73a140cc0",caption:"Cold tubs and low steps"}],
 guidance:{
  divingTower:"CopenHot Lille Sibirien består af stationære varme vildmarksbade, kolde kar og saunaer. Operatørens FAQ oplyser, at der ikke er en svømmezone ved stedet; billederne viser bade i kar. Det ordinære wellnessanlæg har derfor ikke et fast udspringstårn. Dette er ikke en generel regel om havbadning på Refshaleøen. Ny kontrol senest 30. juni 2027.",
  cafe:"CopenHot Lille Sibirien har en bar, hvor man kan købe vand og andre alkoholfrie drikkevarer. Der er ikke en madservering: operatøren oplyser, at mad ikke er tilladt på pladsen. Dette er drikkevarer på stedet, ikke en restaurant. Ny kontrol senest 30. juni 2027."
 }
};
const r=copenhotPhysical151,unknown=a=>a===undefined||same(a,{available:null});
function exact(s){return s.poolCount===undefined&&same(s.location,r.location)&&s.sources?.facts?.url===website&&s.amenities.hotTub?.available===true&&s.amenities.sauna?.available===true&&(same(s.pools,[])||s.pools?.length===1&&s.pools[0].name==="Brændeopvarmet spabad (privat booking)"&&s.pools[0].kind==="leisure"&&same(s.pools[0].temperature,[40,40])&&s.pools[0].temperatureSource?.url==="https://copenhot.com/en/little-siberia");}
export function applyCopenhotPhysical151(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="dk"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s)||!exact(entry.section))return false;
 let changed=false;
 for(const field of Object.keys(r.guidance))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:field==="cafe",source:{url:website,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[field]};changed=true;}return changed;
}
