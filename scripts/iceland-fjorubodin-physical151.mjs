import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.fjorubodin.is/hauganes-beach";
export const fjorubodinPhysical151={
 sectionId:"is-fjorubodin",website,directory:"https://laug.is/allar",destination:["Fjöruböðin á Hauganesi","Ektaböð","6400","Fjöruböðin á Hauganesi","Hauganes, 621 Dalvík","outdoor",false],url:website,checkedAt:"2027-01-02T09:52:01.943Z",digest:"66b2bfa6d8b637906d9525932d91faa6e20dd4bb6c7b24222a9f45a619304ee2",ownerCheckedAt:"2027-01-02T09:52:01.639Z",
 scope:"Owner facility inventory: beach hot tubs, sauna, café, campsite. Visit Akureyri confirms three large hot tubs, Viking Ship tub, steam bath, changing rooms, restrooms and service building. Future expansion renders are excluded.",
 home:{url:"https://www.fjorubodin.is/",checkedAt:"2027-01-02T09:52:01.209Z",digest:"77305cd3b236d8be57dbb8295cdcc4f2dee667337c79156425b4540c5b05e3b6"},
 icelandic:{url:"https://www.fjorubodin.is/is/",checkedAt:"2027-01-02T09:52:01.533Z",digest:"a1d3dca34c1ff576361331785fb1e4f307781b0d3c9c03c93d0d2e11e49096ed"},
 tourism:{url:"https://www.visitakureyri.is/en/see-and-do/you-can-do-anything/1-32",checkedAt:"2027-01-02T09:52:01.943Z",digest:"3705881eff36b1b9068c39fb91362590e0a7cbb5197f6e4ec56f9fcfb283345b"},
 gallery:[
 {url:"https://framerusercontent.com/images/V2MgXR1tH77jPjggG0f0BGSXy4.webp",bytes:782180,sha256:"c42344e50813e3e7a075e31377b92f5d0f4563d68a2ab3d48780db565e5a1e40",caption:"Actual bathing shore and buildings"},
 {url:"https://framerusercontent.com/images/Qr1j2gozOk0xettSi10y9H1Y8gM.webp",bytes:397662,sha256:"6839839c0e79216a909fd073f3c10811748dd9ff431e5be0e801a3a678ba9244",caption:"Hot tubs and sauna"},
 {url:"https://framerusercontent.com/images/YxtVu6ygaGkDc3lPehyQqo7EWzE.webp",bytes:175821,sha256:"66347d9bd0fc601f0c9a606807cde3fbb797c575b45c75050c161a9aba78ae78",caption:"Three regular hot tubs along the shore"},
 {url:"https://framerusercontent.com/images/GSzEJ4a3XxorRcwt6wrn66UIts.webp",bytes:222919,sha256:"30a62d8c179fde4058d076b6be5933d16fbcaf34410de06830cf34edbd1c3b7c",caption:"Boat-shaped hot tub and mast, not a diving platform"}],
 guidance:{
  gym:"Eigandi og Visit Akureyri afmarka Fjöruböðin á Hauganesi við heita potta í fjörunni, bátslaga pott, sánu, búnings- og þjónustuaðstöðu. Myndir af núverandi mannvirkjum sýna sama baðsvæði; líkamsræktarsalur er ekki hluti af almennum aðgangi að Fjöruböðunum. Fyrirhuguð stækkun er ekki talin með. Endurskoða fyrir 30. júní 2027.",
  divingTower:"Eigandi og Visit Akureyri lýsa þremur heitum pottum og bátslaga potti með sánu, aðstöðu og fjörunni. Ljósmyndir eiganda sýna núverandi strandböð og bátsmastur en engan fastan upphækkaðan stökkpall innan baðsvæðisins. Þetta er ekki yfirlýsing um sjósund, leyfi til stökkva eða framtíðarframkvæmdir. Endurskoða fyrir 30. júní 2027."
 }
};
const r=fjorubodinPhysical151;
const prior={available:null,source:{url:website,checkedAt:"2026-12-10T21:30:00.000Z"}};
const unknown=a=>a===undefined||same(a,{available:null})||same(a,prior);
const source="https://www.fjorubodin.is/terms-condition";
function exact(s){return s.poolCount===undefined&&s.location===undefined&&s.sources?.poolMeasurements?.url===website&&s.amenities.hotTub?.available===true&&s.amenities.hotTub?.source?.url===website&&s.amenities.sauna?.available===true&&s.amenities.sauna?.source?.url===website&&(same(s.pools,[])||s.pools?.length===1&&s.pools[0].name==="Heitir pottar (sameiginlegt hitabil)"&&s.pools[0].kind==="leisure"&&same(s.pools[0].temperature,[38,40])&&s.pools[0].temperatureSource?.url===source);}
export function applyFjorubodinPhysical151(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="is"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s)||!exact(entry.section))return false;
 let changed=false;
 // The ordinary gym answer already has an independent reviewed route. Keep its exact source and only add the newly verified tower fact.
 for(const field of ["divingTower"])if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:false,source:{url:website,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[field]};changed=true;}
 return changed;
}
