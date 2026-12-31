import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const id="no-jessheimbadet",home="https://www.jessheimbadet.no/",url=home+"apningstider/",eventUrl=home+"arrangementer/juleferien/";
const from="2026-12-08",through="2027-01-31",reviewFrom="2026-12-31";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const span=(start,end,note)=>[{start,end,...(note&&{note})}];
const week=()=>[span(360,1230),span(360,1230),span(360,1230),span(600,1290),span(360,1230),span(540,990),span(540,990)];
const group=source=>({label:"Publikumsbading",kind:"swim",week:week(),validFrom:from,validTo:through,source,notes:[]});
const exception=(date,intervals)=>({from:date,to:date,kind:"swim",intervals});
const old=()=>[24,25,26,27,28,29,30,31].map(n=>exception("2026-12-"+n,n<27?[]:span(540,1020)))
  .concat(exception("2027-01-01",[]));
function programme(source){
  const note="2 baner ledig til mosjonssvømming i juleferien.";
  return {hours:[group(source)],exceptions:[
    ...[21,22,23].map(n=>exception("2026-12-"+n,span(360,1230,note))),
    ...[24,25,26,27,28,29,30,31].map(n=>exception("2026-12-"+n,n<27?[]:span(540,990,note))),
    exception("2027-01-01",[]),exception("2027-01-02",span(540,990,note)),exception("2027-01-03",span(540,990,note)),
  ],hoursSupplement:{url:eventUrl,checkedAt:source.checkedAt}};
}
export function parseJessheimCurrent(html,source,key,event){
  const local=day.format(new Date(source.checkedAt));
  const $=load(html);
  if(key!==id||source.url!==url||local<reviewFrom||local>through||
    $("a[href='/arrangementer/juleferien/']").length!==1||
    reviewedArticleFingerprint(html,url).digest!=="8d4029a4a3a67c1ab0151b5e839a2f5d1b531e84a3a432cd16cb7fed9c236c51"||
    reviewedArticleFingerprint(event??"",eventUrl).digest!=="65b0cb0c9f58577fd9bb19b23df5ee39543566565481a7080bc4273f9cb13bce")
    throw Error("Jessheimbadet current timetable or linked Christmas swim programme changed; re-review");
  // The main table lists building hours 09–17, but the linked Christmas
  // swimming programme explicitly ends in-water access at 16:30.
  return programme(source);
}
export function jessheimCurrentRoute(facility,now){
  if(facility.id!==id||day.format(now)<reviewFrom||day.format(now)>through)return;
  return {id,url:key=>key===id?url:undefined,extraUrl:eventUrl,through,browser:true,parse:parseJessheimCurrent,
    matches(f,s){
      if(f.name!=="Jessheimbadet"||f.operator!==f.name||f.municipalityCode!=="3209"||f.sections.length!==1||s.id!==id||s.name!==f.name||
        s.website!==home||s.address!=="Kanalvegen 100, 2069 Jessheim"||!same(s.location,[60.1483297,11.1912798])||s.environment!=="indoor"||
        f.hotel||f.upcoming||s.memberSwimming||s.nonPublicAccess||s.reservationOnly||s.closure||s.statusRequired||s.outdoorStatusRequired||
        s.holidays.length||s.sources.specialHours)return false;
      const p=s.sources.hours;
      if(p?.url!==url||!(Date.parse(p.checkedAt)<=+now)||!same(s.hours,[group(p)]))return false;
      const current=programme(p);
      return !s.sources.hoursSupplement&&same(s.exceptions,old())||same(s.sources.hoursSupplement,current.hoursSupplement)&&same(s.exceptions,current.exceptions);
    }};
}
