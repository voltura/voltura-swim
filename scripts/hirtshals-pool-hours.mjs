import { load } from "cheerio";
import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { fetchSourceResponse,readSourceResponse } from "./source-response.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id = "dk-hirtshals-svoemmehal";
const url = "https://hiric.dk/faciliteter/svoemmehallen/";
const label = "Offentlig svømning";
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const tidy = text => text.replace(/\s+/gu, " ").trim();
const minutes = clock => {
  const [hours, mins] = clock.split(":").map(Number);
  return hours * 60 + mins;
};

function parse(html, source, _id, extra) {
  const $ = load(html);
  $("[hidden], [aria-hidden=true i], template, script, style").remove();
  const heading = $("h1").filter((_, node) => tidy($(node).text()) === "Svømmehal og lille saunaer");
  const schedule = heading.siblings("h4");
  const admission = tidy(heading.siblings("a").text());
  if ($('link[rel="canonical"]').attr("href") !== url || heading.length !== 1 || schedule.length !== 1 ||
      !/^SKAL DU I SVØMMEHALLEN\s*BETALER DU I DØREN VED LIVREDDEN$/u.test(admission)) {
    throw new Error("Hirtshals public swim section or admission wording changed");
  }
  schedule.find("br").replaceWith("\n");
  const [title, ...lines] = schedule.text().split("\n").map(tidy).filter(Boolean);
  const waterOut = lines.indexOf('Vi kalder "op af vandet" 10-15 før lukketid.');
  if (title !== "Åbningstider" || waterOut < 1) {
    throw new Error("Hirtshals public swim hours or water-out rule changed");
  }
  const week = Array.from({ length: 7 }, () => []);
  const published = [];
  for (const row of lines.slice(0, waterOut)) {
    const match = /^(\S+) ([01]\d:[0-5]\d|2[0-3]:[0-5]\d)\s*[-–]\s*([01]\d:[0-5]\d|2[0-3]:[0-5]\d)$/u.exec(row);
    const day = days.indexOf(match?.[1]);
    if (day < 0 || week[day].length || minutes(match[3]) - minutes(match[2]) <= 15) {
      throw new Error("Invalid Hirtshals public swim timetable row");
    }
    week[day] = [{ start: minutes(match[2]), end: minutes(match[3]) - 15 }];
    published.push(`${days[day]} ${match[2]}–${match[3]}`);
  }
  // The operator publishes a 10–15 minute range. Use its earliest
  // water-out time for planning and show the advertised hours in the note.
  return {
    hours: [{ label, kind: "swim", facilityOnly: true, week, source, notes: [
      `Hallen annoncerer ${published.join(", ")}. Der kaldes op af vandet 10–15 minutter før lukketid.`,
    ] }],
    exceptions: holidayExceptions(source,extra),
    ...(extra?.verified && {hoursSupplement:{url:poster,checkedAt:source.checkedAt}}),
  };
}

const home="https://hiric.dk/";
const poster=home+"wp-content/uploads/2026/12/Julens-aabningstider-lille.jpg";
const holidayReview=Date.parse("2026-12-31T17:38:53.762Z");
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const end="2027-01-03";
const oldExceptions=()=>["2026-12-24","2026-12-31"].map(date=>({from:date,to:date,kind:"swim",label,unconfirmed:true}));
const span=(start,end)=>[{start,end:end-15}];
// The left column explicitly lists ordinary swimming and optional gus.
// The right column lists booked sauna events, not ordinary swimming.
export function hirtshalsHolidayRows(){
  const dated={
    "2026-12-20":span(630,780),"2026-12-23":span(1110,1215),"2026-12-24":[],
    "2026-12-25":[],"2026-12-26":span(600,750),"2026-12-27":span(630,780),
    "2026-12-29":span(600,720),"2026-12-30":span(1110,1215),"2026-12-31":[],
    "2027-01-01":[],"2027-01-03":span(630,780),
  };
  return Object.entries(dated).map(([date,intervals])=>({from:date,to:date,kind:"swim",label,intervals}));
}
function holidayExceptions(source,extra){
  if(Date.parse(source.checkedAt)<holidayReview)return oldExceptions();
  if(local.format(new Date(source.checkedAt))<=end){
    if(extra?.verified!==true)throw Error("Hirtshals holiday poster not revalidated");
    return hirtshalsHolidayRows();
  }
  // In later ordinary refreshes the holiday poster can disappear; keep
  // the exact already-published past closures without refreshing them.
  return extra?.historical===true?hirtshalsHolidayRows():oldExceptions();
}
async function extra({source,facility,section,html,fetchImpl=fetch}){
  const at=Date.parse(source.checkedAt);
  if(at<holidayReview)return;
  const pin=["Hirtshals Svømmehal","","860","Hirtshals Svømmehal","Halvejen 4, 9850 Hirtshals","indoor",false];
  const legacy=same(section.exceptions,oldExceptions());
  const historical=same(section.exceptions,hirtshalsHolidayRows())&&section.sources.hoursSupplement?.url===poster;
  const blank=!section.hours?.length&&!section.exceptions?.length&&section.sources.hours?.url===url&&section.sources.hours?.checkedAt==="";
  if(facility.id!==id||facility.sections.length!==1||facility.sections[0]!==section||section.id!==id||section.website!==url||
    !matchesNordicReviewPin(facility,section,pin)||section.closure||section.nonPublicAccess||section.memberSwimming||section.notices?.length||
    section.holidays?.length||section.sources.specialHours||!(legacy||historical||blank))throw Error("Hirtshals unowned holiday evidence or venue");
  const old=section.sources.hours;
  if(!blank&&(!old||old.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>at||
    !same(section.hours,parse(html,{url,checkedAt:"2026-12-11T00:00:00Z"}).hours.map(g=>({...g,source:old})))))
    throw Error("Hirtshals independent normal timetable retained");
  if(local.format(new Date(source.checkedAt))>end)return {historical};
  const read=async(address,mime,format)=>{
    const r=await fetchSourceResponse(address,{signal:AbortSignal.timeout(12000)},(u,o)=>{
      if(u.href!==address)throw Error("Hirtshals holiday source redirected");return fetchImpl(u.href,o);
    });
    if(r.status!==200||r.url!==address||r.headers.get("content-type")?.split(";")[0].toLowerCase()!==mime){await r.body?.cancel();throw Error("Hirtshals holiday source unavailable");}
    return readSourceResponse(r,format);
  };
  const [homepage,bytes]=await Promise.all([read(home,"text/html","text"),read(poster,"image/jpeg","bytes")]);
  const a=reviewedArticleFingerprint(homepage,home),$=load(homepage),image=$(`img[src="${poster}"]`);
  if(a.digest!=="4b03070891085dda3d460f4faf942694b76ce0a8eb46dd384fa87c1f5e5aa3a5"||a.canonical!==home||image.length!==1||
    image.closest("[hidden],[aria-hidden=true i],[inert],template").length||[image,...image.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(n.attr("style")??""))||
    createHash("sha256").update(bytes).digest("hex")!=="e4e8ec11f00433147af6814437706efdcda4b97132a9a1ea15b59a1c4e68d938")throw Error("Hirtshals holiday poster or operator edition changed");
  return {verified:true};
}
export const hirtshalsPool = { id, url, parse, extra };
