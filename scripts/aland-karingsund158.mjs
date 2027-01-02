import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const host="https://www.karingsund.ax/",website=host+"aktiviteter/bastu-bad-chillax",url=host+"aktiviteter",dir="https://book.karingsund.ax/se/extras/8983f487-399b-4535-ba51-bac95c97668e",media=host+"sites/default/files/styles/";
export const karingsund158={
 sectionId:"ax-karingsund-resort",website,directory:dir,destination:["Käringsund Resort – utepooler","Käringsund Resort & Conference","043","Käringsund Resort – utepooler","Käringsundsvägen 194, 22270 Eckerö","outdoor",true],url,
 checkedAt:"2027-01-02T13:04:55.274Z",verifiedAt:"2027-01-02T13:06:30Z",digest:"fe35a10d049ed77bd9536555e0c8433d0a5b85b332ffe70e85795df1aa90f2a3",
 facilityPage:{url:website,checkedAt:"2027-01-02T13:04:41.596Z",digest:"ea379061058002debd9a88859b18c3ca9afa7f85bc65c49c5f987e8b3de2aaba"},
 hoursPage:{url:host+"oppettider",checkedAt:"2027-01-02T13:04:41.711Z",digest:"acda99c7bfd0826e998d49280f500f36934ba709537c777881c45fde5297d6ad"},
 overviewPage:{url:host,checkedAt:"2027-01-02T13:04:55.416Z",digest:"fccc7bce7e1afcaff7cee6b7e9fc5e700f402af5ce98edbbd1a4ddc9a8cafa00"},
 photos:[{url:media+"teaser_large/public/media/image/20210824_082332.jpg.webp",sha256:"741864554ba64680a1d5170030d4746423478f44949e58810ac9a05f0feff2d0",scope:"Operator activity photograph, rectangular water pool and shallow small basin recessed on the terrace by shoreline, with ordinary ladder and low edges"},{url:media+"hero/public/media/image/dji_0262_edited_0.jpg.webp",sha256:"cfa34d69ff26963101663ae994f8e368b506217bd4a99fd7f9856dfb2a630393",scope:"Operator aerial overview confirms complete two-basin terrace next to circular restaurant and beach without elevated fixed structure"}],
 guidance:"Käringsund beskriver en stor utepool och en grund barnpool på restaurangterrassen. Resortens poolfoto och flygbild över hela restaurangterrassen visar den avgränsade poolytan med låga poolkanter utan ett fast hopptorn. Detta gäller de två säsongsöppna utepoolerna, inte strandens vattenaktiviteter eller badregler. Poolerna är väderberoende och sommaröppna."
};
const pin=s=>same(s.location,[60.238538,19.541601])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Stora utomhuspoolen","leisure",null],["Barnpool","leisure",null]]);
const unknown=a=>a===undefined||same(a,{available:null});
export function applyKaringsund158(market,f,s,entry,time){
 const r=karingsund158,at=Date.parse(time);
 if(market!=="ax"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
