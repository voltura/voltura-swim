import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const facilities = [
  ["dk-lalandia-billund", "LB", "billund"],
  ["dk-lalandia-rodby", "LL", "rodby"],
  ["dk-lalandia-sondervig", "SL", "sondervig"],
];
const verifiedWindows = {
  LB: [[570,990],[570,1170],[570,1170],[570,1200],[570,1200],[570,1200],[570,1200],[570,990],[600,1170]],
  LL: [[480,930], ...Array(6).fill([540,1110]), [480,930], [540,1110]],
  SL: [[600,930], ...Array(6).fill([600,1170]), [600,930], [600,1170]],
};
const from = "2026-12-24";
const to = "2027-01-01";
const norm = value => value.replace(/\s+/gu, " ").trim();

const calendarUrl = (resortId, start = from, days = 9) => {
  const url = new URL("https://www.lalandia.dk/EventCalendarEvents");
  for (const [k,v] of Object.entries({
    startDate: start + "T11:00:00.000Z", getDays: String(days), hideClosedDays: "false",
    resortId, languageName: "da-DK", useBookingCookie: "false", showActivities: "false", showOpeningHours: "true", activitiesOnTop: "false",
  })) url.searchParams.set(k, v);
  return url.href;
};
const dateFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const dates = Array.from({ length: 9 }, (_, i) => new Date(Date.parse(from) + 86400000 * i));
const dateLabels = dates.map(date => {
  const values = Object.fromEntries(dateFormat.formatToParts(date).map(({ type, value }) => [type, value]));
  return new Set([values.weekday + " " + values.day + ". " + values.month,
    values.weekday + " " + values.day.padStart(2, "0") + ". " + values.month]);
});
const dateInDenmark = source => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));

export function parseLalandiaHolidays(html, source, id) {
  const facility = facilities.find(([key]) => key === id);
  const localDay = dateInDenmark(source);
  const $ = load(html);
  const calendar = $("section.opening-hours-events");
  const headings = calendar.children(".oh_date").toArray();
  if (!facility || source.url !== calendarUrl(facility[1]) || localDay < "2026-12-10" || localDay > to ||
      calendar.length !== 1 || headings.length !== dates.length) throw Error("Lalandia calendar or holiday edition changed");
  const exceptions = headings.map((heading, i) => {
    const labels = $(heading).find("p.dark.manchet");
    const content = $(heading).next(".opening_hours_bg");
    if (labels.length !== 1 || !dateLabels[i].has(norm(labels.text())) || content.length !== 1) {
      throw Error("Lalandia calendar date missing or out of sequence");
    }
    const rows = content.find(".opening_hours_column_wrapper").filter((_, node) => {
      const title = $(node).children(".opening_hours_column").first().find("p").first().clone();
      title.find("sup").remove();
      return norm(title.text()).replace(/\s*™$/u, "") === "The Aquadome";
    });
    const h = rows.find(".opening_hours_right p");
    const match = /^(\d{2}):([0-5]\d) - (\d{2}):([0-5]\d)$/u.exec(norm(h.text()));
    if (rows.length !== 1 || h.length !== 1 || !match) throw Error("Lalandia Aquadome hours are missing or changed");
    const [, sh, sm, eh, em] = match;
    const start = +sh * 60 + +sm;
    const end = +eh * 60 + +em;
    const [verifiedStart, verifiedEnd] = verifiedWindows[facility[1]][i];
    if (start >= end || end > 1440 || start !== verifiedStart || end !== verifiedEnd) {
      throw Error("Lalandia interval or resort fingerprint changed");
    }
    const day = dates[i].toISOString().slice(0, 10);
    return { from: day, to: day, kind: "swim", unconfirmed: true, intervals: [{ start, end, restricted: true, note: "Tjek, om der er dagsbilletter til den ønskede dato." }] };
  });
  return { hours: [{ label: "Aquadome", kind: "swim", week: Array(7).fill(null), validFrom: from, validTo: to, notes: [], source }], exceptions };
}

