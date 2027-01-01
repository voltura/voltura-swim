import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays, holidayDates } from "../src/availability.ts";

const edition = "2027";
const schoolUrl = "https://www.umea.se/forskolaskolaochutbildning/grundskola/lasarstiderochlov.4.27a2de8b172da059ace1ee0.html";
const serviceRoot = "https://www.umea.se/kommunochpolitik/serviceochkvalitetsarbete/kvalitetsdeklarationer/fritidbad/";
const venueRoot = "https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/";
const owners = new Map([
  ["obbolabadet", {
    name: "Obbolabadet", page: "https://www.umea.se/obbolabadet",
    canonical: venueRoot + "obbolabadet.4.27a2de8b172da059ace1c50.html",
    service: serviceRoot + "servicenivaerobbolabadet.4.62b6e32a18c2f891142778b.html",
    previousSeason: "2026-08-17: Obbolabadet har stängt för säsongen. Tack för denna sommar!",
    seasonText: "Obbolabadet har öppet under grundskolans sommarlov, från 10 juni till och med helgen innan skolan börjar igen.",
  }],
  ["umelagun", {
    name: "Umelagun", page: "https://www.umea.se/umelagun",
    canonical: venueRoot + "umelagun.4.27a2de8b172da059ace1c6a.html",
    service: serviceRoot + "servicenivaerumelagun.4.62b6e32a18c2f89114285cd.html",
    previousSeason: "Umelagun är stängt för sommaren. Tack för denna sommar, vi ses nästa år!",
    seasonText: "Umelagun har öppet under grundskolans sommarlov, från 10 juni till och med helgen innan skolorna börjar igen.",
  }],
]);
const hidden="[hidden],[aria-hidden=true i],[inert],template,noscript";
function visiblePage(html) {
  const $=load(html);
  $(hidden).remove();
  return $;
}
const exact=($,scope,label)=>$(scope).filter((_,e)=>normal($(e).text())===label);
function identity($,canonical,title) {
  return $("link[rel=canonical]").length===1 && $("link[rel=canonical]").attr("href")===canonical &&
    exact($,"main h1",title).length===1;
}
function date(value) {
  return typeof value==="string" && /^\d{4}-\d{2}-\d{2}$/u.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0,10)===value;
}
function readSchoolDates(html) {
  const $=visiblePage(html);
  if(!identity($,schoolUrl,"Läsårstider och lov"))throw Error("Unexpected Umeå school calendar identity");
  const period=(label,term)=>{
    const h=exact($,"main h2",label), container=h.parent();
    const sub=container.find("h3").filter((_,e)=>normal($(e).text())===term);
    const p=sub.next("p");
    const text=normal(p.text());
    const m=text.match(/^Elever: (2027-\d{2}-\d{2})–(2027-\d{2}-\d{2}) *Lärare: /u);
    if(h.length!==1||sub.length!==1||p.length!==1||!m||!date(m[1])||!date(m[2])||m[1]>m[2])
      throw Error("Missing exact Grundskola pupil term dates");
    return [m[1],m[2]];
  };
  const [,springEnd]=period("Grundskola 2026/2027","Vårterminen 2027");
  const [fallStart]=period("Grundskola 2027/2028","Höstterminen 2027");
  const day=new Date(fallStart).getUTCDay();
  if(springEnd!==edition+"-06-09"||fallStart<edition+"-08-01"||fallStart>edition+"-08-31"||day<1||day>5)
    throw Error("Unexpected Umeå pupil dates for 2027 summer service plan");
  return {from:addDays(springEnd,1),to:addDays(fallStart,-day)};
}
function readService(id,html) {
  const owner=owners.get(id);
  if(!owner)throw Error("Unknown Umeå summer service");
  const $=visiblePage(html),head=exact($,"main h2","Öppettider"),season=head.next("p"),hours=season.next();
  const decision=$("main p").filter((_,e)=>/^Fastställd av fritidsnämnden 2026-11-18\.?$/u.test(normal($(e).text())));
  if(!identity($,owner.service,"Servicenivåer "+owner.name)||head.length!==1||season.length!==1||
    normal(season.text())!==owner.seasonText||decision.length!==1||
    !$("main p").toArray().some(e=>normal($(e).text()).includes("Anläggningen är öppen måndag till söndag med tid både för allmänt bad och motionssim.")))
    throw Error("Missing adopted 2027 summer service level");
  if(id==="obbolabadet"){
    if(hours.prop("tagName")!=="P"||normal(hours.text())!=="Måndag–söndag: 11.00–17.00 (avvikande öppettider midsommarhelgen).")
      throw Error("Unexpected Obbolabadet service hours or exception scope");
    return {start:660,end:1020,midUnconfirmed:true};
  }
  const lines=hours.children("li").toArray().map(e=>normal($(e).text()));
  const expected=["Badet: 10.00–19.00, midsommarafton och midsommardagen 10.00–13.00","Receptionen: 10.00–18.00","Restaurangen: 10.00–18.00","Omklädningsrummen: 10.00–18.00"];
  if(hours.prop("tagName")!=="UL"||lines.join("|")!==expected.join("|"))throw Error("Unexpected Umelagun service hours or exception scope");
  return {start:600,end:1140,midEnd:780};
}
export function parseUmeaAdoptedSummerHours(id,serviceHtml,schoolHtml,stamp,today) {
  const owner=owners.get(id);
  if(!owner||!today.startsWith(edition+"-"))throw Error("Unexpected Umeå service edition");
  const {from,to}=readSchoolDates(schoolHtml);
  const {start,end,midUnconfirmed,midEnd}=readService(id,serviceHtml);
  const source={url:owner.service,checkedAt:stamp};
  const label="Bad";
  const planNote="Beslutade servicenivåer för sommaren 2027. Kontrollera aktuella öppettider före besök.";
  const notes=[planNote];
  if(id==="umelagun")notes.push("Reception och omklädningsrum enligt servicenivåerna: 10.00–18.00.");
  const group={label,kind:"swim",validFrom:from,validTo:to,source,notes,week:Array.from({length:7},()=>[{start,end}])};
  const midsummer=holidayDates(Number(edition));
  const exceptions=midUnconfirmed
    ? [{from:midsummer.midsommarafton,to:addDays(midsummer.midsommardagen,1),kind:"swim",label,unconfirmed:true}]
    : [{from:midsummer.midsommarafton,to:midsummer.midsommardagen,kind:"swim",label,intervals:[{start,end:midEnd}]}];
  // The new service level is a scheduled season, not evidence that the site
  // has actually reopened if its operational page has not been updated by June.
  return {group,exceptions,source,schoolSource:{url:schoolUrl,checkedAt:stamp}};
}
function isPreviousSeason(id,html) {
  const owner=owners.get(id);
  if(!owner||typeof html!=="string")return false;
  const $=visiblePage(html);
  return identity($,owner.canonical,owner.name)&&exact($,"main p",owner.previousSeason).length===1&&
    exact($,"main time","2026-08-17").length===1;
}
function planOwned(group,id) {
  return group?.kind==="swim"&&group.label==="Bad"&&group.source?.url===owners.get(id)?.service&&
    group.validFrom?.startsWith(edition+"-")&&group.validTo?.startsWith(edition+"-");
}
function preservePlan(prior,id,today) {
  const group=prior?.hours?.find(x=>planOwned(x,id)&&today<x.validFrom);
  const schoolSource=prior?.sources?.schoolCalendar;
  if(!group||schoolSource?.url!==schoolUrl||!schoolSource.checkedAt)return null;
  const exceptions=prior.exceptions.filter(row=>row.kind===group.kind&&row.label===group.label&&row.from>=group.validFrom&&row.to<=group.validTo);
  return {group,exceptions,source:group.source,schoolSource};
}
function stripPlan(section,id) {
  const plans=section.hours.filter(x=>planOwned(x,id));
  if(!plans.length)return section;
  const hours=section.hours.filter(x=>!plans.includes(x)),exceptions=section.exceptions.filter(row=>!plans.some(g=>
    row.kind===g.kind&&row.label===g.label&&row.from>=g.validFrom&&row.to<=g.validTo));
  const {schoolCalendar:_school,...sources}=section.sources;
  if(sources.hours?.url===owners.get(id).service)sources.hours={url:owners.get(id).page,checkedAt:""};
  const result={...section,hours,exceptions,sources};
  if(result.closure?.url===owners.get(id).service)delete result.closure;
  return result;
}
export async function refreshUmeaAdoptedSummerHours(section,prior,mainHtml,fetchOfficial,trySource,stamp,today) {
  const id=section?.id,owner=owners.get(id);
  if(!owner)return section;
  // Do not change any positively verified current operating timetable or a
  // renovation/safety closure. The independent service plan is used only
  // while the actual operation page still explicitly identifies last season.
  let current=stripPlan(section,id);
  if(!today.startsWith(edition+"-")||current.hours.some(group=>group.kind==="swim")||
    current.closure&&!(current.closure.url===owner.page&&current.closure.text==="Stängt för säsongen"))return current;
  if(mainHtml!==undefined&&mainHtml!==null&&!isPreviousSeason(id,mainHtml))return current;
  let plan=null;
  if(typeof mainHtml==="string"){
    // The precisely identified August 2026 notice is not an unlimited
    // closure in 2027. Do not retain it if the new plan is unavailable.
    if(current.closure?.url===owner.page&&current.closure.text==="Stängt för säsongen"){
      const {closure:_old,...withoutClosure}=current;
      current={...withoutClosure,sources:{...current.sources,hours:{url:owner.page,checkedAt:""}}};
    }
    const [service,school]=await Promise.all([
      trySource(owner.service,()=>fetchOfficial(owner.service)),
      trySource(schoolUrl,()=>fetchOfficial(schoolUrl)),
    ]);
    if(service===undefined||school===undefined)plan=preservePlan(prior,id,today);
    else plan=await trySource(owner.service,async()=>parseUmeaAdoptedSummerHours(id,service,school,stamp,today));
  } else plan=preservePlan(prior,id,today);
  if(!plan||today>=plan.group.validFrom)return current;
  return {...current,hours:[...current.hours,plan.group],exceptions:[...current.exceptions,...plan.exceptions],
    closure:{from:edition+"-01-01",to:addDays(plan.group.validFrom,-1),text:"Stängt för säsongen",url:plan.source.url},
    sources:{...current.sources,hours:plan.source,schoolCalendar:plan.schoolSource}};
}
