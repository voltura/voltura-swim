import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse } from "./source-response.mjs";

export const nittedalUrl = "https://www.nittedal.kommune.no/artikkel/folkebadet";
const calendarId = "d391e62131273ed51df152eeb823cb23ecc9ffe81bbdfb0786f041f2ee637143@group.calendar.google.com";
export const nittedalCalendar = "https://calendar.google.com/calendar/ical/" + encodeURIComponent(calendarId) + "/public/basic.ics";
const proof = "985da4ca7738af02567bd2d52f78ed20bfc2bacd46d7ec03848015088c95ec06";
const calendarProof = "9e604658e54ef826f39a54600ce4afeac68cfab83bae01bf4628253e098acf47";
const first = "2026-12-31", through = "2027-01-31";
const local = new Intl.DateTimeFormat("en-CA", {timeZone:"Europe/Oslo"});
const venues = [
  {id:"no-libadet",name:"Libadet",address:"Birkelundveien 68A, 1481 Hagan",location:[60.00711028375788,10.924530052294289],week:[[960,1260],null,null,[960,1260],null,null,null]},
  {id:"no-elvetangenbadet",name:"Elvetangenbadet",address:"Sloraveien 9, 1488 Hakadal",location:[60.11217413796914,10.849942524894919],week:[null,[960,1260],[960,1260],null,[960,1260],[660,960],[660,960]]},
];
const requireEvidence = (ok,reason) => {if(!ok) throw Error("Nittedal Folkebadet calendar needs review: "+reason);};

// Only reviewed public events can justify a public opening interval. A digest
// of their relevant scheduling properties is enough; no calendar body or
// private rental data is written to a file or published in diagnostics.
export function nittedalCalendarFingerprint(body) {
  requireEvidence(typeof body==="string"&&body.length<500000&&body.startsWith("BEGIN:VCALENDAR")&&body.trimEnd().endsWith("END:VCALENDAR"),"calendar framing");
  const unfolded=body.replace(/\r?\n[ \t]/gu,"");
  requireEvidence(/^X-WR-TIMEZONE:Europe\/Oslo\r?$/mu.test(unfolded),"calendar zone");
  const events=[...unfolded.matchAll(/BEGIN:VEVENT\r?\n([\s\S]*?)\r?\nEND:VEVENT/gu)];
  requireEvidence(events.length>0&&events.length<1000&&events.length===(unfolded.match(/^BEGIN:VEVENT\r?$/gmu)??[]).length,"events framing");
  const projected=events.flatMap(([,event])=>{
    const lines=event.split(/\r?\n/u);
    const summary=lines.filter(x=>x.startsWith("SUMMARY:"));
    requireEvidence(summary.length===1,"event summary");
    if(!/åpent|folkebad|stengt|lukket|avlyst|familiebad|voksenbad/iu.test(summary[0]))return [];
    const start=lines.find(x=>/^DTSTART[;:]/u.test(x)), rule=lines.find(x=>x.startsWith("RRULE:"));
    requireEvidence(start&&/:\d{8}(?:T\d{6}Z?)?$/u.test(start),"public event start");
    const startDate=start.match(/:(\d{8})/u)[1], until=rule?.match(/(?:^|;)UNTIL=(\d{8})/u)?.[1];
    if(rule&&until&&until<"20261229"||!rule&&startDate<"20261229"&&!lines.some(x=>/^DTEND[;:].*:(?:202612(?:29|30|31)|2027)/u.test(x)))return [];
    return [lines.filter(x=>/^(SUMMARY|DTSTART|DTEND|RRULE|RDATE|EXDATE|RECURRENCE-ID|STATUS|DESCRIPTION|TRANSP|DURATION)[;:]/u.test(x)).sort()];
  });
  const digest=createHash("sha256").update(JSON.stringify(projected.sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),"en")))).digest("hex");
  return {digest,count:projected.length};
}

