import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="no-brattvag-svommehall",home="https://bra-svom.com/",publicPage=home+"offentleg-bading";
const from="2027-01-04",through="2027-01-31",reviewFrom="2026-12-31";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const destination=["Brattvåg svømmehall","Brattvåg Svømmeklubb","1508","Brattvåg svømmehall","Dalevegen, 6270 Brattvåg","indoor",false];
const adult=(start,end)=>({start,end,restricted:true,note:"Voksenbading"});
const week=()=>[[adult(1110,1245)],[],[{start:1080,end:1215}],[],[adult(1140,1245)],[],[]];
const group=(source,validFrom=from,validTo=through,notes=["Alle må vere ute av bassenget 15 min. før stengetid."])=>({
  kind:"swim",label:"Publikumsbading",facilityOnly:true,week:week(),validFrom,validTo,notes,source,
});
export function parseBrattvagWinter(html,source,key,extra) {
  const local=day.format(new Date(source.checkedAt));
  if(key!==id||source.url!==home||local<reviewFrom||local>through||
    reviewedArticleFingerprint(html,home).digest!=="0bb11fea120078849de002e846d22a98979352c133986b94dad95d3a329c039f"||
    reviewedArticleFingerprint(extra??"",publicPage).digest!=="cc82f4d07e1fbe822bd1ba41814202b0c09893ab916eac843d993be7c0dd6605")
    throw Error("Brattvåg winter programme or public terms changed; re-review");
  // Sunday is only planned; the exact boundaries of the Christmas break
  // are not published. Publish ordinary January dates, not a guessed closure.
  return {hours:[group(source)],exceptions:[],hoursSupplement:{url:publicPage,checkedAt:source.checkedAt}};
}
export function brattvagWinterRoute(facility,now) {
  if(facility.id!==id||day.format(now)<reviewFrom||day.format(now)>through)return;
  return {id,url:key=>key===id?home:undefined,extraUrl:publicPage,through,parse:parseBrattvagWinter,
    matches(f,s){
      if(f.sections.length!==1||s.id!==id||s.website!==home||!matchesNordicReviewPin(f,s,destination)||
        !same(s.location,[62.5953672,6.4360895])||f.hotel||f.upcoming||s.memberSwimming||s.nonPublicAccess||
        s.closure||s.statusRequired||s.outdoorStatusRequired||s.exceptions.length||s.holidays.length||s.sources.specialHours)return false;
      const prior=s.sources.hours,supplement=s.sources.hoursSupplement;
      return prior?.url===home&&Date.parse(prior.checkedAt)<=+now&&
        same(supplement,{url:publicPage,checkedAt:prior.checkedAt})&&
        (same(s.hours,[group(prior,"2026-12-11","2026-12-18",[])])||same(s.hours,[group(prior)]));
    }};
}
