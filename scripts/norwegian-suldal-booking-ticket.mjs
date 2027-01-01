import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {sourceChecks} from "./source-response.mjs";
import {reviewSlot} from "./nordic-review-slots.mjs";

const id="no-suldal-bad",website="https://www.suldal-bad.no/";
const pin=["Suldal Bad","Suldal Bad","1134","Suldal Bad","Eidsjøvegen 12","indoor",false];
export const suldalBookingUrl="https://suldal.actorsmartbook.no/";
export const suldalActivitiesUrl=suldalBookingUrl+"GetActivities",suldalActivityPricesUrl=suldalBookingUrl+"GetActivityPrices";
export const suldalObserved="2027-01-01T06:26:22.704Z";
const observedStart="2027-01-03T12:00:00+01:00",observedEnd="2027-01-03T14:00:00+01:00";
const through="2027-01-31",day=86_400_000,oslo=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const rows=[
  ["Enkeltbillett Vaksen Web",185,15,"Vaksen – 200 kr"],
  ["Enkeltbillett Barn 3-15 år (t.o.m 15år) Web",120,15,"Barn 3–15 år – 135 kr"],
  ["Enkeltbillett Honnør Webb",140,15,"Honnør – 155 kr"],
  ["Enkeltbillett Skuleungdom 15-18 år Web",140,15,"Skuleungdom 15–18 år – 155 kr"],
  ["Enkeltbillett Student max 26 år Web",140,15,"Student maks 26 år – 155 kr"],
  ["Enkeltbillett Barn under 3 Web",0,15,"Barn under 3 år – 15 kr"],
];
const requestActivities=Object.freeze({ticketNumber:null,filter:Object.freeze({event_id:null,event_category_id:null,weekday:null}),showCampaign:true});
const title="Suldal Bad – priseksempel ved nettbestilling";
const scope=(start,end)=>"Enkeltbilletter på nett, "+start.slice(0,10)+" kl. "+start.slice(11,16)+"–"+end.slice(11,16);
const terms=(start,end)=>[
  "Daterte priser for "+start.slice(0,10)+" kl. "+start.slice(11,16)+"–"+end.slice(11,16)+". Prisene inkluderer nettbestillingens obligatoriske serviceavgift på 15 kr per billett.",
  "Operatøren legger ut helge- og feriebilletter omtrent én uke på forhånd. Priseksemplet er ikke en reservasjon eller garanti om samme pris eller ledig plass ved drop-in.",
];
export const suldalBookingOffer=(at,start,end)=>({url:suldalBookingUrl,checkedAt:at,title,scope:scope(start,end),prices:rows.map(r=>r[3]),terms:terms(start,end)});
const due=at=>Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(suldalObserved)&&oslo.format(new Date(at))<=through;
const identity=(f,s)=>f?.id===id&&s?.id===id&&f.sections.length===1&&s.website===website&&matchesNordicReviewPin(f,s,pin)&&!f.upcoming&&!s.nonPublicAccess&&!s.memberSwimming;

