import {load} from "cheerio";
import {sourceChecks,readSourceResponse} from "./source-response.mjs";

export const oebroFofPortalUrl="https://aftenskole.nu/Koebenhavn/Hold/Varmtvandstraening";
const courses=[
  {id:"27130224",start:"12:30"},
  {id:"27130225",start:"13:10"},
  {id:"27130226",start:"13:50"},
];
const plain=value=>value.replace(/\s+/gu," ").trim();
const visible=(e,$)=>!e.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike").length&&
  !e.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(n).attr("style")??""));
const validDocument=($,heading)=>$("h1").length===1&&plain($("h1").text())===heading&&visible($("h1"),$)&&
  !$("base,head meta[http-equiv=refresh i]").length;

// The municipal course-publishing portal states the exact room and start date;
// the provider independently confirmed all three course identifiers during review. Project
// only reviewed course facts, not instructor/contact information or raw HTML.
export function projectOebroFofCourses(portalHtml){
  const $=load(portalHtml);
  if(!validDocument($,'"Varmtvandstræning" - Kursus i København')||
      $("head title").length!==1||plain($("head title").text())!=="Varmtvandstræning i København - aftenskole.nu")
    throw Error("FOF course page identity changed");
  for(const course of courses){
    const row=$(".classTPdiv").filter((_,e)=>plain($(e).text()).includes("Holdnr: "+course.id+" "));
    const detail=row.closest("[id^=detail_]");
    const heading=detail.prev(".row");
    const content=plain(row.text());
    if(row.length!==1||detail.length!==1||heading.length!==1||!visible(row,$)||!visible(heading,$)||
        plain(heading.text())!=="Varmtvandstræning 01-02-2027 "+course.start+" Mandag København Ø Optager løbende"||
        !content.includes("Undervisningssted: Øbro-hallen Gunnar Nu Hansens Plads 3 2100 København Ø")||
        !content.includes("Ugedag: Mandag Næste mødegang: 01-02-2027 kl. "+course.start)||
        !content.includes("Lokale: Relaxbassin Holdnr: "+course.id+" Lektioner: 11 Mødegange: 12")||
        !plain(detail.text()).includes("Kontakt kursusudbyder: FOF København og Nordsjælland"))
      throw Error("Municipal FOF course room/date changed");
  }
  return {provider:"FOF København og Nordsjælland",venue:"Øbro-hallen",address:"Gunnar Nu Hansens Plads 3, 2100 København Ø",
    room:"Relaxbassin",activity:"Varmtvandstræning",firstDate:"2027-02-01",weekday:"Mandag",meetings:12,courses:courses.map(course=>({...course}))};
}

async function readCoursePage(url,fetchImpl){
  try{
    const r=await fetchImpl(url,{headers:{accept:"text/html"},redirect:"error",signal:AbortSignal.timeout(12000)});
    sourceChecks.publish({key:new URL(url).origin+new URL(url).pathname,status:r.status,ok:r.ok});
    if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||
        (r.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!=="text/html"){
      await r.body?.cancel();throw Error("Unexpected course response");
    }
    return await readSourceResponse(r,"html");
  }catch{throw Error("FOF public course source unavailable");}
}
export async function readOebroFofCourses(url,fetchImpl=fetch){
  if(url!==oebroFofPortalUrl)throw Error("Wrong FOF course source");
  const portal=await readCoursePage(url,fetchImpl);
  return Buffer.from(JSON.stringify(projectOebroFofCourses(portal)));
}
