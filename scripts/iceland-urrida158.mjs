import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const host="https://www.gardabaer.is/",website=host+"ithrottir-og-tomstundir/sundlaugar-i-gardabae/urridaholtslaug",url=host+"frettir/ithrottamidstod-urridaholts-tekin-formlega-i-notkun",media=host+"media/file/";
export const urrida158={
 sectionId:"is-urridaholtslaug",website,directory:website,destination:["Urriðaholtslaug","Garðabær","1300","Urriðaholtslaug","Vinastræti 1–3, 210 Garðabær","indoor",false],url,
 checkedAt:"2027-01-02T13:00:29.715Z",verifiedAt:"2027-01-02T13:01:30Z",digest:"593572d7a01385c04480767facbefe8f7106a38a3cda9fe0e0f1e8f9a3a4ee58",
 facilityPage:{url:website,checkedAt:"2027-01-02T13:00:29.389Z",digest:"f0d9aa4cfb89c73664ea843afb94d5582bf7cc4f737af18350ff6cb395461bd3"},
 photos:[{url:media+"sundlaug-urridaholtsopnun-18-2000x1123.jpg",sha256:"4890335edf90a36687125d12fb6c9e2dde077aaa6267b45469aeb4a2312dccaa",scope:"September 10 opening, far end of actual enclosed teaching pool and long side"},{url:media+"ghr3193-2000x1333.jpg",sha256:"1fa6896b65df1bd6d5b72838089d57d44de32accd16359191422aa9a09ba076f",scope:"Opposite actual pool end and walls, basic poolside ladder"},{url:media+"sundlaug-urridaholtsopnun-17-2000x1123.jpg",sha256:"6db24944204f11bdce53908e14374f22f7efead73ecf22c0fa8f0877215f672b",scope:"Opposite long interior wall, ordinary low deck used for opening-day instructors"},{url:media+"aimg5362-2000x1123.jpg",sha256:"c33004eb0c2a8a7579804735615286ea14078410eb7db52a098e67f3da9f49fb",scope:"Separate outdoor wading pool/hot pot terrace behind glazed windbreak"}],
 guidance:"Garðabær lýsir einni innisundlaug, innrauðri sánu, heitum potti og vaðlaug utandyra í sundlaug Urriðaholts. Myndir sveitarfélagsins af formlegri opnun 10. september 2026 og af innilauginni úr gagnstæðum sjónarhornum sýna laugarkanta og veggi án fasts upphækkaðs stökkturns; sérmynd sýnir útisvæðið við pott og vaðlaug. Þetta segir ekki til um leyfi til stökkva eða köfunar."
};
const pin=s=>same(s.location,[64.06938,-21.90149])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Innilaug",null,null],["Vaðlaug","leisure",null]]);
const unknown=a=>a===undefined||same(a,{available:null});
export function applyUrrida158(market,f,s,entry,time){
 const r=urrida158,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