function validWindow(at,start,end){
  const p=/^2027-(?:01|02)-\d{2}T\d{2}:\d{2}:00\+01:00$/u,from=Date.parse(start),to=Date.parse(end),checked=Date.parse(at);
  return p.test(start)&&p.test(end)&&Number.isFinite(from)&&Number.isFinite(to)&&
    oslo.format(new Date(from))===start.slice(0,10)&&oslo.format(new Date(to))===end.slice(0,10)&&
    start.slice(0,10)===end.slice(0,10)&&from>checked+day&&from<=checked+8*day&&to>from&&to-from<=4*3600000;
}
function owns(s,at){
  if(s.id!==id||s.name!==pin[3]||s.address!==pin[4]||s.website!==website||s.environment!==pin[5]||s.reservationOnly||s.memberSwimming||s.nonPublicAccess)return false;
  const prior=s.admission??[];
  if(!prior.length)return true;
  if(prior.length!==1)return false;
  const [a]=prior;
  if(a.url!==suldalBookingUrl||a.title!==title||!Number.isFinite(Date.parse(a.checkedAt))||Date.parse(a.checkedAt)>Date.parse(at))return false;
  const m=/^Enkeltbilletter på nett, (2027-(?:01|02)-\d{2}) kl\. (\d{2}:\d{2})–(\d{2}:\d{2})$/u.exec(a.scope);
  if(!m)return false;
  const start=m[1]+"T"+m[2]+":00+01:00",end=m[1]+"T"+m[3]+":00+01:00";
  return validWindow(a.checkedAt,start,end)&&same(a,suldalBookingOffer(a.checkedAt,start,end));
}
export function applySuldalBookingObservation(f,s,entry,checkedAt){
  if(!due(checkedAt)||Date.parse(checkedAt)-Date.parse(suldalObserved)>=day||
    !validWindow(suldalObserved,observedStart,observedEnd)||!identity(f,s)||!identity(entry?.facility,entry?.section)||
    !owns(s,suldalObserved)||s.admission?.length)return false;
  s.admission=[suldalBookingOffer(suldalObserved,observedStart,observedEnd)];return true;
}
export function applySuldalBookingTariff(s,urls,checkedAt,verified){
  if(!same(urls,[suldalBookingUrl])||!due(checkedAt)||!owns(s,checkedAt)||verified?.checkedAt!==checkedAt||
    !validWindow(checkedAt,verified.start,verified.end)||!same(verified.offer,suldalBookingOffer(checkedAt,verified.start,verified.end)))return false;
  s.admission=[structuredClone(verified.offer)];return true;
}
export function suldalTariffRoute(f,now,plan){
  const s=f.sections?.[0],at=now.toISOString();
  if(!due(at)||!identity(f,s)||!owns(s,at))return;
  if(plan){plan(id,"admission","suldalBookingTariff",suldalBookingUrl,undefined,through);return;}
  if(reviewSlot(at)%24!==17||s.admission?.length&&Date.parse(at)-Date.parse(s.admission[0].checkedAt)<12*3600000)return;
  return [suldalBookingUrl];
}

