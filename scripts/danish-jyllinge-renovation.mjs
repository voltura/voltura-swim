import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";

const id="dk-jyllinge-svoemmehal",url="https://jyllingehallerne.dk/aabningstider/";
const pin=["Jyllinge Svømmehal","Jyllingehallerne","265","Jyllinge Svømmehal","Planetvej 35, 4040 Jyllinge","indoor",false];
const observedAt="2027-01-01T02:50:59.418Z",through="2027-05-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const title="Åbningstider Jyllingehallerne – Jyllingehallerne- sport, svømning og kultur i Jyllinge";
const heading="Åbningstider Jyllingehallerne";
const digest="7afc84131805df95b8379fbeee304a80b58ad3a1c819b247ee4ce1a9b4bbb06c";
const proof="Svømmehallen ER MIDLERTIDIGT LUKKET PÅ GRUND AF RENOVERING; ÅBNER EFTER PLANEN I SOMMEREN 2027";
// Preserve the already published closure exactly. The last status stamp
// is stale, and the currently visible operator page still states this
// scope. 'through' is a collector revalidation boundary, NOT a reopening
// date. A changed article cannot certify either closure or reopening.
export const jyllingeRenovationClosure={
  text:"Jyllinge Svømmehal er lukket for renovering. Operatøren forventer genåbning i sommeren 2027.",
  url,from:"2026-12-07",ongoing:true,
};
function active(now){return +now>=Date.parse(observedAt)&&local.format(now)<=through;}
export function jyllingeClosureEvidence(page,source,venue){
  if(venue!==id||source?.url!==url||!Number.isFinite(Date.parse(source.checkedAt))||!active(new Date(source.checkedAt))||
    page?.title!==title||page?.canonical!==url||!same(page?.headings,[heading])||page.digest!==digest||!page.text.includes(proof))
    throw Error("Jyllinge renovation notice changed");
  return {hours:[],closure:structuredClone(jyllingeRenovationClosure)};
}
export function parseJyllingeClosure(html,source,venue){
  return jyllingeClosureEvidence(reviewedArticleFingerprint(html,url),source,venue);
}
export function danishJyllingeRenovationRoute(facility,now){
  if(facility.id!==id||!active(now))return;
  return {id,url,through,statusOnly:true,shareEvidence:true,parse:parseJyllingeClosure,matches(f,s){
    if(f.id!==id||f.sections?.length!==1||f.sections[0]!==s||s.id!==id||s.website!==url||
      !matchesNordicReviewPin(f,s,pin)||s.reservationOnly||s.memberSwimming||s.nonPublicAccess||
      s.hours.length||s.exceptions.length||s.holidays.length||s.notices?.length||s.sources?.hoursSupplement||
      !same(s.sources.hours,{url,checkedAt:""})||!same(s.closure,jyllingeRenovationClosure))return false;
    const status=s.sources.status;
    return status?.url===url&&Number.isFinite(Date.parse(status.checkedAt))&&Date.parse(status.checkedAt)<=+now;
  }};
}
