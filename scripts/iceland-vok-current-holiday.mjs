import { isDeepStrictEqual } from "node:util";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { vokPricesUrl } from "./iceland-vok-visible-prices.mjs";

// Both visible operator languages agreed in the 1 January 2027 check.
// This review establishes only that named New Year's Day, not earlier
// conflicting dates and not a recurring holiday schedule.
export const vokCurrentAt="2027-01-01T11:39:13.005Z";
const day="2027-01-01";
const prior={from:day,to:day,unconfirmed:true};
const pin=["Vök Baths","","7400","Vök Baths","Vök, við Urriðavatn, 701 Egilsstöðum (dreifbýli)","outdoor",false];
const oldNote="Vök birtir tvær ólíkar opnunartöflur fyrir 24., 25. og 31. desember og 1. janúar. Skoðaðu framboð í opinberri bókun.";
const newNote="Sýnileg opnunartafla 1. janúar 2027 tilgreinir opnun kl. 17–22, upp úr laugum kl. 21:45. Bókanlegt framboð er óstaðfest. Eldri upplýsingar fyrir 24., 25. og 31. desember voru ósamræmdar.";
export const isVokCurrentReview=checkedAt=>Date.parse(checkedAt)>=Date.parse(vokCurrentAt);
export const vokJan1Exceptions=source=>[
  {from:day,to:day,kind:"swim",intervals:[{start:1020,end:1305}],source},
  {from:day,to:day,kind:"entry",unconfirmed:true,source},
];
// Only invoked after the exact current Vök adapter has successfully parsed
// its source, or when importing a newer reviewed timetable from that URL.
export function retainVokPriorExceptions(section,source) {
  const existing=section.exceptions??[];
  if(section.id!=="is-vok-baths"||source.url!==vokPricesUrl||!isVokCurrentReview(source.checkedAt))return existing;
  return existing.filter(x=>!isDeepStrictEqual(x,prior));
}
export function applyVokCurrentHoliday(market,facility,section,checkedAt) {
  if(market!=="is"||facility.id!=="is-vok-baths"||facility.sections.length!==1||section.id!==facility.id||section.website!=="https://www.vokbaths.is/"||
    !matchesNordicReviewPin(facility,section,pin)||!isVokCurrentReview(checkedAt))return false;
  const exceptions=section.exceptions??[];
  // Only replace the precise historic generic unknown. Newer confirmed
  // exceptions and other timed scopes are never overwritten here.
  const candidates=exceptions.filter(x=>x.from<=day&&x.to>=day);
  let changed=false;
  if(candidates.length===1&&isDeepStrictEqual(candidates[0],prior)&&
      !(Date.parse(section.sources?.hours?.checkedAt)>Date.parse(vokCurrentAt))){
    section.exceptions=exceptions.flatMap(x=>isDeepStrictEqual(x,prior)?vokJan1Exceptions({url:vokPricesUrl,checkedAt:vokCurrentAt}):[x]);
    changed=true;
  }
  if(section.exceptions.some(x=>x.from===day&&x.to===day&&x.kind==="swim"&&x.intervals?.some(p=>p.start===1020&&p.end===1305))&&section.visit?.notes?.includes(oldNote)){
    section.visit.notes=section.visit.notes.map(x=>x===oldNote?newNote:x);
    changed=true;
  }
  return changed;
}
