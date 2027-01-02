import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://lysulaugar.is/",directory="https://laug.is/allar",url="https://www.snb.is/is/thjonusta/ithrottir-og-tomstundir/sundlaugar/lysulaugar";
export const lysulaugar156={
 sectionId:"is-lysuholslaug",website,directory,destination:["Lýsulaugar","","3714","Lýsulaugar","Lýsuhóli, 356 Snæfellsbæ","outdoor",false],url,
 checkedAt:"2027-01-02T12:20:36.465Z",verifiedAt:"2027-01-02T12:21:15Z",digest:"91426a2f9d068d0a9bbf3de9fa987234c5aea1187d465c5cc5c26d6492225ac3",
 regional:{url:"https://www.west.is/en/experiences/activities/geothermal-baths/lysuholslauglysulaugar-geothermal-bath",checkedAt:"2027-01-02T12:20:36.602Z",digest:"0550d3dca360ecee8ae52e45b0d25f1936dbd398d68b06dd1b8d585e51dd64a8",scope:"Four baths, renovated in 2019"},
 photos:[
 {url:"https://www.snb.is/static/extras/images/lysulaugar-202219.jpg",sha256:"e4799f71c34031f568901bce874a18f0b3c0c7beda3c53cb1a9312635975b204"},
 {url:"https://www.snb.is/static/extras/images/lysulaugar-hot-tub20.jpg",sha256:"7095857cea7711ad389b5d5d3e3b51a5dbbe82a861b6bbbf052c6b6971400b74"},
 {url:"https://www.snb.is/static/extras/images/lysulaugar-adstada21.jpg",sha256:"3a4644870886cbb46bfacd3886bf7b6eb6bc670faed48a49d05ead53684e45f1"},
 {url:"https://www.snb.is/static/extras/images/lysulaugar22.jpg",sha256:"d254a7e7769edb658af3f5b419fc3f0ae7002923ea1f4c64f01de5fa6c9b84ad"},
 {url:"https://www.snb.is/static/extras/images/lysulaugar-hot-tubs-223.jpg",sha256:"d1f78a8ad5dc318a630d9777baff9c700ca514ab02638cdf41b4f48f814bfb96"}],
 guidance:"Núverandi myndasafn Snæfellsbæjar sýnir alla afmarkaða baðaðstöðu Lýsulauga eftir endurbætur 2019: stóra náttúrulaug, tvo heita potta og kaldan pott, stiga og handrið. Þar sést enginn fastur upphækkaður stökkturn. Þetta er ekki staðfest heimild til stökkva eða köfunar."
};
const pin=s=>same(s.location,[64.8415235,-23.2139517])&&s.poolCount===undefined&&[website,"https://laug.is/laug/lysuholslaug"].includes(s.sources?.facts?.url)&&same(s.pools?.map(p=>[p.name?.replace(" (28–34°C)",""),p.kind??null,p.length??null]),[["Stóra laugin","leisure",null],["Heitur pottur 38–40°C","leisure",null],["Heitur pottur 40–42°C","leisure",null],["Kaldur pottur 4–6°C","leisure",null]]);
const unknown=a=>a===undefined||same(a,{available:null});
export function applyLysulaugar156(market,f,s,entry,time){
 const r=lysulaugar156,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}