import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";

const id="no-kippermoen-idrettssenter";
const priorUrl="https://www.vefsn.kommune.no/nyhetsarkiv/nyheter-forside/2026-12-01-vare-apningstider-i-julen";
const website="https://www.fritidivefsn.no/aktivitet/svommehall/";
const owner="https://kippermoen.no/";
const fragment=owner+"masters/nav/opening.html";
const nav=owner+"scripts/nav.js?v=1774621153";
// The municipality launched this official site on 25 March 2026. Its
// opening menu calls .load('/masters/nav/' + tagName + '.html'), with
// tagName 'opening'. The pool and idrettssenter are separate panels.
const from="2026-12-31",through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const weekdays=["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
const normal=["Stengt","16.00–19.00 (Trimsvøm 19-20)","16.00–19.00","16.00–19.00","16.00–19.00","12.00-17.00","12.00-17.00"];
const holiday=[["23.12","11.00-15.00"],["24.12-26.12","Stengt"],["27.12-30.12","12.00-17.00"],["31.12-1.1","Stengt"]];
const plain=e=>e.text().replace(/\s+/gu," ").trim();
const check=(condition,reason)=>{if(!condition)throw Error("Kippermoen current programme needs review: "+reason);};
const obscured=($,element)=>$(element).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length||
  $(element).parents().addBack().filter("[style]").toArray().some(x=>
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style")));
function checkOwner(html) {
  const $=load(html);
  check($("head > title").length===1&&plain($("head > title"))==="Kippermoen Idrettssanlegg"&&
    $('head meta[property="og:url"]').length===1&&$('head meta[property="og:url"]').attr("content")===owner&&
    $('head meta[property="og:site_name"]').attr("content")==="Kippermoen idrettssenter"&&
    $("head script[src]").filter((_,e)=>$(e).attr("src")===nav).length===1&&
    $("nav#top opening").length===1&&plain($("nav#top opening"))==="Åpningstider"&&
    !obscured($,$("nav#top opening")[0])&&!$("meta[http-equiv=refresh i],base[href],[role=alert]").length,
    "official opening menu identity or script changed");
}
function checkRows(html) {
  const $=load(html),menu=$("menyboks#opening");
  check(menu.length===1&&menu.children("dragspel").length===1&&!$("script,meta[http-equiv=refresh i],[role=alert]").length,
    "opening fragment identity");
  const panels=menu.children("dragspel").children("elm");
  check(panels.length===2&&same(panels.toArray().map(e=>plain($(e).children("prima").children("txt"))),["Bassenget","Idrettssenter"]),
    "pool and centre panels changed");
  const pool=panels.eq(0),section=pool.children("secunda");
  check(pool[0].attribs.open==="true"&&section.length===1&&!obscured($,section[0])&&section.children().length===2&&
    section.children("table.normal").length===1&&section.children("table.helligdager").length===1,"pool panel or day table changed");
  const rows=table=>table.find("tr").toArray().map(e=>{
    const row=$(e),cells=row.children("td");
    check(cells.length===3&&cells.eq(0).is(".day")&&cells.eq(1).is(".time")&&cells.eq(2).is(".spacer")&&
      !plain(cells.eq(2))&&!obscured($,e)&&!obscured($,cells[0])&&!obscured($,cells[1]),"day row layout changed");
    return [plain(cells.eq(0)),plain(cells.eq(1))];
  });
  check(same(rows(section.children("table.normal")),weekdays.map((d,i)=>[d,normal[i]]))&&
    same(rows(section.children("table.helligdager")),holiday),"pool week or holiday records changed");
  check(!/avlyst|vedlikehold|midlertidig|endret åpningstid|planleggingsdag|stengt i dag/iu.test(plain(menu)),"competing operating notice");
}
const slot=(start,end)=>({start,end});
const swimException=(day,intervals)=>({from:day,to:day,kind:"swim",intervals});
function priorExceptions() {
  // Dated municipal Christmas page reviewed on Dec 18 already supplied
  // both Jan 4 and 5 planning-day closures; the newer ordinary week
  // does not rescind them. Keep those separate prior exceptions.
  return [swimException("2026-12-23",[slot(660,900)]),
    ...[24,25,26].map(d=>swimException("2026-12-"+d,[])),
    ...[27,28,29,30].map(d=>swimException("2026-12-"+d,[slot(720,1020)])),
    ...["2026-12-31","2027-01-01","2027-01-04","2027-01-05"].map(d=>swimException(d,[]))];
}
function oldProgramme(source) {
  return {hours:[{label:"Avvikende åpningstider",kind:"swim",week:Array(7).fill(null),notes:[],source}],
    exceptions:priorExceptions()};
}
function programme(source) {
  const base={source,validFrom:from,validTo:through};
  const notes=["Trimsvøm på tirsdag kl. 19–20 er en egen økt. Åpningstidene gjelder bassenget, ikke idrettssenteret.",
    "Siste innslipp er ikke oppgitt. Tidligere kommunal juleoversikt oppga stengt 4.–5. januar for planleggingsdager (kontrollert 18. desember)."];
  return {hours:[
    {label:"Bassenget",kind:"swim",week:[[],[slot(960,1140),{...slot(1140,1200),restricted:true,note:"Trimsvøm"}],
      [slot(960,1140)],[slot(960,1140)],[slot(960,1140)],[slot(720,1020)],[slot(720,1020)]],notes,...base},
    {label:"Siste innslipp ikke oppgitt",kind:"entry",week:Array(7).fill(null),notes:[],...base}
  ],exceptions:[...priorExceptions(),...priorExceptions().filter(e=>e.intervals.length===0).map(e=>({...e,kind:"entry"}))],
  hoursSupplement:{...source,url:owner}};
}
export function parseKippermoenCurrent(html,source,key,parent) {
  const day=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  check(key===id&&source.url===fragment&&day>=from&&day<=through,"edition");
  checkOwner(parent); checkRows(html); return programme(source);
}
export function kippermoenCurrentRoute(facility,now) {
  if(facility.id!==id||local.format(now)<from)return;
  return {id,url:key=>key===id?fragment:undefined,extraUrl:owner,sharedSupplement:true,through,filtersWhenUnmatched:true,
    matches(f,s) {
      const prior=s.sources?.hours;
      if(f.id!==id||f.name!=="Kippermoen folkebad"||f.operator!=="Vefsn kommune"||f.municipalityCode!=="1824"||
        f.sections.length!==1||s.id!==id||s.name!==f.name||![website,owner].includes(s.website)||s.address!=="Kippermovegen 30, 8661 Mosjøen"||
        s.environment!=="indoor"||f.upcoming||s.closure||s.reservationOnly||s.memberSwimming||s.nonPublicAccess||
        s.holidays?.length||s.notices?.length||s.sources?.specialHours||![priorUrl,fragment].includes(prior?.url)||
        !(Date.parse(prior.checkedAt)<=+now))return false;
      const expected=prior.url===priorUrl?oldProgramme(prior):programme(prior);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions)&&same(s.sources.hoursSupplement,expected.hoursSupplement);
    },
    parse:parseKippermoenCurrent
  };
}
