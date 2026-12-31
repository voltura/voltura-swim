import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="dk-moens-svoemmehal",url="https://www.moena.dk/svommehal";
const pin=["Møns Svømmehal","Moena Mønshallerne","390","Møns Svømmehal","Platanvej 40, 4780 Stege","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const from="2026-12-19",reviewedFrom="2026-12-31",through="2027-05-31";
const swimLabel="Offentlig svømning",entryLabel="Billetsalg";
const win=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const adult=(start,end)=>win(start,end,"Kun for voksne",true);
const swim=[[],[win(375,465)],[win(960,1110),adult(1110,1230)],[],
  [win(375,690),win(900,1050)],[],[win(540,750)]];
const entry=[[],[win(375,435)],[win(960,1110),adult(1110,1200)],[],
  [win(375,660),win(900,1020)],[],[win(540,720)]];
const notes=["Der kaldes op af vandet 30 minutter før lukketid.",
  "Onsdag fra kl. 18.30 er det kun for gæster over 18 år. Fredag eftermiddag er afsat til leg, og søndag efter kl. 10 er der svøm og leg."];
const closures=[["2026-12-19","2027-01-03"],["2027-03-25","2027-03-29"]];
const close=(kind,label,[from,to])=>({label,kind,from,to,intervals:[]});
function legacy(source){
  return {hours:[
    {label:swimLabel,kind:"swim",facilityOnly:true,week:swim,source,notes},
    {label:entryLabel,kind:"entry",week:entry,source,notes:[]},
  ],exceptions:[
    ...closures.map(row=>close("swim",swimLabel,row)),
    {label:swimLabel,kind:"swim",from:"2027-02-15",to:"2027-02-21",unconfirmed:true},
    ...closures.map(row=>close("entry",entryLabel,row)),
    {label:entryLabel,kind:"entry",from:"2027-02-15",to:"2027-02-21",unconfirmed:true},
  ]};
}
const winter=[
  ["2027-02-15",[win(600,840)]],["2027-02-16",[]],["2027-02-17",[win(600,840)]],
  ["2027-02-18",[win(600,840)]],["2027-02-19",[win(420,540,"Kun svømning – ingen leg – i det store bassin."),win(600,840)]],
  ["2027-02-20",[]],["2027-02-21",[win(600,840)]],
];
function programme(source){
  const before=legacy(source);
  const hours=before.hours.map(group=>({...group,validFrom:from,validTo:through}));
  hours[0].notes=[...notes,"Renovering planlagt fra ultimo juni 2027, forventeligt frem til og med august 2028. Den præcise lukkedato er ikke oplyst."];
  const exceptions=before.exceptions.filter(row=>!row.unconfirmed);
  exceptions.push(...winter.flatMap(([day,slots])=>[
    {label:swimLabel,kind:"swim",from:day,to:day,intervals:slots.map(slot=>({...slot,end:slot.end-30}))},
    {label:entryLabel,kind:"entry",from:day,to:day,intervals:slots.map(slot=>({...slot,end:slot.end-60}))},
  ]));
  return {hours,exceptions};
}
export function parseMoenaHours(html,source,venue){
  const day=local.format(new Date(source.checkedAt));
  if(venue!==id||source.url!==url||day<reviewedFrom||day>through)throw Error("Wrong Møn timetable edition");
  const proof=reviewedArticleFingerprint(html,url);
  if(proof.title!=="Svømmehal — Moena Mønshallerne - et hus med rum til alle"||proof.canonical!==url||
    proof.digest!=="b98fc07c31b6786881da674b15703c0b65b28faf1f09ea8269215641a1144a98"||
    load(html)("[role=alert]").length)throw Error("Møn official timetable or notice changed");
  return programme(source);
}
const exceptionKey=row=>{const value={...row};delete value.source;return value;};
const equalRows=(actual,expected)=>actual.length===expected.length&&actual.every(a=>expected.some(b=>same(exceptionKey(a),exceptionKey(b))))&&
  expected.every(b=>actual.some(a=>same(exceptionKey(a),exceptionKey(b))));
export function moenaRoute(facility,now){
  if(facility.id!==id||local.format(now)<reviewedFrom||local.format(now)>through)return;
  return {id,url,through,parse:parseMoenaHours,
    matches(f,s){
      if(f.sections.length!==1||s.id!==id||s.website!==url||!matchesNordicReviewPin(f,s,pin)||
        s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length||s.sources.hoursSupplement||s.sources.specialHours)return false;
      const source=s.sources.hours;
      if(source.url!==url)return false;
      if(source.checkedAt==="")return !s.hours.length&&!s.exceptions.length;
      if(!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+now)return false;
      return [legacy(source),programme(source)].some(p=>same(s.hours,p.hours)&&equalRows(s.exceptions,p.exceptions));
    },
  };
}
