import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const slug="sundlaugin-bodathingi",url="https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/sundlaugin-bodathingi";
const reviewed="2026-12-31T12:30:57.613Z",prior="2026-12-31T11:26:08.744Z";
const pin=["Sundlaugin Boðaþingi","Kópavogsbær","1000","Sundlaugin Boðaþingi","Boðaþing 9, 203 Kópavogur","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Reykjavik"});
const programme=source=>({label:"Opnunartími 67 ára og eldri á skólatíma",kind:"swim",week:[...Array.from({length:5},()=>[{start:810,end:960,restricted:true,note:"67 ára og eldri"}]),[],[]],validFrom:"2027-01-04",validTo:"2027-01-31",source,notes:["Opnun fer eftir skóladagatali; athugið lokanir hjá sundlauginni."],facilityOnly:true});
const exceptions=()=>[{from:"2027-01-04",to:"2027-01-04",kind:"swim",unconfirmed:true}];
export function parseBodathingiHours(html,source,id){
 const day=local.format(new Date(source.checkedAt));
 if(id!==slug||source.url!==url||day<"2026-12-31"||day>"2027-01-31"||Date.parse(source.checkedAt)<Date.parse(reviewed))throw Error("Wrong senior pool timetable edition");
 const article=reviewedArticleFingerprint(html,url);
 const proof=["almenningslaug opin eldri borgurum (67+)","Opnunartími laugarinnar fyrir almenning er virka daga kl 13:30-16:00","Opnun laugarinnar tekur mið af skóladagatali og því er lokað í dymbilviku og milli jóla og nýárs."];
 if(article.digest!=="ab0bda2026ca192d05c4448060c3662387702f82a3205c0aadeb3c27bb1663e3"||!proof.every(x=>article.text.includes(x))||load(html)("[role=alert],meta[http-equiv=refresh i]").length)throw Error("Senior pool hours or access changed");
 // The school-term schedule is confirmed, not the actual reopening day.
 // The seeded Jan 4 start is therefore explicitly unconfirmed.
 return {hours:[programme(source)],exceptions:exceptions()};
}
export function bodathingiForRefresh(){
 return [{slug,url,parse:parseBodathingiHours,destination:(f,s)=>f.id==="is-"+slug&&s.id===f.id&&f.sections.length===1&&s.website===url&&matchesNordicReviewPin(f,s,pin),
 owns(s,source){
  const old=s.sources?.hours;
  if(s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length||s.sources?.hoursSupplement||s.sources?.specialHours||old?.url!==url||!old.checkedAt||Date.parse(old.checkedAt)>Date.parse(source.checkedAt)||!same(s.hours,[programme(old)]))return false;
  return old.checkedAt===prior?same(s.exceptions,[]):same(s.exceptions,exceptions());
 }}];
}
