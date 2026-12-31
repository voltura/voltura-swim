import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const id="dk-fyrtaarn-tommerup-svoemmehal",url="https://fyrtaarntommerup.dk/svoem-leg/";
const link="https://docs.google.com/document/d/1HEUvswrIVPzMR_GiizK_K8fwPxEQGbxmFud5pEOwQAY/edit?tab=t.0#heading=h.sda3kmn72gz9";
const holidayUrl="https://docs.google.com/document/d/1HEUvswrIVPzMR_GiizK_K8fwPxEQGbxmFud5pEOwQAY/mobilebasic";
const pin=["Fyrtårn Tommerup Svømmehal","Fyrtårn Tommerup","420","Fyrtårn Tommerup Svømmehal","Tallerupvej 85, 5690 Tommerup","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const from="2026-12-21",through="2027-01-03",swimLabel="Offentlig svømning",entryLabel="Sidste indgang ikke oplyst";
const rows=[
  [["Mandag","21/12"],["08:00-09:30","08:00-09:00"],["Åbent for alle","Aqua Fitness"]],
  [["Tirsdag","22/12"],[],["LUKKET"]],
  [["Onsdag 23/12"],["08:00-09:30","08:00-09:00","13:00-16:00"],["Åbent for alle","Aqua Fitness","Åbent for alle"]],
  [["24/12","25/12","26/12"],[],["LUKKET"]],
  [["Søndag","27/12"],["14:00-17:00"],["Åbent for alle"]],
  [["Mandag","28/12"],["08:00-09:30","08:00-09:00","13:00-16:00"],["Åbent for alle","Aqua Fitness","Åbent for alle"]],
  [["Tirsdag","29/12"],["06:00-09:00","13:00-16:00"],["Åbent for alle","Åbent for alle"]],
  [["Onsdag 30/12"],["08:00-09:30","08:00-09:00","13:00-16:00"],["Åbent for alle","Aqua Fitness","Åbent for alle"]],
  [["Torsdag 31/12","Fredag 1/1"],[],["LUKKET"]],
  [["Lørdag 2/1"],["07:00-12:00"],["Åbent for alle"]],
  [["Søndag 3/1"],["14:00-17:00"],["Åbent for alle"]],
];
const dates=[
  ["2026-12-21","2026-12-21"],["2026-12-22","2026-12-22"],["2026-12-23","2026-12-23"],
  ["2026-12-24","2026-12-26"],["2026-12-27","2026-12-27"],["2026-12-28","2026-12-28"],
  ["2026-12-29","2026-12-29"],["2026-12-30","2026-12-30"],["2026-12-31","2027-01-01"],
  ["2027-01-02","2027-01-02"],["2027-01-03","2027-01-03"],
];
const plain=s=>s.replace(/\s+/gu," ").trim();
const minutes=s=>{const [h,m]=s.split(":").map(Number);return h*60+m;};
function programme(source){
  const specialHours={url:holidayUrl,checkedAt:source.checkedAt};
  const hours=[
    {label:swimLabel,kind:"swim",facilityOnly:true,week:Array(7).fill(null),source,validFrom:from,validTo:through,notes:["De offentliggjorte juleåbningstider gælder kun de angivne datoer."]},
    {label:entryLabel,kind:"entry",week:Array(7).fill(null),source,validFrom:from,validTo:through,notes:[]},
  ];
  const exceptions=dates.flatMap(([from,to],i)=>{
    const intervals=rows[i][1].flatMap((slot,j)=>{
      if(rows[i][2][j]!=="Åbent for alle")return [];
      const [start,end]=slot.split("-").map(minutes);return [{start,end}];
    });
    return [
      {from,to,kind:"swim",source:specialHours,intervals},
      {from,to,kind:"entry",source:specialHours,...(intervals.length?{unconfirmed:true}:{intervals:[]})},
    ];
  });
  return {hours,exceptions,hoursSupplement:specialHours};
}
function visible($,e){
  return !$(e).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
    !$(e).parents().addBack().filter("[style]").toArray().some(p=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(p).attr("style")));
}
export function parseTommerupHours(html,source,venue,document){
  const day=local.format(new Date(source.checkedAt));
  if(venue!==id||source.url!==url||day<"2026-12-31"||day>through)throw Error("Wrong Tommerup holiday edition");
  const owner=reviewedArticleFingerprint(html,url);
  if(owner.title!=="Svøm / Leg - Fyrtårn Tommerup"||owner.canonical!==url||
    owner.digest!=="a669b92c18c555718a53706a8c516845bac213a0e3954a76a0503dead2c69651")throw Error("Tommerup operator page changed");
  let $=load(html);
  if($("a").filter((_,e)=>visible($,e)&&$(e).attr("href")===link&&plain($(e).text())==="Se åbningstiderne i julen").length!==1)
    throw Error("Tommerup no longer links this holiday document");
  $=load(document);
  const scope=$(".doc-content"),header=scope.children("h1"),table=scope.children("table").first();
  if($("title").text()!=="Jul og Nytår 2026"||scope.length!==1||header.length!==1||!visible($,header[0])||
    plain(header.text())!=="SVØMMEHALLEN Jul og Nytår 2026"||!visible($,table[0])||
    !scope.text().includes("fyrtaarntommerup.dk"))throw Error("Wrong Tommerup document identity");
  const found=table.find("tr").toArray().map(tr=>$(tr).children("td").toArray().map(td=>{
    if(!visible($,td)||$(td).find("p,span").toArray().some(p=>!visible($,p)))throw Error("Hidden Tommerup timetable content");
    return $(td).find("p").toArray().map(p=>plain($(p).text())).filter(Boolean);
  }));
  if(!same(found,rows))throw Error("Tommerup dated public timetable changed");
  return programme(source);
}
const exceptionKey=row=>{const value={...row};delete value.source;return value;};
export function tommerupRoute(facility,now){
  if(facility.id!==id||local.format(now)<"2026-12-31"||local.format(now)>through)return;
  return {id,url,extraUrl:holidayUrl,through,parse:parseTommerupHours,extra:({fetchImpl})=>fetchNordicSource(holidayUrl,{fetchImpl}),
    matches(f,s){
      if(f.sections.length!==1||s.id!==id||s.website!==url||!matchesNordicReviewPin(f,s,pin)||
        s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length)return false;
      const source=s.sources.hours;
      if(source.url!==url||Date.parse(source.checkedAt)>+now)return false;
      if(source.checkedAt===""&&!s.sources.specialHours&&!s.sources.hoursSupplement)return !s.hours.length&&!s.exceptions.length;
      const p=programme(source);
      return same(s.hours,p.hours)&&!s.sources.specialHours&&same(s.sources.hoursSupplement,p.hoursSupplement)&&
        s.exceptions.length===p.exceptions.length&&s.exceptions.every(x=>x.source?.url===holidayUrl&&Date.parse(x.source.checkedAt)<=Date.parse(source.checkedAt)&&p.exceptions.some(y=>same(exceptionKey(x),exceptionKey(y))))&&
        p.exceptions.every(x=>s.exceptions.some(y=>same(exceptionKey(x),exceptionKey(y))));
    }};
}
