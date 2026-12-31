import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {danishFinalLocalRoute,parseDanishFinalLocalRenewal,verifyVardeSchoolCalendar} from "./danish-final-local-renewals.mjs";
const id="dk-oelgod-svoemmehal",url="https://www.oelgod-hallerne.dk/svm/bningstider1";
const image="https://www.oelgod-hallerne.dk/uploads/aJv4u7Ds/480x0_480x0/Julen2026ny__msi___jpg.webp";
const checkedAt="2026-12-31T11:12:46.876Z",through="2027-01-31";
const label="Juleprogram – offentlig svømning",from="2026-12-21",to="2027-01-03";
const pin=["Ølgod Svømmehal","","573","Ølgod Svømmehal","Skolegade 18, 6870 Ølgod","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const ordinaryUnknown=()=>[...["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"].map(date=>({from:date,to:date,kind:"swim",unconfirmed:true})),
  {from:"2027-01-02",to:"2027-01-03",kind:"swim",unconfirmed:true}];
const slot=(start,end)=>({start,end});
const open=(date,...intervals)=>({from:date,to:date,label,kind:"swim",intervals});
const closed=date=>({from:date,to:date,kind:"swim",intervals:[]});
export function oelgodPosterProgramme(regular,source){
  return {hours:[...structuredClone(regular.hours),{kind:"swim",label,facilityOnly:true,
    week:Array(7).fill(null),validFrom:from,validTo:to,source:{url:image,checkedAt:source.checkedAt},
    notes:["Annonceret åbningstid. Juleplakaten oplyser ikke særskilt opkald fra bassinet eller sidste adgang. Tirsdag aften er der normalt aldersbegrænsning fra 19.40; juleplakaten bekræfter ikke aldersreglen.",
      "Plakaten angiver tirsdag 29/1 i decemberkolonnen; datoen vises som ubekræftet."]}],
    exceptions:[
      open("2026-12-21",slot(360,480),slot(810,960)),
      open("2026-12-22",slot(360,480),slot(1080,1230)),
      open("2026-12-23",slot(360,480),slot(810,960)),
      open("2026-12-24",{start:600,end:780,note:"Gratis adgang ifølge juleplakaten."}),
      closed("2026-12-25"),closed("2026-12-26"),
      open("2026-12-27",slot(810,960)),open("2026-12-28",slot(360,480),slot(810,960)),
      {from:"2026-12-29",to:"2026-12-29",kind:"swim",label,unconfirmed:true},
      open("2026-12-30",slot(360,480),slot(810,960)),
      open("2026-12-31",slot(600,780)),closed("2027-01-01"),
      open("2027-01-02",slot(420,540),slot(810,960)),
      open("2027-01-03",slot(810,960)),
    ],hoursSupplement:regular.hoursSupplement};
}
function previousOwner(f,s,now){
  const old=danishFinalLocalRoute(f,now);
  if(!old||s.sources?.specialHours)return false;
  if(old.matches(f,s)&&s.hours.length===4&&same(s.exceptions,ordinaryUnknown()))return true;
  if(s.hours.length!==5)return false;
  const base={...s,hours:s.hours.slice(0,4),exceptions:ordinaryUnknown()};
  const candidate={...f,sections:[base]};
  if(!old.matches(candidate,base))return false;
  const expected=oelgodPosterProgramme({hours:base.hours,hoursSupplement:base.sources.hoursSupplement},s.sources.hours);
  return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions)&&same(s.sources.hoursSupplement,expected.hoursSupplement);
}
export async function verifyOelgodPoster(html,fetchImpl){
  const $=load(html),n=$("img[src]").filter((_,e)=>{
    try{return new URL($(e).attr("src"),url).href===image;}catch{return false;}
  });
  if(n.length!==1||n.attr("srcset")||n.closest("picture").length||n.closest("[hidden],[inert],[aria-hidden=true i],template").length||
      n.parents().addBack().toArray().some(e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(e).attr("style")??""))||
      !/Skolegade\s*18\s*6870\s*Ølgod/u.test($("footer").text()))
    throw Error("Ølgod current holiday poster is not visible at the exact venue");
  const r=await fetchSourceResponse(image,{signal:AbortSignal.timeout(10000)},(dest,o)=>{
    if(dest.href!==image)throw Error("Ølgod poster redirected");return fetchImpl(dest.href,o);
  });
  if(!r.ok||r.headers.has("refresh")||r.headers.get("content-type")?.split(";")[0]!=="image/webp"){
    await r.body?.cancel();throw Error("Ølgod Christmas poster unavailable");
  }
  if(createHash("sha256").update(await readSourceResponse(r,"bytes")).digest("hex")!=="b32fae3aefffb0fed53fca23526996be3c237b199b277f939641f3f7a4a08e81")
    throw Error("Ølgod Christmas poster changed");
  return {name:"Ølgod Svømmehal",address:"Skolegade 18, 6870 Ølgod"};
}
export function oelgodPosterRoute(f,now){
  if(f.id!==id||+now<Date.parse(checkedAt)||local.format(now)>through)return;
  const matches=(f,s)=>f.id===id&&f.sections.length===1&&f.sections[0]===s&&s.id===id&&
    matchesNordicReviewPin(f,s,pin)&&s.website==="https://www.oelgod-hallerne.dk/"&&previousOwner(f,s,now);
  return {id,url,through,matches,async collect({facility,section,source,fetchImpl}){
    if(!matches(facility,section)||source.url!==url||Date.parse(source.checkedAt)<Date.parse(checkedAt))throw Error("Ølgod holiday ownership changed");
    const page=u=>fetchNordicSource(u,{fetchImpl});
    const html=await page(url);
    // All three evidence dependencies: current ordinary pool page,
    // municipal school calendar, and visible official dated holiday poster.
    const [calendar,identity]=await Promise.all([verifyVardeSchoolCalendar(page,fetchImpl),verifyOelgodPoster(html,fetchImpl)]);
    const regular=parseDanishFinalLocalRenewal(html,source,id,calendar);
    return {...oelgodPosterProgramme(regular,source),identity};
  },
    applyDetails(_facility,section,parsed){
      // The only admissible predecessors are exactly the earlier six
      // unconfirmed rows or this exact reviewed poster. Generic protected
      // exception merging would retain the old two-day unknown even after
      // the two distinct dates have been observed. Replace that exact
      // route-owned set only after all three fresh sources were verified.
      section.exceptions=structuredClone(parsed.exceptions);
    }};
}
