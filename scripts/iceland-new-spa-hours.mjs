import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const from="2026-12-31",through="2027-01-31";
const reykholtHotel="https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/";
const reykholtReviewed="2026-12-31T14:13:37.671Z";
const reykholtDigest="49ee489b534cf0d032bc673e7b98946cc3289e7356f5db7ffd058cb3ff4151fe";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Reykjavik"});
const records=[
 {slug:"fosshotel-reykholt-spa",url:"https://www.islandshotel.is/hotels-in-iceland/fosshotel-reykholt/spa/",
  pin:["Fosshotel Reykholt – heilsulind","Íslandshótel","3609","Fosshotel Reykholt – heilsulind","Hálsasveitarvegur, 320 Reykholt","mixed",false],
  reviewed:"2026-12-31T12:25:38.742Z",digest:"7c4f57dcb32bf0ef1fe41e49711d489a942d2fd2f8aa4b3b1d976a0b2f5fe2d7",
  prior:"2026-12-31T10:45:38.064Z",week:Array.from({length:7},()=>[{start:600,end:1260}]),proof:"Opening hours Everyday from 10am-9pm",priorUnconfirmed:false},
 {slug:"silfra-spa",url:"https://www.hotelisland.is/hours-prices-silfraspa",
  pin:["Silfra Spa","Hótel Ísland","0000","Silfra Spa","Ármúli 9, 108 Reykjavík","indoor",false],
  reviewed:"2026-12-31T12:25:39.064Z",digest:"5defa14b876c17091ccf6a80f352dabc6570cf2d94950406215528762b0a567f",
  prior:"2026-12-31T10:49:33.910Z",week:[...Array.from({length:5},()=>[{start:480,end:1200}]),[{start:540,end:1200}],[]],
  proof:"Mánudagur 8:00 - 20:00 Þriðjudagur 8:00 - 20:00 Miðvikudagur 8:00 - 20:00 Fimmtudagur 8:00 - 20:00 Föstudagur 8:00 - 20:00 Laugardagur 9:00 - 20:00 Sunnudagur Lokað",priorUnconfirmed:true},
];
function ordinary(r,source){return {label:"Opnunartími heilsulindar",kind:"swim",facilityOnly:true,week:r.week,validFrom:from,validTo:through,source,notes:[]};}
const unknown=(kinds=["swim"])=>["2026-12-31","2027-01-01"].flatMap(date=>kinds.map(kind=>({from:date,to:date,kind,unconfirmed:true})));
function programme(r,source,parentBreak=false){
 // The separately reviewed holiday uncertainty remains when the parent
 // winter-break notice extends the same scopes. Emit the exact union that
 // the refresh pipeline otherwise preserves, so its next refresh can own it.
 const holidays=unknown(["swim","entry"]);
 const exceptions=parentBreak?[...["swim","entry"].map(kind=>({from,to:"2027-01-19",kind,unconfirmed:true})),...holidays]:holidays;
 return {hours:[ordinary(r,source),{label:"Aðgangur háður staðfestingu",kind:"entry",week:Array(7).fill(null),validFrom:from,validTo:through,source,notes:[]}],exceptions,
  ...(parentBreak?{specialHours:{url:reykholtHotel,checkedAt:source.checkedAt}}:{})};
}
function getRecord(slug){return records.find(r=>r.slug===slug);}
export function parseNewIcelandSpaHours(html,source,slug,extra){
 const r=getRecord(slug),day=local.format(new Date(source.checkedAt));
 if(!r||source.url!==r.url||day<from||day>through||Date.parse(source.checkedAt)<Date.parse(r.reviewed))throw Error("Wrong new spa timetable edition");
 const article=reviewedArticleFingerprint(html,r.url);
 if(article.digest!==r.digest||!article.text.includes(r.proof)||load(html)("[role=alert],meta[http-equiv=refresh i]").length)throw Error("New spa hours or access terms changed");
 // No dated holiday edition on the hotel's page; published reception hours
 // do not establish final basin access or available day-ticket inventory.
 if(r.slug==="fosshotel-reykholt-spa"&&Date.parse(source.checkedAt)>=Date.parse(reykholtReviewed)){
   const parent=reviewedArticleFingerprint(extra,reykholtHotel);
   if(parent.digest!==reykholtDigest||!parent.text.includes("We are taking a winter break and will reopen on January 20."))
     throw Error("Fosshotel Reykholt winter break notice changed");
   // The hotel announces a winter closure but the spa publishes ordinary
   // daily hours. The spa is not independently confirmed closed or open.
   return programme(r,source,true);
 }
 return programme(r,source);
}
export function newIcelandSpaVenuesForRefresh(){
 return records.map(r=>({slug:r.slug,url:r.url,parse:parseNewIcelandSpaHours,
   ...(r.slug==="fosshotel-reykholt-spa"?{extraUrl:reykholtHotel}:{}),
   destination:(f,s)=>f.id==="is-"+r.slug&&s.id===f.id&&f.sections.length===1&&s.website===r.url&&matchesNordicReviewPin(f,s,r.pin),
   owns(s,source){
    const old=s.sources?.hours;
    if(s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length||
      s.sources?.hoursSupplement||old?.url!==r.url||!old.checkedAt||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
    const special=s.sources?.specialHours;
    if(special&&(r.slug!=="fosshotel-reykholt-spa"||special.url!==reykholtHotel||
      !same(special,{url:reykholtHotel,checkedAt:old.checkedAt})||Date.parse(special.checkedAt)<Date.parse(reykholtReviewed)))return false;
    if(old.checkedAt===r.prior)return !special&& same(s.hours,[ordinary(r,old)])&&same(s.exceptions,r.priorUnconfirmed?unknown():[]);
    const p=programme(r,old,Boolean(special));
    const exactExceptions=expected=>s.exceptions.length===expected.length&&expected.every(x=>s.exceptions.some(y=>same(x,y)));
    return same(s.hours,p.hours)&&(exactExceptions(p.exceptions)||
      (special&&exactExceptions(p.exceptions.slice(0,2))));
   },
 }));
}
