import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="is-parliament-spa",slug="parliament-spa";
const url="https://www.icelandhotelcollectionbyberjaya.com/en/hotels/reykjavik/iceland-parliament-hotel/parliament-spa";
const pin=["Parliament Spa","Iceland Parliament Hotel","0000","Parliament Spa","Thorvaldsensstræti 2, 101 Reykjavík","indoor",false];
const from="2026-12-31",through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Reykjavik"});
const week=()=>Array.from({length:7},()=>[{start:540,end:1170}]);
const unknownDates=["2026-12-31","2027-01-01"];
function programme(source){
  return {
    hours:[
      {label:"Opnunartími heilsulindar",kind:"swim",facilityOnly:true,week:week(),validFrom:from,validTo:through,source,
        notes:["Birtur opnunartími heilsulindarinnar; síðasta miðasala og tími til að fara úr baðsvæðinu eru óstaðfest."]},
      {label:"Aðgangur háður staðfestingu",kind:"entry",week:Array(7).fill(null),validFrom:from,validTo:through,source,notes:[]},
    ],
    exceptions:unknownDates.flatMap(date=>["swim","entry"].map(kind=>({from:date,to:date,kind,unconfirmed:true}))),
  };
}
export function parseParliamentSpaHours(html,source,venue){
  const day=local.format(new Date(source.checkedAt));
  if(venue!==slug||source.url!==url||day<from||day>through)throw Error("Wrong Parliament Spa timetable edition");
  const article=reviewedArticleFingerprint(html,url);
  if(article.digest!=="0c1ad65a69a6a354f1a413c99b9cdac443366d8b79aa5f9cc1ed2625f295814a"||
    article.title!=="Parliament Spa | Iceland Hotel Collection by Berjaya"||load(html)("[role=alert],meta[http-equiv=refresh i]").length||
    !article.text.includes("The spa is open daily from 9 a.m. to 7:30 p.m.")||
    !article.text.includes("Access to the spa is included in all massage and luxury facial treatments.")||
    !article.text.includes("Spa access, including a bathrobe and a towel, costs 9,500 ISK")||
    !article.text.includes("The minimum age for entering the spa area is 16."))
    throw Error("Parliament Spa hours or access terms changed");
  return programme(source);
}
export function parliamentSpaForRefresh(){
  return {slug,url,parse:parseParliamentSpaHours,
    destination:(f,s)=>f.id===id&&s.id===id&&f.sections.length===1&&s.website===url&&matchesNordicReviewPin(f,s,pin),
    owns(s,source){
      const old=s.sources?.hours;
      if(s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length||
        s.sources?.hoursSupplement||s.sources?.specialHours||old?.url!==url||
        !old.checkedAt||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
      if(old.checkedAt==="2026-12-07T22:59:05.358Z")
        return !s.exceptions.length&&same(s.hours,[{label:"Heilsulind",kind:"entry",week:week(),notes:[],source:old}]);
      const p=programme(old);
      return same(s.hours,p.hours)&&s.exceptions.length===p.exceptions.length&&
        s.exceptions.every(x=>p.exceptions.some(y=>same(x,y)));
    },
  };
}
