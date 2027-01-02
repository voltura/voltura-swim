import {isDeepStrictEqual as same} from "node:util";
import {winterDocument} from "./nordic-winter-document.mjs";
import {isNordicReviewDestination,matchesNordicReviewPin} from "./nordic-review-destination.mjs";

const id="no-velledalen-symjehall",url="https://symjehall.satli.net/index.html";
const destination=["Velledalen Symjehall","Driftsstyret Velledalen Symjehall","1528","Velledalen Symjehall","Vallavegen 243, 6220 Straumgjerde","indoor",false];
const location=[62.291492947374394,6.646217695234489];
const title="Velledalen Symjehall. Hovedside.";
const digest="520686363cdcbadbdced82924fe97c9a3ccd7a1c9f9dc1588629206c3445ef56";
const proof="I høve opning nyttår 2027: Symjehallen har for tida tekniske problem og vil halde stengd inntil dette er fiksa. Vi kjem tilbake når vi veit meir.";
const observedAt="2027-01-02T03:38:37.018Z",through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
// The date is the observation of the ongoing status, not an asserted start
// of the fault. The collection horizon is not a reopening date.
export const velledalenClosure137={from:"2027-01-02",url,ongoing:true,
  text:"Operatøren opplyser per 2. januar 2027 at symjehallen er stengd inntil tekniske problem er retta. Ny opningsdato er ikkje oppgitt."};
const review={sectionId:id,url,website:url,destination,checkedAt:observedAt,digest};
function active(now){return Number.isFinite(+now)&&+now>=Date.parse(observedAt)&&local.format(now)<=through;}
function exactSite(f,s){return f.id===id&&s.id===id&&f.sections.length===1&&f.sections[0]===s&&
  !f.upcoming&&f.directory===url&&s.website===url&&same(s.location,location)&&matchesNordicReviewPin(f,s,destination)&&!s.nonPublicAccess&&!s.memberSwimming;}
function blankHours(s){return same(s.sources.hours,{url,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.holidays.length&&!s.notices.length&&
  !s.sources.hoursSupplement&&!s.sources.specialHours;}
export function applyVelledalenStatus137(market,f,s,entry,checkedAt){
  if(market!=="no"||!active(new Date(checkedAt))||!exactSite(f,s)||!blankHours(s)||s.closure||s.sources.status||
     !isNordicReviewDestination(market,f,s,entry,review,checkedAt)||!same(entry.section.location,location)||entry.facility.directory!==url)return false;
  s.closure=structuredClone(velledalenClosure137);s.sources.status={url,checkedAt:observedAt};return true;
}
export function velledalenStatusEvidence137(page,source,venue){
  if(venue!==id||source?.url!==url||!active(new Date(source.checkedAt))||page?.title!==title||page.canonical!==undefined||
    page.digest!==digest||!page.text.includes(proof))throw Error("Velledalen current technical closure changed");
  return {hours:[],closure:structuredClone(velledalenClosure137)};
}
export function parseVelledalenStatus137(html,source,venue){return velledalenStatusEvidence137(winterDocument(html),source,venue);}
export function velledalenStatusRoute137(facility,now){
  if(facility.id!==id||!active(now))return;
  return {id,url:()=>url,through,statusOnly:true,parse:parseVelledalenStatus137,matches(f,s){
    if(!exactSite(f,s)||!blankHours(s))return false;
    if(!s.closure&&!s.sources.status)return true;
    return same(s.closure,velledalenClosure137)&&s.sources.status?.url===url&&
      Date.parse(s.sources.status.checkedAt)>=Date.parse(observedAt)&&Date.parse(s.sources.status.checkedAt)<=+now;
  }};
}
