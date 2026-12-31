import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="no-ado-arena",website="https://adoarena.no/",url=website+"apningstider/";
const pin=["AdO arena","AdO arena","4601","AdO arena","Lungegårdskaien 40, 5015 Bergen","indoor",false];
const from="2026-12-31",through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const plain=value=>value.replace(/\s+/gu," ").trim();
const regular=[
  ["Mandag","06:15 - 21:00"],["Tirsdag","06:15 - 21:00"],
  ["Onsdag","11:00 - 21:00"],["Torsdag","06:15 - 21:00"],
  ["Fredag","06:15 - 21:00"],["Lørdag","10:00 - 18:00"],["Søndag","10:00 - 18:00"],
];
const special=[
  ["Åpningstider i juleferien Fra: 23. desember 2026 Til: 3. januar 2027","10:00 - 18:00"],
  ["Nyttårsaften 31. desember 2026","STENGT"],["1.nyttårsdag 1. januar 2027","STENGT"],
];
const days=["2027-01-03","2026-12-31","2027-01-01"];
const span=(start,end)=>({start,end});
const week=()=>[375,375,660,375,375,600,600].map((start,i)=>[span(start,i<5?1260:1080)]);

function programme(source) {
  const group=(kind,label,week,notes)=>({kind,label,week,source,notes,validFrom:from,validTo:through,
    ...(kind==="swim"&&{facilityOnly:true})});
  const hours=[
    group("swim","Publikumsbading",week(),["Anleggets publiserte åpningstid. Siste frist i vannet og banetilgjengelighet er ikke oppgitt."]),
    group("entry","Siste innslipp ikke bekreftet",Array(7).fill(null),[]),
  ];
  const exceptions=[
    ...["2026-12-31","2027-01-01"].flatMap(date=>["swim","entry"].map(kind=>({from:date,to:date,kind,intervals:[]}))),
    ...["2027-01-02","2027-01-03"].map(date=>({from:date,to:date,kind:"swim",intervals:[span(600,1080)]})),
  ];
  return {hours,exceptions};
}

function previousEdition(source) {
  const hours=[
    {label:"Åpningstid",kind:"entry",week:week(),validFrom:"2026-12-07",validTo:"2026-12-23",notes:[],source},
    {label:"Publikumsbading",kind:"swim",week:week(),validFrom:"2026-12-07",validTo:"2026-12-20",notes:[],source},
  ];
  const exceptions=[
    ...["entry","swim"].map(kind=>({from:"2026-12-10",to:"2026-12-13",kind,unconfirmed:true})),
    ...["2026-12-24","2026-12-25"].map(date=>({from:date,to:date,intervals:[],kind:"swim"})),
    ...["entry","swim"].map(kind=>({from:"2026-12-26",to:"2026-12-26",intervals:[span(600,1080)],kind})),
    ...["2026-12-31","2027-01-01"].map(date=>({from:date,to:date,intervals:[],kind:"swim"})),
  ];
  return {hours,exceptions};
}

export function parseAdoPool(html,source,venue) {
  const day=local.format(new Date(source.checkedAt));
  if(venue!==id||source.url!==url||day<from||day>through)throw Error("Wrong AdO opening-hours edition");
  const $=load(html);
  if($("title").length!==1||plain($("title").text())!=="Åpningstider | AdO arena"||
    $("h1").length!==1||plain($("h1").text())!=="Åpningstider"||$("meta[http-equiv=refresh i]").length)
    throw Error("AdO opening-hours identity changed");
  const hidden='[hidden],[inert],[aria-hidden=true i],s,del,strike,template';
  const obscured=e=>$(e).closest(hidden).length||$(e).parents().addBack().filter("[style]").toArray().some(n=>
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(n).attr("style")));
  function rows(label,optional=false) {
    const tables=$("table").filter((_,e)=>plain($(e).children("thead").find("h3").text())===label);
    if(!tables.length&&optional)return [];
    if(tables.length!==1||tables.find("*").addBack().toArray().some(obscured))throw Error("Missing or hidden AdO "+label);
    return tables.children("tbody").children("tr").toArray().map(row=>$(row).children("td").toArray().map(cell=>{
      const p=$(cell).children("p");
      return p.length?p.toArray().map(x=>plain($(x).text())).join(" "):plain($(cell).text());
    }));
  }
  if(!same(rows("Standard åpningstider"),regular))throw Error("AdO ordinary programme changed");
  const holiday=rows("Spesielle åpningstider",day>"2027-01-03");
  const indices=holiday.map(row=>special.findIndex(expected=>same(expected,row)));
  if(indices.some(i=>i<0)||new Set(indices).size!==indices.length||
    days.some((date,i)=>date>=day&&!indices.includes(i)))
    throw Error("AdO special programme changed");
  return programme(source);
}

export const adoPool={id,url:key=>key===id?url:undefined,parse:parseAdoPool,through,
  matches(f,s){
    if(f.id!==id||s.id!==id||f.sections.length!==1||s.website!==website||s.closure||s.reservationOnly||
      s.nonPublicAccess||s.memberSwimming||!matchesNordicReviewPin(f,s,pin))return false;
    const source=s.sources.hours;
    if(source.url!==url||!source.checkedAt)return false;
    const expected=source.checkedAt==="2026-12-10T19:56:54.123Z"?previousEdition(source):programme(source);
    return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);
  }
};
