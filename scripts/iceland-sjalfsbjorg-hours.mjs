import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const slug="sjalfsbjorg-sundlaug",url="https://sjalfsbjorg.is/starfsemin/sundlaugin/",first="2026-12-31T12:45:13.405Z";
const pin=["Sundlaug Sjálfsbjargar","Sjálfsbjörg landssamband hreyfihamlaðra","0000","Sundlaug Sjálfsbjargar","Hátún 12, Reykjavík","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Reykjavik"});
const programme=source=>({label:"Almennur sundtími – aðgangskort",kind:"swim",facilityOnly:true,week:[[ {start:510,end:690,restricted:true,note:"Aðgangskort"} ],[],[],[ {start:510,end:690,restricted:true,note:"Aðgangskort"} ],[],[],[]],validFrom:"2026-12-31",validTo:"2027-01-31",source,notes:["Stakur miði og afgreiðslutími korta eru óstaðfest."]});
const exceptions=()=>[{from:"2026-12-31",to:"2026-12-31",kind:"swim",unconfirmed:true}];
export function parseSjalfsbjorgHours(html,source,id){
 const day=local.format(new Date(source.checkedAt));
 if(id!==slug||source.url!==url||day<"2026-12-31"||day>"2027-01-31"||Date.parse(source.checkedAt)<Date.parse(first))throw Error("Wrong card pool timetable edition");
 const a=reviewedArticleFingerprint(html,url);
 if(a.digest!=="fe7344e8855239a2a77ab0aa1fa95b55e567cf42101fe8c3c4a3a47ca2760b2e"||!a.text.includes("Sundlaug Sjálfsbjargar í Hátúni 12 er opin fyrir almenning á mánudögum og fimmtudögum frá klukkan 8:30 – 11:30.")||!a.text.includes("Aðgangskort fæst hjá okkur")||load(html)("[role=alert],meta[http-equiv=refresh i]").length)throw Error("Card pool access or hours changed");
 return {hours:[programme(source)],exceptions:exceptions()};
}
export function sjalfsbjorgForRefresh(){
 return [{slug,url,parse:parseSjalfsbjorgHours,destination:(f,s)=>f.id==="is-"+slug&&s.id===f.id&&f.sections.length===1&&s.website===url&&matchesNordicReviewPin(f,s,pin),
 owns(s,source){const old=s.sources?.hours;return !s.closure&&!s.nonPublicAccess&&!s.memberSwimming&&!s.reservationOnly&&!s.holidays?.length&&!s.notices?.length&&!s.sources?.hoursSupplement&&!s.sources?.specialHours&&old?.url===url&&Date.parse(old.checkedAt)>=Date.parse(first)&&Date.parse(old.checkedAt)<=Date.parse(source.checkedAt)&&same(s.hours,[programme(old)])&&same(s.exceptions,exceptions());}}];
}
