import {isDeepStrictEqual as same} from "node:util";
import {nordicTicketReviews} from "./nordic-reviewed-tickets.mjs";
import {matchesNordicReviewPin,matchesReviewWebsite} from "./nordic-review-destination.mjs";

const newYear="2027-01-01T00:00:00Z";
const cutoff=Date.parse(newYear);
// These four exact annual predecessor offers were still TTL-visible in
// the actual 20:23 Dec31 catalogue, despite an adopted Jan1 successor.
// No generic tariff validity rule: retire only the exact old owner.
const ids=new Set(["is-sundlaug-bolungarvikur","is-sundlaugin-a-hvammstanga",
 "is-sundlaugin-hellu","is-sundlaugin-laugalandi"]);
function pinned(f,s,r){
 return r.destination&&r.sectionId===s.id&&f.id===(r.facilityId??r.sectionId)&&
   matchesNordicReviewPin(f,s,r.destination)&&matchesReviewWebsite(s,r.website??r.url);
}
export function retireIcelandAnnualAdmission(candidate,checkedAt){
 const now=Date.parse(checkedAt);
 if(candidate.market!=="is"||!(now>=cutoff))return false;
 let changed=false;
 for(const f of candidate.facilities){
  if(!ids.has(f.id)||f.sections.length!==1)continue;
  const [s]=f.sections,[active]=s.admission??[];
  if(s.id!==f.id||s.admission?.length!==1||!Number.isFinite(Date.parse(active.checkedAt))||
    Date.parse(active.checkedAt)>=cutoff||Date.parse(active.checkedAt)>now)continue;
  const rules=nordicTicketReviews.get(s.id)??[];
  const previous=rules.filter(r=>r.offer&&r.until&&Date.parse(r.until)<=cutoff&&pinned(f,s,r)&&
    same(active,{...r.offer,url:r.url,checkedAt:active.checkedAt}));
  const future=rules.filter(r=>r.offer&&r.from===newYear&&pinned(f,s,r)&&
    same(active,{...r.previous,checkedAt:active.checkedAt})&&r.proofs?.length&&r.digest);
  if(previous.length!==1||future.length!==1)continue;
  // Empty admission is the existing schema's unanswered state. The
  // exact destination-scoped successor collector can populate it only
  // from a fresh verified source. Do not retain obsolete price for retry.
  s.admission=[];
  changed=true;
 }
 return changed;
}
