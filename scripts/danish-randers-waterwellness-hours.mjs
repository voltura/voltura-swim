import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const id="dk-water-wellness-randers";
const home="https://www.waterwellness.dk/";
const url="https://www.waterwellness.dk/priser-og-abningstider/abningstider";
const calendar="https://www.randers.dk/media/qrcptbty/feriekalender-2026-2027.pdf";
const pin=["Water&Wellness Randers","","730","Water&Wellness Randers","Viborgvej 80, 8920 Randers NV","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const checkedAt="2026-12-31T17:31:31.186Z",through="2027-01-31";
const poolName="50 m bassin",label="50 m bassin",holiday="50 m bassin – jul og nytår";
const waterOut="Opkald fra bassinet 30 minutter før afdelingen lukker.";
const day=(start,finish)=>[{start,end:finish-30}];
const ordinary=[day(360,1260),day(360,1260),day(360,1260),day(360,1260),day(360,1140),day(480,1080),day(480,1080)];
const dated={"2026-12-29":day(360,1260),"2026-12-30":day(360,1260),"2026-12-31":day(540,840),
  "2027-01-01":day(720,1080),"2027-01-02":day(480,1080),"2027-01-03":day(480,1080),"2027-01-04":day(360,1260)};
export function randersWaterwellnessProgramme(source){
  // The operator publishes separate department hours and conflicting Friday
  // wellness tables. Only the exact catalogue 50m pool is modelled here.
  const holidaySource={url:home,checkedAt:source.checkedAt};
  return {hours:[
    {kind:"swim",label:holiday,poolName,source:holidaySource,validFrom:"2026-12-29",validTo:"2027-01-04",week:Array(7).fill(null),notes:[waterOut]},
    {kind:"swim",label,poolName,source,validFrom:"2027-01-05",validTo:through,week:structuredClone(ordinary),
      notes:[waterOut,"Tiderne gælder 50-meterbassinet, ikke alle badelandets eller wellnessafdelingens faciliteter."]},
    {kind:"entry",label:"Sidste indgang ikke bekræftet",source,validFrom:"2026-12-29",validTo:through,week:Array(7).fill(null),notes:[]},
  ],exceptions:Object.entries(dated).map(([date,intervals])=>({kind:"swim",label:holiday,from:date,to:date,intervals:structuredClone(intervals)})),
  hoursSupplement:{url:home,checkedAt:source.checkedAt}};
}
function owned(section,now){
  const old=section.sources?.hours,supplement=section.sources?.hoursSupplement;
  if(old?.url===home&&old.checkedAt===""&&!supplement&&!section.hours.length&&!section.exceptions.length)return true;
  if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now)return false;
  const p=randersWaterwellnessProgramme(old);
  return same(p.hours,section.hours)&&same(p.exceptions,section.exceptions)&&same(p.hoursSupplement,supplement);
}
const fail=message=>{throw Error("Water & Wellness Randers: "+message);};
async function exact(address,mime,fetchImpl,format="text"){
  const r=await fetchSourceResponse(address,{signal:AbortSignal.timeout(12000)},(u,o)=>{
    if(u.href!==address)fail("source redirect");return fetchImpl(u.href,o);
  });
  if(r.status!==200||r.url!==address||r.headers.get("content-type")?.split(";")[0].toLowerCase()!==mime){await r.body?.cancel();fail("source unavailable");}
  return readSourceResponse(r,format);
}
export function randersWaterwellnessRoute(facility,now){
  if(facility.id!==id||+now<Date.parse(checkedAt)||local.format(now)>through)return;
  const matches=(f,s)=>f.id===id&&f.sections.length===1&&f.sections[0]===s&&s.id===id&&s.website===home&&
    matchesNordicReviewPin(f,s,pin)&&!s.closure&&!s.memberSwimming&&!s.nonPublicAccess&&!s.notices?.length&&
    !s.holidays?.length&&!s.sources.specialHours&&s.pools.length===1&&s.pools[0].name===poolName&&s.pools[0].kind==="lap"&&
    s.pools[0].length===50&&s.pools[0].lanes===8&&!s.pools[0].restricted&&owned(s,now);
  return {id,url,through,matches,async collect({facility,section,source,fetchImpl}){
    if(!matches(facility,section)||source.url!==url||Date.parse(source.checkedAt)<Date.parse(checkedAt))fail("unowned destination or source date");
    const [main,schedule,pdf]=await Promise.all([exact(home,"text/html",fetchImpl),exact(url,"text/html",fetchImpl),exact(calendar,"application/pdf",fetchImpl,"bytes")]);
    const a=reviewedArticleFingerprint(main,home),b=reviewedArticleFingerprint(schedule,url),$=load(main);
    if(a.digest!=="369980fb963fb387753120bb754b1bbbbe4bd6392daba932b9e6fdb48b3146e4"||
      b.digest!=="80d5dcba2bc375b55f0a13c93bd8995779cc52edcfddba493fb6fc6c92b45918"||a.canonical!==home||b.canonical!==url||
      !$(`a[href="${url}"]`).toArray().some(n=>$(n).text().includes("Åbningstider"))||
      createHash("sha256").update(pdf).digest("hex")!=="304541ed20016e1bca6903b86961afa9431f9d2d85752af8764fa2c26c8700c6")fail("dated operator timetable or municipal school calendar changed");
    return randersWaterwellnessProgramme(source);
  }};
}