function verifyLinkedArticle(html) {
  const article=reviewedArticleFingerprint(html,nittedalUrl);
  requireEvidence(article.digest===proof&&(!article.canonical||article.canonical===nittedalUrl),"changed municipal edition");
  const $=load(html), links=$('a[href*="calendar.google.com"]').toArray();
  requireEvidence(links.length===2&&links.every(n=>{
    const url=new URL($(n).attr("href"));
    return url.origin==="https://calendar.google.com"&&url.pathname==="/calendar/u/0/embed"&&url.searchParams.get("src")===calendarId&&url.searchParams.get("ctz")==="Europe/Oslo";
  }),"municipal calendar link");
}
export function nittedalProgramme(id,source) {
  const venue=venues.find(v=>v.id===id);
  requireEvidence(venue,"venue identity");
  const base=(kind,offset,label)=>({kind,label,validFrom:first,validTo:through,week:venue.week.map(w=>w?[{start:w[0],end:w[1]-offset}]:[]),source,
    notes:["Folkebadets publiserte kalender; kommunens daterte julemelding gjelder foran kalenderen. Enkelte deler av bassenget kan være delt med grupper. Sjekk operatørens siste melding før avreise."]});
  const hours=[base("swim",0,"Publikumsbad"),base("entry",30,"Siste innslipp")];
  const exceptions=hours.flatMap(h=>[
    {kind:h.kind,from:first,to:"2027-01-02",intervals:[]},
    {kind:h.kind,from:"2027-01-03",to:"2027-01-03",intervals:id==="no-elvetangenbadet"?[{start:660,end:h.kind==="entry"?930:960}]:[]}
  ]);
  return {hours,exceptions,hoursSupplement:{url:nittedalCalendar,checkedAt:source.checkedAt}};
}
export function parseNittedalCalendar(html,calendar,id,source) {
  verifyLinkedArticle(html);
  requireEvidence(nittedalCalendarFingerprint(calendar).digest===calendarProof,"changed public event schedule");
  return nittedalProgramme(id,source);
}
async function readCalendar(fetchImpl) {
  const response=await fetchSourceResponse(nittedalCalendar,{signal:AbortSignal.timeout(16000),headers:{"Accept":"text/calendar"}},(url,options)=>fetchImpl(url.href,options));
  requireEvidence(response.status===200&&response.url===nittedalCalendar&&/^text\/calendar(?:;|$)/iu.test(response.headers.get("content-type")??""),"public calendar response");
  // Deliberately do not use readSourceResponse; its audit body channel is
  // intended for source triage, whereas this feed also contains rentals.
  const reader=response.body?.getReader();
  requireEvidence(reader,"calendar body");
  const chunks=[];let total=0;
  try {for(let item=await reader.read();!item.done;item=await reader.read()){
    total+=item.value.length;
    if(total>500000){await reader.cancel();requireEvidence(false,"calendar exceeds limit");}
    chunks.push(item.value);
  }}finally{reader.releaseLock();}
  return new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(chunks,total));
}
export function nittedalCalendarRoute(facility,now) {
  const venue=venues.find(v=>v.id===facility.id);
  if(!venue||local.format(now)<first)return;
  return {id:venue.id,through,url:key=>key===venue.id?nittedalUrl:undefined,extraUrl:nittedalCalendar,filtersWhenUnmatched:true,
    matches(f,s){
      if(f.id!==venue.id||f.name!==venue.name||f.operator!=="Nittedal kommune"||f.municipalityCode!=="3232"||f.sections.length!==1||
        f.upcoming||s.id!==f.id||s.name!==f.name||s.website!==nittedalUrl||s.environment!=="indoor"||s.address!==venue.address||!same(s.location,venue.location)||
        s.reservationOnly||s.memberSwimming||s.nonPublicAccess||s.closure||s.holidays?.length||s.sources?.specialHours)return false;
      const source=s.sources?.hours;
      if(source?.url!==nittedalUrl||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+now)return false;
      const expected=nittedalProgramme(f.id,source);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions)&&same(s.sources.hoursSupplement,expected.hoursSupplement);
    },
    async collectTimetable(source,fetchImpl){
      const html=await fetchNordicSource(nittedalUrl,{fetchImpl});
      verifyLinkedArticle(html);
      const calendar=await readCalendar(fetchImpl);
      return parseNittedalCalendar(html,calendar,venue.id,source);
    }
  };
}
