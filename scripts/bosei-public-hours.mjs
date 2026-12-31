import { load } from "cheerio";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const id="dk-bosei-svoemmehal";
export const boseiUrl="https://www.bosei.dk/om-bosei/offentlig-svomning/";
export const boseiEmbed="https://bosei-svoemmehal.lovable.app/embed";
const host="https://tezgxtovggiamutmuxvs.supabase.co",ref="tezgxtovggiamutmuxvs";
const from="2026-12-21",through="2027-01-31",christmasEnd="2027-01-03";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const pin=["Bosei Svømmehal","","390","Bosei Svømmehal","Evensølundvej 5, 4720 Præstø","indoor",false];
const swimLabel="Offentlig svømning",entryLabel="Sidste indgang ikke oplyst";
const closureText="Særlige åbningstider 2026: Vi holder lukket i ugerne: 28, 29, 30, 31, 52 og 53.";
const plain=value=>value.replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[aria-hidden=true i],s,del,strike,template';
const obscured=($,node)=>$(node).closest(hidden).length||$(node).parents().addBack().filter("[style]").toArray().some(e=>
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")));
const validDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/u.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const clock=value=>{
  const m=typeof value==="string"&&/^([01]\d|2[0-3]):([0-5]\d)(?::00)?$/u.exec(value);
  if(!m)throw Error("Invalid Bosei public clock");
  return +m[1]*60 + +m[2];
};
const interval=row=>{
  if(typeof row.is_closed!=="boolean")throw Error("Bosei missing closure flag");
  if(row.is_closed){if(row.open_time!==null||row.close_time!==null)throw Error("Conflicting Bosei closure clock");return [];}
  const start=clock(row.open_time),end=clock(row.close_time);
  if(start>=end)throw Error("Invalid Bosei public interval");
  return [{start,end}];
};
function checkSource(source){
  const day=local.format(new Date(source.checkedAt));
  if(source.url!==boseiUrl||day<from||day>through)throw Error("Wrong Bosei source edition");
  return day;
}
function verifyParent(html,today) {
  const $=load(html);
  const title=$("main h1").length?$("main h1"):$("h1");
  const frame=$("iframe#bosei-status");
  if(title.length!==1||plain(title.text())!=="Offentlig svømning på Idrætshøjskolen Bosei"||
      $('link[rel="canonical"]').attr("href")!==boseiUrl||obscured($,title[0])||
      frame.length!==1||obscured($,frame[0])||!(frame.attr("src")===boseiEmbed||
        frame.attr("src")==="about:blank"&&frame.attr("data-lazy-src")===boseiEmbed&&frame.attr("data-rocket-lazyload")==="fitvidscompatible"))
    throw Error("Bosei official public status embed changed");
  const notices=$("p").filter((_,e)=>!obscured($,e)&&plain($(e).text()).startsWith("Særlige åbningstider "));
  if(notices.length>1||notices.length===1&&plain(notices.text())!==closureText||
     !notices.length&&today<=christmasEnd)throw Error("Bosei static holiday notice changed");
  if($("p,h2,h3").toArray().some(e=>{
    if(obscured($,e))return false;
    const text=plain($(e).text());
    return text!==closureText&&/\b(?:lukket|lukning|aflyst|lukkedage)\b/iu.test(text)&&
      /(?:\b(?:i dag|indtil|december|januar|midlertidig)\b|\d{1,2}[./]\d{1,2})/iu.test(text);
  }))throw Error("Bosei competing visible operating notice");
  return Boolean(notices.length);
}
function getBundle(html) {
  const $=load(html);
  const script=$('script[type="module"][src]').filter((_,e)=>/^\/assets\/index-[A-Za-z0-9_-]+\.js$/u.test($(e).attr("src")));
  if(plain($("head > title").text())!=="Bosei Svømmehal - Åbningstider"||script.length!==1)
    throw Error("Bosei public embed script identity changed");
  return new URL(script.attr("src"),boseiEmbed).href;
}
function getPublicKey(js) {
  // The explicitly public application uses an anonymous Supabase client.
  // Read its published config in memory; never store the key, request a
  // privileged token, follow redirects with it, or use a write endpoint.
  const found=[...js.matchAll(/"https:\/\/tezgxtovggiamutmuxvs\.supabase\.co",[$\w]+="(eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)"/gu)];
  if(found.length!==1||!['.from("opening_hours").select("day_of_week, open_time, close_time, is_closed")',
      '.from("holiday_hours").select("*")','.from("closure_periods").select("*")',
      '.from("pool_status").select("*")'].every(x=>js.includes(x)))throw Error("Bosei public application contract changed");
  const key=found[0][1],payload=JSON.parse(Buffer.from(key.split(".")[1],"base64url").toString("utf8"));
  if(payload.role!=="anon"||payload.ref!==ref)throw Error("Bosei client is not the reviewed anonymous public client");
  return key;
}
async function exact(url,mime,fetchImpl,headers={}) {
  const response=await fetchSourceResponse(url,{headers:{accept:mime,...headers},signal:AbortSignal.timeout(10000)},(destination,options)=>{
    if(destination.href!==url)throw Error("Bosei public source redirected");
    return fetchImpl(destination.href,options);
  });
  const type=response.headers.get("content-type")?.split(";")[0].trim();
  if(response.url!==url||response.status!==200||
      !(mime==="text/javascript" ? ["text/javascript","application/javascript"].includes(type) : type===mime)){
    await response.body?.cancel();throw Error("Bosei public source unavailable");
  }
  return readSourceResponse(response,mime==="application/json"?"json":"text");
}
const queries={
  opening_hours:"select=day_of_week,open_time,close_time,is_closed&order=day_of_week",
  holiday_hours:"select=holiday_date,open_time,close_time,is_closed&holiday_date=gte."+from+"&holiday_date=lte."+through+"&order=holiday_date",
  closure_periods:"select=start_date,end_date&end_date=gte."+from+"&start_date=lte."+through+"&order=start_date",
  pool_status:"select=is_manually_overridden,manual_status,updated_at&id=eq.00000000-0000-0000-0000-000000000001",
};
export function boseiProgramme(source,records,staticClosure) {
  const today=checkSource(source);
  const {opening_hours:weekly,holiday_hours:holidays,closure_periods:periods,pool_status:status}=records;
  if(!Array.isArray(weekly)||weekly.length!==7||new Set(weekly.map(r=>r.day_of_week)).size!==7||
    weekly.some(r=>!Number.isInteger(r.day_of_week)||r.day_of_week<0||r.day_of_week>6)||
    !Array.isArray(holidays)||!Array.isArray(periods)||!Array.isArray(status)||status.length!==1)
    throw Error("Incomplete Bosei public timetable");
  const week=[1,2,3,4,5,6,0].map(day=>interval(weekly.find(r=>r.day_of_week===day)));
  const override=new Map();
  for(const row of holidays){
    const d=row.holiday_date;
    if(!validDate(d)||d<from||d>through||override.has(d))throw Error("Invalid Bosei holiday date");
    override.set(d,interval(row));
  }
  const confirmedPeriods=[];
  for(const row of periods){
    if(!validDate(row.start_date)||!validDate(row.end_date)||row.start_date>row.end_date||
        row.end_date<from||row.start_date>through)throw Error("Invalid Bosei closure period");
    confirmedPeriods.push([row.start_date,row.end_date]);
  }
  if(staticClosure){
    // Published 2026 ISO weeks 52 and 53 span 21 December to 3 January.
    if(today<=christmasEnd&&!confirmedPeriods.some(([a,b])=>a<=from&&b>=christmasEnd))
      throw Error("Bosei static and live holiday schedules disagree");
    confirmedPeriods.push([from,christmasEnd]);
  }
  for(const [a,b] of confirmedPeriods)for(let date=a<from?from:a;date<=b&&date<=through;
    date=new Date(Date.parse(date)+86400000).toISOString().slice(0,10)){
    if(override.get(date)?.length)throw Error("Conflicting Bosei holiday opening and closure");
    override.set(date,[]);
  }
  const state=status[0];
  if(typeof state.is_manually_overridden!=="boolean"||!Number.isFinite(Date.parse(state.updated_at))||Date.parse(state.updated_at)>Date.parse(source.checkedAt)+300000||
      state.is_manually_overridden&&!["open","closed"].includes(state.manual_status))
    throw Error("Invalid Bosei manual status");
  // A live manual override does not establish a full-day interval or
  // closing time. Do not promise ordinary access for today's date.
  if(state.is_manually_overridden)override.set(today,null);
  const supplement={url:boseiEmbed,checkedAt:source.checkedAt};
  const hours=[
    {kind:"swim",label:swimLabel,week,source,validFrom:from,validTo:through,facilityOnly:true,notes:[]},
    {kind:"entry",label:entryLabel,week:week.map(slots=>slots.length?null:[]),source,validFrom:from,validTo:through,notes:[]},
  ];
  const exceptions=[...override].sort(([a],[b])=>a.localeCompare(b)).flatMap(([day,slots])=>[
    {from:day,to:day,kind:"swim",label:swimLabel,source:supplement,...(slots===null?{unconfirmed:true}:{intervals:slots})},
    {from:day,to:day,kind:"entry",label:entryLabel,source:supplement,...(slots===null||slots.length?{unconfirmed:true}:{intervals:[]})},
  ]);
  return {hours,exceptions,hoursSupplement:supplement};
}
export async function collectBosei({source,fetchImpl}) {
  const today=checkSource(source);
  const staticClosure=verifyParent(await exact(boseiUrl,"text/html",fetchImpl),today);
  const bundle=getBundle(await exact(boseiEmbed,"text/html",fetchImpl));
  const key=getPublicKey(await exact(bundle,"text/javascript",fetchImpl));
  const pairs=await Promise.all(Object.entries(queries).map(async([table,query])=>[table,
    await exact(host+"/rest/v1/"+table+"?"+query,"application/json",fetchImpl,{apikey:key,Authorization:"Bearer "+key})]));
  return boseiProgramme(source,Object.fromEntries(pairs),staticClosure);
}
export function boseiPublicHoursRoute(facility,now) {
  const day=local.format(now);
  if(facility.id!==id||day<from||day>through)return;
  return {id,url:boseiUrl,extraUrl:boseiEmbed,through,collect:collectBosei,
    matches(f,s){
      if(f.id!==id||s.id!==id||f.sections.length!==1||s.website!==boseiUrl||s.closure||s.reservationOnly||s.memberSwimming||
        s.nonPublicAccess||!matchesNordicReviewPin(f,s,pin)||s.sources.hours.url!==boseiUrl)return false;
      const source=s.sources.hours,supp=s.sources.hoursSupplement;
      if(!s.hours.length&&!s.exceptions.length)return !source.checkedAt&&!supp;
      return Boolean(source.checkedAt)&&supp?.url===boseiEmbed&&supp.checkedAt===source.checkedAt&&
        s.hours.length===2&&s.hours[0].label===swimLabel&&s.hours[1].label===entryLabel&&
        s.hours.every(h=>h.source?.url===boseiUrl&&h.source.checkedAt===source.checkedAt&&h.validFrom===from&&h.validTo===through)&&
        s.exceptions.every(e=>[swimLabel,entryLabel].includes(e.label)&&e.source?.url===boseiEmbed&&e.source.checkedAt===source.checkedAt);
    }};
}
