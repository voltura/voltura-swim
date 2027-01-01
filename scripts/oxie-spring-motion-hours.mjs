import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
const base="https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/";
const mainUrl=base+"Oppettider--priser.html";
const motionUrl=base+"Traning--motionssim/Motionssim.html";
const morningUrl=base+"Relax--avkoppling/Morgonrelax-drop-in.html";
const schoolUrl="https://malmo.se/Bo-och-leva/Utbildning-och-forskola/Grundskola/For-elever-och-vardnadshavare-i-grundskolan/Lasar-och-lov-i-grundskolan.html";
const label="Motionssimning – aktivitetsschema våren 2027";
const from="2027-01-11",to="2027-05-02";
const owner="oxievangsbadet";
const visible=html=>{const $=load(html);$("[hidden],[aria-hidden=true i],[inert],template,noscript").remove();return $;};
const exact=($,scope,text)=>$(scope).filter((_,e)=>normal($(e).text())===text);
function identity($,url,h1) {
  return $("head link[rel=canonical]").length===1&&$("head link[rel=canonical]").attr("href")===url&&
    exact($,"main h1",h1).length===1&&normal($("title").text())===h1+" - Malmö stad";
}
const cells=($,table)=>table.find("tr").toArray().map(e=>$(e).children("th,td").toArray().map(c=>normal($(c).text())));
const motionRows=[
  ["Dag","Tid"],["Måndag","09.00–11.30 och 12.30–19.00"],["Tisdag","07.00–14.30"],
  ["Onsdag","09.00–16.00"],["Torsdag","07.00–15.00 och 16.00–19.00"],["Fredag","09.00–21.00"],
];
const expectedActivityRows=[
  ["Dag","Aktivitet","Tid","Plats"],["Måndag","Babybad: Kurs","10.30–11.00","Undervisningsbassängen"],
  ["","Babybad: Drop in","11.10–11.40","Undervisningsbassängen"],["","Vattengympa*","11.45–12.30 och 19.30–20.15","Stora bassängen"],
  ["Tisdag","Morgonrelax med aufguss","07.00–08.30 (bastu till 11.00)","Hela anläggningen"],
  ["","Babybad: Kurs","13.45–14.15","Undervisningsbassängen"],["","Babybad: Drop in","14.20–14.50","Undervisningsbassängen"],
  ["","Vattengympa*","14.30–15.15","Stora bassängen"],["","Stängt för simskola*","15.30–19.30","Hela anläggningen"],
  ["","Vattengympa*","19.30–20.15","Hela anläggningen"],["Onsdag","Vattengympa*","08.15–09.00","Stora bassängen"],
  ["","Relaxkväll med motionssim (endast vuxna 18 år och äldre)","16.30–21.00","Hela anläggningen"],
  ["Torsdag","Morgonrelax med aufguss","07.00–08.30 (bastu till 11.00)","Hela anläggningen"],
  ["","Uppföljningssimskola","08.30–13.00","Halva stora bassängen"],
  ["","Minisim","16.00, 16.50, 17.40 och 18.30","Bana 4 i stora bassängen samt undervisningsbassängen"],
  ["","Cirkelgympa*","19.35–20.20","Stora bassängen"],["Fredag","Vattengympa*","08.15–09.00","Stora bassängen"],
  ["","Relax med motionssim (endast vuxna 18 år och äldre)","16.30–21.00","Hela anläggningen"],
  ["","Familjerelax (sista fredagen varje månad)","16.30–21.00","Hela anläggningen"],
];
const expectedPeriod=["Babybad och minisim: Start vecka 3. Uppehåll vecka 8 och 12 samt röda dagar.","Vattengympa: Vecka 3–17.","Relax: Vecka 2–17."];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function verifyMain(html) {
  const $=visible(html),head=exact($,"main h2","Aktivitetsschema våren 2027"),p=head.parent();
  const ordinary=exact($,"main p","Följande öppettider gäller 1 januari–31 maj och 1 september–31 december 2026. Under sommaren gäller andra öppettider – denna sida uppdateras i samband med att sommarens öppettider börjar gälla. Avvikelser sker även under skolloven.");
  const heading=exact($,"main h3","Motionssimning"),tables=p.children("table");
  const period=exact($,"main h3","Perioder och uppehåll");
  if(!identity($,mainUrl,"Öppettider & priser")||head.length!==1||ordinary.length!==1||
    !p.is(".sv-text-portlet-content")||heading.length!==1||period.length!==1||tables.length!==2||
    !heading.next("table").is(tables.eq(1))||!head.next("p").is(p.children("p").first())||
    normal(head.next("p").text())!=="Aktivitetsschemat gäller 11 januari–2 maj 2027. Observera att vissa aktiviteter har andra startdatum och uppehåll under perioden. Aktiviteter markerade med * innebär att resten av anläggningen är stängd för allmänheten under aktiviteten."||
    !equal(cells($,tables.eq(0)),expectedActivityRows)||!equal(cells($,tables.eq(1)),motionRows)||
    !equal(period.next("ul").children("li").toArray().map(e=>normal($(e).text())),expectedPeriod))
    throw Error("Missing exact Oxie spring motion programme or restrictions");
}
function verifySchool(html) {
  const $=visible(html),year=exact($,"main h2","Läsåret 2026/2027"),
    spring=year.parent().find("h3").filter((_,e)=>normal($(e).text())==="Vårterminen");
  const dates=spring.next("p"),holidays=dates.next("h3"),list=holidays.next("ul");
  const days=list.next("h3"),study=days.next("ul");
  if(!identity($,schoolUrl,"Läsår och lov i grundskolan")||year.length!==1||spring.length!==1||
    normal(dates.text())!=="11 januari–11 juni 2027"||normal(holidays.text())!=="Lovdagar:"||
    !equal(list.children("li").toArray().map(e=>normal($(e).text())),["Sportlov 22–26 februari (vecka 8)","Påsklov 22–28 mars ( vecka 12)","7 maj (klämdag efter Kristi himmelsfärdsdagen)"])||
    normal(days.text())!=="Studiedagar:"||!equal(study.children("li").toArray().map(e=>normal($(e).text())),["9 februari","19 maj"]))
    throw Error("Missing Malmö spring school/calendar exceptions");
}
function verifyAccess(motionHtml,morningHtml) {
  const m=visible(motionHtml),r=visible(morningHtml);
  if(!identity(m,motionUrl,"Motionssim")||exact(m,"main p","Att simma är en skonsam och effektiv träning för hela kroppen. Du stärker muskulatur, förbättrar kondition och rörlighet samtidigt som det ger skön avkoppling. Du kan motionssimma på Oxievångsbadet under ordinarie öppettider.").length!==1||
    exact(m,"main p","Du kan motionssimma i Oxevångsbadets stora bassäng som är 25 meter lång och består av fyra banor. Du kommer till stora bassängen direkt när du kommer ut från omklädningsrummen.").length!==1||
    !identity(r,morningUrl,"Morgonrelax drop in")||!r("main p").toArray().some(e=>normal(r(e).text()).startsWith("Badet är öppet för alla som vill ha en lugn start på dagen.")))
    throw Error("Missing Oxie public motion / morning relaxation access");
}
export function parseOxieSpringMotion(main,school,motion,morning,stamp,today) {
  if(today<"2027-01-01"||today>to)throw Error("Inactive Oxie spring motion edition");
  verifyMain(main);verifySchool(school);verifyAccess(motion,morning);
  const win=(start,end,note)=>({start,end,...(note&&{note})});
  const early="Morgonrelax med motionssim";
  const group={label,kind:"swim",poolKind:"lap",poolLength:25,validFrom:from,validTo:to,
    week:[[win(540,690),win(750,1140)],[win(420,510,early),win(510,870)],[win(540,960)],
      [win(420,510,early),win(510,900),win(960,1140)],[win(540,990)],null,null],
    source:{url:mainUrl,checkedAt:stamp},notes:["Publicerat motionsschema för vardagar 11 januari–2 maj 2027, inte ordinarie öppettider för hela simhallen. Fredag efter 16.30 har relaxkvällar separata villkor. Insläppstider är inte bekräftade. Skollov och helgdagar kan avvika."]};
  // The ordinary timetable explicitly warns of deviations during school
  // breaks; withhold these dates instead of borrowing the old 2026 edition.
  const exceptions=[["2027-02-09","2027-02-09"],["2027-02-22","2027-02-26"],["2027-03-22","2027-03-29"]]
    .map(([from,to])=>({from,to,label,kind:"swim",unconfirmed:true}));
  return {group,exceptions,sources:{schoolCalendar:{url:schoolUrl,checkedAt:stamp},
    motionPolicy:{url:motionUrl,checkedAt:stamp},morningRelaxPolicy:{url:morningUrl,checkedAt:stamp}}};
}
const owned=g=>g.label===label&&g.kind==="swim"&&g.source?.url===mainUrl;
export async function refreshOxieSpringMotionHours(section,main,fetchOfficial,trySource,stamp,today) {
  if(section?.id!==owner)return section;
  if(main===undefined)return section; // transport fallback has original stamps
  const result={...section,hours:section.hours.filter(g=>!owned(g)),exceptions:section.exceptions.filter(e=>e.label!==label),sources:{...section.sources}};
  for(const [key,url] of [["schoolCalendar",schoolUrl],["motionPolicy",motionUrl],["morningRelaxPolicy",morningUrl]])if(result.sources[key]?.url===url)delete result.sources[key];
  if(today<"2027-01-01"||today>to||!result.hours.some(g=>g.label==="Simhall"&&g.validTo==="2026-12-31")||
    result.hours.some(g=>g.label==="Simhall"&&(!g.validTo||g.validTo>="2027-01-01")))return result;
  const valid=await trySource(mainUrl,()=>{verifyMain(main);return true;});
  if(!valid)return result;
  const [school,motion,morning]=await Promise.all([schoolUrl,motionUrl,morningUrl].map(url=>trySource(url,()=>fetchOfficial(url))));
  if([school,motion,morning].some(html=>html===undefined))return result;
  const plan=await trySource(mainUrl,()=>parseOxieSpringMotion(main,school,motion,morning,stamp,today));
  if(!plan)return result;
  // An exact whole-hall holiday/maintenance closure also closes the
  // supplementary motion programme. Without this, an inactive future
  // programme would turn an explicitly closed day into unknown.
  const closed=result.exceptions.filter(e=>e.kind==="swim"&&e.label==="Simhall"&&!e.unconfirmed&&
    Array.isArray(e.intervals)&&e.intervals.length===0).map(e=>({...e,label}));
  result.hours.push(plan.group);result.exceptions.push(...plan.exceptions,...closed);Object.assign(result.sources,plan.sources);
  return result;
}
