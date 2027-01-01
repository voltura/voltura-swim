import {isDeepStrictEqual} from "node:util";
import {finnishVisitorReviews} from "./fi-reviewed-visitor-facts.mjs";

// The cultural sauna ritual and mindfulness meditation are useful dated
// visitor programmes, not evidence of group exercise. Retire only our
// exact prior structured class receipts, never independent class evidence.
const ids=new Set(["fi-sipoonjoen-perinnesauna-sipoo","fi-saunatemppeli-tampere","fi-laguuni-keilaniemi"]);
const byId=new Map(finnishVisitorReviews.filter(r=>ids.has(r.section)).map(r=>[r.section,r]));
export function recordFiCulturalProgrammeNote(section,entry,checkedAt){
  const review=byId.get(section.id),pin=review?.entries.find(e=>e.culturalProgrammeNote);
  if(!pin||!isDeepStrictEqual(pin,entry)||section.name!==review.name||
    section.website!==review.website||section.environment!==review.environment||
    ((section.address??null)!==review.address&&!(section.id==="fi-saunatemppeli-tampere"&&review.address===null&&section.address==="Kaupinpuistonkatu 1A, 33500 Tampere"))||Boolean(section.reservationOnly)!==Boolean(review.reservationOnly)||
    section.poolCount!=null||!isDeepStrictEqual(section.pools?.map(p=>p.name),section.id==="fi-laguuni-keilaniemi"?["Varattava palju"]:[])||!(Date.parse(checkedAt)>=Date.parse(pin.checkedAt)))return false;
  let changed=false;
  const old=section.amenities.classes;
  if(isDeepStrictEqual(old,{available:true,source:{url:pin.url,checkedAt:pin.checkedAt},
    validTo:pin.retiredClassThrough,guidance:pin.retiredClassGuidance})){
    section.amenities.classes={available:null};changed=true;
  }
  if(Array.isArray(section.visit?.notes)&&Array.isArray(section.visit?.links)){
    if(!section.visit.notes.includes(pin.scopedNote)){section.visit.notes.push(pin.scopedNote);changed=true;}
    if(!section.visit.links.some(l=>l.url===pin.url)){section.visit.links.push({title:"Käyntitiedot",url:pin.url});changed=true;}
  }
  return changed;
}

// If the old cashier source failed on an earlier run, the exact new
// cultural note may be the only stored visit note without a visit
// receipt. Later successful exact cashier evidence can recover that
// independent visitor guidance without replacing any unrelated facts.
export function recordFiCulturalCashierRecovery(section,entry,source){
  if(section.id!=="fi-saunatemppeli-tampere")return false;
  const review=byId.get(section.id),ritual=review?.entries.find(e=>e.culturalProgrammeNote);
  const cashier=review?.entries.find(e=>e.url==="https://talviuimarit.fi/saunominen-2/"&&e.checkedAt==="2027-01-01T03:19:39.867Z");
  if(!ritual||!cashier||!isDeepStrictEqual(entry,cashier)||source.url!==cashier.url||
    !(Date.parse(source.checkedAt)>=Date.parse(cashier.checkedAt))||section.name!==review.name||
    section.website!==review.website||section.environment!==review.environment||
    ((section.address??null)!==review.address&&section.address!=="Kaupinpuistonkatu 1A, 33500 Tampere")||
    Boolean(section.reservationOnly)!==Boolean(review.reservationOnly)||section.poolCount!=null||
    !isDeepStrictEqual(section.pools,[])||section.sources.visit!==undefined||
    !isDeepStrictEqual(section.visit?.notes,[ritual.scopedNote])||
    !Array.isArray(section.visit?.links)||!section.visit.links.some(l=>l.url===ritual.url))return false;
  section.visit.notes.unshift(cashier.note);
  if(!section.visit.links.some(l=>l.url===cashier.url))section.visit.links.push({title:"Käyntitiedot",url:cashier.url});
  section.sources.visit=source;
  return true;
}