export function verifySuldalOperator(html){
  const x=reviewedArticleFingerprint(html,website),$=load(html);
  const links=$("a[href]").filter((_,e)=>["https://suldal.actorsmartbook.no",suldalBookingUrl].includes($(e).attr("href"))&&$(e).text().trim()==="Kjøp billett");
  if(x.title!=="Eit bad for alle | Suldal Bad"||x.canonical!==website||
     !x.text.includes("Billettar blir lagt ut sirka ei veke på førehand")||
     !x.text.includes("*På vanlege vekedagar er det dropp-inn som alltid")||links.length!==2||
     links.toArray().some(e=>$(e).closest("[hidden],[aria-hidden=true i],template,s,del,strike,[inert]").length||
       $(e).parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(n).attr("style")??"")))||
     $("base,meta[http-equiv=refresh i]").length)throw Error("Changed Suldal public booking crosswalk");
}
export function selectSuldalActivity(data,at){
  if(data?.loggedin!==false||!Array.isArray(data.activities)||!data.activities.length||data.activities.length>80)
    throw Error("Changed logged-out public booking listing");
  const valid=data.activities.filter(a=>a?.EventID===46&&a.EventTypID===24&&a.EventType==="2"&&a.EventTypeName==="Enkeltbillett"&&
    a.EventTypeGroupName==="Billett"&&a.EventCategoryID===6&&a.EventAnlaggningID===1&&a.AnlaggningNamn==="Suldal"&&
    a.SectionName==="Hele bassenget 3/3"&&a.EventName==="Enkeltbilletter"&&a.EventName2===""&&a.EventNames==="Enkeltbilletter"&&
    a.EventStatus===3&&a.HasNumberedSection===0&&a.InterestQueue===false&&a.GroupEvent===true&&a.SingleBookingOccupied===false&&
    a.isWholeDayActivity===false&&Number.isSafeInteger(a.EventDateID)&&a.EventDateID>0&&Number.isSafeInteger(a.AmountLeft)&&a.AmountLeft>0&&
    Number.isSafeInteger(a.BookableAmount)&&a.BookableAmount>=a.AmountLeft&&validWindow(at,a.DateStart,a.DateEnd)&&
    // A further 12 h beyond the display TTL allows ordinary collection delays.
    Date.parse(a.DateStart)>Date.parse(at)+36*3600000&&
    a.DateStart.slice(11,16)===a.StartTime&&a.Duration===(Date.parse(a.DateEnd)-Date.parse(a.DateStart))/60000&&
    Number.isFinite(Date.parse(a.onlineDate))&&Date.parse(a.onlineDate)<=Date.parse(at)&&a.offlineDate===a.DateStart)
    .sort((a,b)=>Date.parse(a.DateStart)-Date.parse(b.DateStart));
  const first=valid[0];
  if(!first||data.activities.filter(a=>a?.EventDateID===first.EventDateID).length!==1||
    valid.filter(a=>a.DateStart===first.DateStart).length!==1)throw Error("No unique currently bookable Suldal single-ticket example with visibility margin");
  // Only the exact public occurrence ID and time are retained.
  return {id:first.EventDateID,start:first.DateStart,end:first.DateEnd};
}
export function verifySuldalPrices(data){
  if(!Array.isArray(data)||data.length!==rows.length)throw Error("Changed Suldal single-ticket price rows");
  for(const [label,base,fee] of rows){
    const sameName=data.filter(x=>x?.ArticleName===label);
    if(sameName.length!==1||sameName[0].Price!==base||sameName[0].serviceavgift1_kr!==fee||sameName[0].SectionId!==0)
      throw Error("Changed exact Suldal single-ticket audience or mandatory web fee");
  }
}
async function boundedRead(url,method,body,format,fetchImpl){
  // The only POSTs are the observed anonymous UI listing and price lookup;
  // no account, checkout, inventory reservation or cart route is called.
  const headers={accept:format==="json"?"application/json":"text/html",...(method==="POST"&&{"content-type":"application/json"})};
  const r=await fetchImpl(url,{method,headers,redirect:"error",...(body&&{body:JSON.stringify(body)}),signal:AbortSignal.timeout(10000)});
  sourceChecks.publish({key:url,status:r.status,ok:r.ok});
  const max=format==="json"?256*1024:2*1024*1024;
  if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!r.body||
    Number(r.headers.get("content-length"))>max||!(format==="json"?/^application\/json\b/iu:/^text\/html\b/iu).test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Unverified public Suldal source");
  }
  // No raw response is published to diagnostics, stored, cached or emitted.
  const reader=r.body.getReader(),parts=[];let size=0;
  try{
    for(let b=await reader.read();!b.done;b=await reader.read()){
      size+=b.value.byteLength;if(size>max){await reader.cancel();throw Error("Suldal public source exceeds bound");}parts.push(b.value);
    }
    const text=Buffer.concat(parts,size).toString("utf8");
    return format==="json"?JSON.parse(text):text;
  }finally{reader.releaseLock();}
}
export async function readSuldalBooking(at,fetchImpl=fetch,canStartSource=()=>true){
  if(!due(at))throw Error("Outside Suldal reviewed booking scope");
  if(!canStartSource())return false;
  verifySuldalOperator(await boundedRead(website,"GET",undefined,"text",fetchImpl));
  if(!canStartSource())return false;
  const activity=selectSuldalActivity(await boundedRead(suldalActivitiesUrl,"POST",requestActivities,"json",fetchImpl),at);
  if(!canStartSource())return false;
  verifySuldalPrices(await boundedRead(suldalActivityPricesUrl,"POST",{activityId:activity.id},"json",fetchImpl));
  return {checkedAt:at,start:activity.start,end:activity.end,offer:suldalBookingOffer(at,activity.start,activity.end)};
}
