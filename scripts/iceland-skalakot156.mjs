import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://skalakot.is/spa/";
export const skalakot156={
 sectionId:"is-skalakot-spa",website,destination:["Skálakot – heilsulind","Skálakot Manor Hotel","8613","Skálakot – heilsulind","Skálakoti, 861 Hvolsvöllur","indoor",false],
 url:"https://skalakot.is/restaurant/",checkedAt:"2027-01-02T12:00:57.594Z",digest:"6a05c2da1aaa56acf66a3801e1bfdd5adab75f469229947329b868d6a4685621",
 spa:{url:website,checkedAt:"2027-01-02T12:00:57.187Z",digest:"eb8d4aa66db86602acc4c2ee17b0a52c9597857d0d257aa11bd14020d9e5ee43"},
 guidance:"Veitingastaður Skálakots á sama hótelsvæði tekur einnig við dagsgestum. Birtir veitingatímar: morgunverður 08:00–10:00 (bókun óskað fyrir utanaðkomandi), hádegisverður 12:00–14:30 og kvöldverður 18:00–21:30 (mælt með bókun). Dagsgestir bóka heilsulindina gegn sérstöku gjaldi; veitingar eru aðskilin þjónusta, ekki innifaldar í heilsulindarmiða. Staðfestið tíma, bókun og verð hjá rekstraraðila."
};
const pin=s=>s.poolCount===undefined&&same(s.location,[63.57111666666667,-19.795033333333333])&&s.sources?.facts?.url===website&&same(s.pools,[]);
const unknown=a=>a===undefined||same(a,{available:null});
export function applySkalakot156(market,f,s,entry,time){
 const r=skalakot156,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==website||entry.facility.directory!==website||!pin(s)||!pin(entry.section)||!unknown(s.amenities.cafe)||!unknown(entry.section.amenities.cafe))return false;
 s.amenities.cafe={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
