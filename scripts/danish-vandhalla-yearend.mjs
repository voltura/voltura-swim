import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const id="dk-vandhalla",website="https://www.vandhalla.dk/priser";
export const vandhallaHoursUrl="https://www.vandhalla.dk/aabningstider";
const reviewedAt="2026-12-31T15:12:24.317Z",from="2026-12-19",through="2027-01-03";
const digest="6e88097f7df6431fc6ba3013c76b23483a5e7ad09af786644df792e0e4545843";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const pin=["Vandhalla","Egmont Højskolen","727","Vandhalla","Villavej 25, 8300 Odder","indoor",false];
const label="Offentlig svømning – juleprogram";
export function vandhallaProgramme(source){
  if(source.url!==vandhallaHoursUrl||!(Date.parse(source.checkedAt)>=Date.parse(reviewedAt))||
    local.format(new Date(source.checkedAt))>through)throw Error("Unreviewed Vandhalla holiday edition");
  const exception=(from,to,open)=>({kind:"swim",from,to,intervals:open?[{start:540,end:900}]:[]});
  // The explicitly dated holiday calendar is authoritative. Jan 4+ is not
  // published as a 2027 normal timetable yet; no extension of 2026 hours.
  return {hours:[{kind:"swim",label,source,week:Array(7).fill(null),validFrom:from,validTo:through,
    notes:["Kun den daterede juleplan er bekræftet. Ny almindelig åbningstid for 2027 afventer en opdatering."]}],
    exceptions:[exception(from,"2026-12-20",true),exception("2026-12-21","2026-12-26",false),
      exception("2026-12-27","2026-12-30",true),exception("2026-12-31","2027-01-01",false),
      exception("2027-01-02",through,true)]};
}
export function vandhallaYearEndRoute(f,now){
  if(f.id!==id||+now<Date.parse(reviewedAt)||local.format(now)>through)return;
  const matches=(f,s)=>{
    const old=s.sources?.hours;
    if(f.id!==id||f.sections.length!==1||f.sections[0]!==s||s.id!==id||s.website!==website||
      !matchesNordicReviewPin(f,s,pin)||s.closure||s.memberSwimming||s.nonPublicAccess||
      s.holidays?.length||s.notices?.length||s.sources?.specialHours||s.sources?.hoursSupplement)return false;
    if(same(old,{url:website,checkedAt:""})&&!s.hours.length&&!s.exceptions.length)return true;
    if(old?.url!==vandhallaHoursUrl||!(Date.parse(old.checkedAt)>=Date.parse(reviewedAt))||Date.parse(old.checkedAt)>+now)return false;
    const p=vandhallaProgramme(old);
    return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions);
  };
  return {id,url:vandhallaHoursUrl,through,matches,
    async collect({facility,section,source,fetchImpl}){
      if(!matches(facility,section)||source.url!==vandhallaHoursUrl)throw Error("Vandhalla programme identity changed");
      const a=reviewedArticleFingerprint(await fetchNordicSource(vandhallaHoursUrl,{fetchImpl}),vandhallaHoursUrl);
      if(a.digest!==digest)throw Error("Vandhalla public holiday timetable changed");
      return vandhallaProgramme(source);
    }};
}