export const lalandiaPools = facilities.map(([id, resort, slug]) => ({
  id, url: calendarUrl(resort), parse: parseLalandiaHolidays,
  venueUrl: "https://www.lalandia.dk/da-dk/" + slug + "/ga-pa-opdagelse/aquadome",
}));


// The official public calendar gives Aquadome *operating* hours, never
// a promise that day tickets are available. Keep the bounded January
// edition separate from the holiday review and preserve its two
// overlapping dates. The operator explicitly marks all three resorts
// closed on 11–13 January; a missing/blank row is not a closure.
const januaryFrom = "2026-12-31", januaryTo = "2027-01-15";
const januaryReviewedAt = "2026-12-31T10:27:34.033Z";
const januaryDates = Array.from({length:16}, (_,i) => new Date(Date.parse(januaryFrom) + 86400000*i));
const januaryLabels = januaryDates.map(date => {
  const values = Object.fromEntries(dateFormat.formatToParts(date).map(({type,value})=>[type,value]));
  return [values.weekday+" "+values.day+". "+values.month,values.weekday+" "+values.day.padStart(2,"0")+". "+values.month];
});
const januaryWindows = {
  LB:[[570,990],[600,1170],[570,1170],[570,1050],...Array(4).fill([600,1050]),[570,1170],[570,1170],[570,930],null,null,null,[900,1170],[570,1170]],
  LL:[[480,930],[540,1110],[540,1110],[540,1020],...Array(4).fill([600,1050]),[540,1110],[540,1110],[540,930],null,null,null,[900,1110],[540,1110]],
  SL:[[600,930],[600,1170],[600,1170],[600,1020],...Array(4).fill([600,1020]),[600,1170],[600,1170],[600,870],null,null,null,[915,1170],[600,1170]],
};
const identities = {
  LB:["Lalandia Billund Aquadome","530","https://www.lalandia.dk/en/billund/go%20exploring/the%20aquadome","Ellehammers Allé 3, 7190 Billund",[55.733441,9.138285]],
  LL:["Lalandia Rødby Aquadome","360","https://www.lalandia.dk/en/rodby/go-exploring/the-aquadome","Lalandiacentret 1, 4970 Rødby",[54.666191,11.333044]],
  SL:["Lalandia Søndervig Aquadome","760","https://www.lalandia.dk/da-dk/sondervig/ga-pa-opdagelse/aquadome","Vestkystvej 2, 6950 Ringkøbing",[56.120904,8.118695]],
};
const note = "Tjek, om der er dagsbilletter til den ønskede dato.";
const makeExceptions = (days, windows) => days.map((date,i) => {
  const day = date.toISOString().slice(0,10), span = windows[i];
  return {from:day,to:day,kind:"swim",...(span ? {unconfirmed:true,intervals:[{start:span[0],end:span[1],restricted:true,note}]} : {intervals:[]})};
});
const group = (source,first,last) => ({label:"Aquadome",kind:"swim",week:Array(7).fill(null),validFrom:first,validTo:last,notes:[],source});
function ownsEdition(section,source,first,last,days,windows) {
  return source?.url === section.sources?.hours?.url && Number.isFinite(Date.parse(source?.checkedAt)) &&
    same(section.hours,[group(source,first,last)]) && same(section.exceptions,makeExceptions(days,windows));
}
function ownsJanuaryPrevious(section,resort,now) {
  const source = section.sources?.hours;
  if (!source || Date.parse(source.checkedAt)>now.getTime()) return false;
  if (!section.hours.length&&!section.exceptions.length&&!source.checkedAt) return true;
  return ownsEdition(section,{...source,url:calendarUrl(resort)},from,to,dates,verifiedWindows[resort]) ||
    ownsEdition(section,{...source,url:calendarUrl(resort,januaryFrom,16)},januaryFrom,januaryTo,januaryDates,januaryWindows[resort]);
}
function matchesJanuary(facility,section,resort,id,now) {
  const [name,code,website,address,location] = identities[resort];
  return facility.id===id&&facility.name===name&&facility.operator==="Lalandia"&&facility.municipalityCode===code&&
    facility.sections.length===1&&facility.sections[0]===section&&section.id===id&&section.name===name&&
    section.website===website&&section.address===address&&same(section.location,location)&&section.environment==="mixed"&&
    !section.reservationOnly&&!section.memberSwimming&&!section.closure&&ownsJanuaryPrevious(section,resort,now);
}
export function parseLalandiaJanuary(html,source,id) {
  const facility=facilities.find(([key])=>key===id),resort=facility?.[1];
  const local=dateInDenmark(source);
  if (!resort||source.url!==calendarUrl(resort,januaryFrom,16)||Date.parse(source.checkedAt)<Date.parse(januaryReviewedAt)||
      local<januaryFrom||local>januaryTo) throw Error("Lalandia January review date or source changed");
  const $=load(html);
  $("script,style,template,noscript,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(n.attribs.style)).remove();
  const calendar=$("section.opening-hours-events"),headings=calendar.children(".oh_date").toArray();
  if(calendar.length!==1||headings.length!==januaryDates.length)throw Error("Lalandia January calendar structure changed");
  for(const [i,heading] of headings.entries()){
    const node=$(heading),content=node.next(),window=januaryWindows[resort][i];
    if(!window){
      // The closed resort uses a different heading style from an open
      // day. Require the complete date and explicit closure text.
      if(!januaryLabels[i].includes(norm(node.text()))||content.length!==1||
        !content.hasClass("collapseall")||norm(content.text())!=="Lalandia is closed today"||
        content.find(".opening_hours_column_wrapper").length)throw Error("Lalandia explicit closure changed");
      continue;
    }
    const labels=node.find("p.dark.manchet");
    if(labels.length!==1||!januaryLabels[i].includes(norm(labels.text()))||!content.hasClass("opening_hours_bg"))
      throw Error("Lalandia January date missing or out of sequence");
    const rows=content.find(".opening_hours_column_wrapper").filter((_,row)=>{
      const title=$(row).children(".opening_hours_column").first().find("p").first().clone();
      title.find("sup").remove();
      return norm(title.text()).replace(/\s*™$/u,"")==="The Aquadome";
    });
    const h=rows.find(".opening_hours_right p"),m=/^(\d{2}):([0-5]\d) - (\d{2}):([0-5]\d)$/u.exec(norm(h.text()));
    if(rows.length!==1||h.length!==1||!m||+m[1]*60+ +m[2]!==window[0]||+m[3]*60+ +m[4]!==window[1])
      throw Error("Lalandia January interval or resort fingerprint changed");
  }
  return {hours:[group(source,januaryFrom,januaryTo)],exceptions:makeExceptions(januaryDates,januaryWindows[resort])};
}
export function lalandiaJanuaryRoute(facility,now){
  const venue=facilities.find(([id])=>id===facility.id);
  if(!venue||now<new Date(januaryReviewedAt))return;
  const [id,resort]=venue;
  const url=calendarUrl(resort,januaryFrom,16);
  // The expired holiday route must not continually fetch and reject its
  // old edition after the newer evidence expires.
  if(dateInDenmark({checkedAt:now.toISOString()})>januaryTo)return {id,url,through:januaryTo,matches:()=>false};
  return {id,url,through:januaryTo,matches:(f,s)=>matchesJanuary(f,s,resort,id,now),
    async collect({fetchImpl,source,section,facility:f}){
      if(!matchesJanuary(f,section,resort,id,now))throw Error("Lalandia existing programme not owned");
      return parseLalandiaJanuary(await fetchNordicSource(url,{fetchImpl}),source,id);
    }};
}
