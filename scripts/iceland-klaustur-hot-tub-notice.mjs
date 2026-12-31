import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

export const klausturHotTubReview={
 sectionId:"is-sundlaugin-kirkjubaejarklaustri",
 website:"https://www.klaustur.is/is/ibuar/heilsa-og-fristundir/ithrottamidstodin-kirkjubaejarklaustri",
 destination:["Sundlaugin Kirkjubæjarklaustri","","8509","Sundlaugin Kirkjubæjarklaustri","Klausturvegi 4, 880 Kirkjubæjarklaustri","indoor",false],
 url:"https://www.klaustur.is/is/stjornsysla/utgafa-og-auglysingar/frettir/framvinda-vidgerdar-a-heita-pottinum-vid-sundlaugina",
 checkedAt:"2026-12-31T13:05:24.514Z",
 digest:"9d4c2c6ac2f675ca0e6ac7c8c22ccce9009169f9562e4eadb7f530596e178558",
 proof:"Miðað við stöðu mála er því miður ekki útlit fyrir að heiti potturinn verði tekinn í notkun fyrir áramót.",
};
const source=()=>({url:klausturHotTubReview.url,checkedAt:klausturHotTubReview.checkedAt});
const notice=()=>({url:klausturHotTubReview.url,from:"2026-12-16",ongoing:true,
 text:"Samkvæmt tilkynningu 16. desember er heiti potturinn í viðgerð vegna bilunar í hreinsibúnaði. Ekki var gert ráð fyrir að potturinn opnaði fyrir áramót. Nákvæm opnunardagsetning er óstaðfest."});

// This is a partial facility outage, not a whole-pool closure. The notice
// concerns a single named hot tub; it does not say the second tub or the
// children's pool is closed. Keep all facility-existence filters intact.
export function applyKlausturHotTubNotice(market,facility,section,entry,checkedAt){
 if(market!=="is"||!isNordicReviewDestination(market,facility,section,entry,klausturHotTubReview,checkedAt)||
   !Array.isArray(section.notices)||section.closure||Date.parse(section.sources?.status?.checkedAt)>Date.parse(klausturHotTubReview.checkedAt))return false;
 const known=section.sources?.hotTubNotice;
 // Only a blank prior slot may gain this historical statement; a later
 // notice or independently verified reopening must not be overwritten.
 if(known||section.notices.length)return false;
 section.notices=[notice()];
 section.sources={...section.sources,hotTubNotice:source()};
 const links=section.visit?.links;
 if(Array.isArray(links)&&!links.some(l=>l.url===klausturHotTubReview.url)){
  section.visit.links=[...links,{title:"Viðgerð á heita pottinum – tilkynning 16. desember 2026",url:klausturHotTubReview.url}];
 }
 return true;
}
