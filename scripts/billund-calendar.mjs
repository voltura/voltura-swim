import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="dk-billund-bad",url="https://billund-bad.dk/aabningstider/";
const endpoint="https://billund-bad.dk/wp-json/bb-hours/v1/week";
const pin=["Billund Bad","","530","Billund Bad","Aastvej 8, 7190 Billund","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const shift=(day,n)=>new Date(Date.parse(day+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
const monday=now=>{const day=local.format(now);return shift(day,-((new Date(day+"T00:00:00Z").getUTCDay()+6)%7));};
const address=day=>endpoint+"?date="+day;
const keys=(value,expected)=>value&&same(Object.keys(value).sort(),expected.split(" ").sort());
const fail=()=>{throw Error("Changed Billund public calendar or access terms");};
const titles={morning:{title:"Morgensvømning",subtitle:"En frisk start på dagen",closed:"Ingen morgensvømning"},
  pool:{title:"Svømmehal",subtitle:"Leg, motion og vandglæde",closed:"Lukket"},
  wellness:{title:"Wellness",subtitle:"Ro, restitution og velvære",closed:"Lukket"}};
const days=["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
const time=value=>{
  if(typeof value!=="string"||!/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(value)&&value!=="24:00")fail();
  const [h,m]=value.split(":").map(Number);return h*60+m;
};
function week(data,start){
  const thursday=shift(start,3),year=Number(thursday.slice(0,4));
  const isoWeek=1+Math.floor((Date.parse(thursday)-Date.UTC(year,0,1))/(7*86400000));
  if(!keys(data,"monday week year start end label days areas rows note")||
    data.monday!==start||data.start!==start||data.end!==shift(start,6)||data.year!==year||data.week!==isoWeek||
    typeof data.label!=="string"||!data.label.trim()||!same(data.days,days)||!same(data.areas,titles)||
    !keys(data.rows,"morning pool wellness")||!["","Juleferie"].includes(data.note))fail();
  const parsed={};
  for(const area of Object.keys(titles)){
    const rows=data.rows[area];
    if(!Array.isArray(rows)||rows.length!==7)fail();
    parsed[area]=rows.map((row,i)=>{
      if(!keys(row,"date slots override")||row.date!==shift(start,i)||typeof row.override!=="boolean"||
        !Array.isArray(row.slots)||row.slots.length>8)fail();
      const periods=row.slots.map(pair=>{
        if(!Array.isArray(pair)||pair.length!==2)fail();
        const a=time(pair[0]),b=time(pair[1]);if(a>=b)fail();
        return {start:a,end:b};
      });
      if(periods.some((p,i)=>i>0&&periods[i-1].end>p.start))fail();
      return periods;
    });
  }
  if(!same(parsed.pool,parsed.wellness))fail();
  return parsed;
}

function initial(html,start){
  const $=load(html),widgets=$("div.bb-hours[data-config]");
  // The operator renders the same calendar twice for responsive layouts.
  // Ignore only these dynamic widgets when checking surrounding visitor terms.
  if(widgets.length!==2||$("link[rel=canonical]").attr("href")!==url||
    $("script#bb-hours-front-js").attr("src")!=="https://billund-bad.dk/wp-content/plugins/billund-bad-aabningstider/assets/front.js?ver=1.1.0"||
    widgets.toArray().some(el=>$(el).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length||
      $(el).parents().add(el).toArray().some(node=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style")??""))))fail();
  const visitorTerms=$("p").toArray().map(el=>$(el).text().replace(/\s+/gu," ").trim())
    .filter(text=>text.startsWith("Du kan se vores åbningstider"));
  if(!same(visitorTerms,["Du kan se vores åbningstider nedenfor. Bemærk at lukketiden er den tid man bliver fløjtet op, også har man 15 minutter til at blive færdig.",
    "Du kan se vores åbningstider neden for. Bemærk at lukketiden er den tid man bliver fløjtet op, også har man 15 minutter til at blive færdig."]))fail();
  const configs=widgets.toArray().map(el=>JSON.parse($(el).attr("data-config")));
  if(!same(configs[0],configs[1])||!keys(configs[0],"endpoint initial lang")||
    configs[0].endpoint!==endpoint||configs[0].lang!=="da")fail();
  widgets.replaceWith("<div>Billund public calendar</div>");
  if(reviewedArticleFingerprint($.html(),url).digest!=="01542a76f6ee552602c8e47f87d92966e68a890c7888865a5502a1c0cac58954")fail();
  week(configs[0].initial,start);
  return configs[0].initial;
}
const cutoff="Lukketiden er tidspunktet for opråb fra vandet; derefter 15 minutter til at blive færdig.";
export function parseBillundCalendar(html,source,venue,nextText){
  if(venue!==id||source.url!==url||!Number.isFinite(Date.parse(source.checkedAt)))fail();
  const start=monday(new Date(source.checkedAt)),next=shift(start,7);
  const records=[initial(html,start),JSON.parse(nextText)],hours=[],exceptions=[];
  for(const [i,data] of records.entries()){
    const validFrom=i?next:start,validTo=shift(validFrom,6),slots=week(data,validFrom);
    const proof=i?{url:address(next),checkedAt:source.checkedAt}:source;
    const common={validFrom,validTo,source:proof};
    hours.push({label:titles.morning.title,kind:"swim",week:slots.morning,notes:[cutoff],...common},
      {label:"Svømmehal/Wellness",kind:"swim",week:slots.pool,notes:[cutoff],...common},
      {label:"Billetsalg – sidste adgang ikke oplyst",kind:"entry",week:Array(7).fill(null),notes:[],...common});
    // Explicit all-area irregular closures supersede the corresponding
    // old unconfirmed holiday dates. Ordinary closed weekdays need no override.
    for(const [d,row] of data.rows.pool.entries())if(row.override&&data.rows.morning[d].override&&
      data.rows.wellness[d].override&&!slots.pool[d].length&&!slots.morning[d].length) {
      exceptions.push({from:row.date,to:row.date,kind:"swim",intervals:[]});
    }
  }
  return {hours,exceptions,hoursSupplement:{url:address(next),checkedAt:source.checkedAt}};
}
export function billundRoute(facility,now){
  if(facility.id!==id||local.format(now)<"2026-12-31")return;
  const start=monday(now),extraUrl=address(shift(start,7));
  return {id,url,extraUrl,
    matches(f,s){return f.sections.length===1&&s.id===id&&s.website==="https://billund-bad.dk/"&&
      matchesNordicReviewPin(f,s,pin)&&!f.upcoming&&!s.closure&&!s.nonPublicAccess&&!s.memberSwimming&&
      !s.reservationOnly&&!s.holidays.length&&!s.notices.length&&!s.sources.specialHours&&
      s.sources.hours.url===url&&s.hours.every(h=>[titles.morning.title,"Svømmehal/Wellness",
        "Billetsalg – sidste adgang ikke oplyst"].includes(h.label)&&
        [url,s.sources.hoursSupplement?.url].includes(h.source.url)&&
        !h.facilityOnly&&!h.bookingSlots&&!h.weeklyBookingSlots&&!h.poolName&&!h.poolLength&&!h.poolKind&&
        h.week.every(day=>!day||day.every(interval=>!interval.restricted&&!interval.publicBookable&&!interval.note)))&&
      (!s.sources.hoursSupplement||s.sources.hoursSupplement.url.startsWith(endpoint+"?date="));},
    extra({fetchImpl,html,source}){
      initial(html,start);
      if(monday(new Date(source.checkedAt))!==start)fail();
      return fetchNordicSource(extraUrl,{fetchImpl:async(destination,options)=>{
        if(destination!==extraUrl)fail();
        const response=await fetchImpl(destination,options);
        if(response.headers.has("refresh")||response.url&&response.url!==extraUrl){
          await response.body?.cancel();fail();
        }
        return response;
      }});
    },
    parse:parseBillundCalendar,
  };
}
